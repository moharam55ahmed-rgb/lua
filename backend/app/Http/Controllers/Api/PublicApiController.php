<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Coupon;
use App\Models\Inquiry;
use App\Models\Review;
use App\Models\SiteSetting;
use App\Models\Vehicle;
use App\Services\BookingNotificationService;
use App\Support\LuaDataTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PublicApiController extends Controller
{
    public function health(): JsonResponse
    {
        return response()->json([
            'status' => 'ok',
            'app' => 'LUA Car Rental API',
            'timestamp' => now()->toIso8601String(),
        ]);
    }

    public function bootstrap(): JsonResponse
    {
        return response()->json(LuaDataTransformer::toBootstrapPayload());
    }

    public function vehicles(): JsonResponse
    {
        $rows = Vehicle::with(['reviews' => fn ($q) => $q->latest('id')])
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $vehicles = [];
        $vehiclesEn = [];
        $reviews = [];
        foreach ($rows as $row) {
            $tr = LuaDataTransformer::transformVehicle($row, true);
            $vehicles[] = $tr['vehicle'];
            $vehiclesEn[$row->slug] = $tr['en'];
            $reviews[$row->slug] = $tr['reviewBundle'];
        }

        return response()->json([
            'vehicles' => $vehicles,
            'vehiclesEn' => $vehiclesEn,
            'reviews' => $reviews,
        ]);
    }

    public function vehicle(string $slug): JsonResponse
    {
        $row = Vehicle::with(['reviews' => fn ($q) => $q->latest('id')])
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        $tr = LuaDataTransformer::transformVehicle($row, true);

        $related = Vehicle::where('is_active', true)
            ->where('id', '!=', $row->id)
            ->orderByRaw('CASE WHEN category = ? THEN 0 ELSE 1 END', [$row->category])
            ->orderBy('sort_order')
            ->limit(3)
            ->get()
            ->map(fn ($v) => LuaDataTransformer::transformVehicle($v)['vehicle'])
            ->values()
            ->all();

        return response()->json([
            'vehicle' => $tr['vehicle'],
            'en' => $tr['en'],
            'reviewBundle' => $tr['reviewBundle'],
            'related' => $related,
        ]);
    }

    public function vehicleAvailability(Request $request, string $slug): JsonResponse
    {
        $data = $request->validate([
            'pickup' => 'required|date_format:Y-m-d',
            'dropoff' => 'required|date_format:Y-m-d',
        ]);

        $pickup = $data['pickup'];
        $dropoff = $data['dropoff'];

        // Only confirmed, not-yet-returned bookings reserve vehicle dates;
        // cancelled, abandoned, and returned/completed bookings free dates immediately.
        $conflicts = Booking::where('vehicle_slug', $slug)
            ->where('status', 'confirmed')
            ->where(function ($q) {
                $q->whereNull('handover_status')
                    ->orWhere('handover_status', '!=', 'returned');
            })
            ->where('pickup_date', '<=', $dropoff)
            ->where('dropoff_date', '>=', $pickup)
            ->get(['pickup_date', 'dropoff_date']);

        return response()->json([
            'available' => $conflicts->isEmpty(),
            'conflictingCount' => $conflicts->count(),
            'nextAvailableDate' => $conflicts->max('dropoff_date'),
        ]);
    }

    public function validateCoupon(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => 'required|string|max:40',
            'subtotal' => 'required|integer|min:0',
            'customer_phone' => 'nullable|string|max:60',
            'customer_email' => 'nullable|string|max:180',
        ]);

        $code = strtoupper(trim($data['code']));
        $coupon = Coupon::whereRaw('UPPER(code) = ?', [$code])->first();

        if (! $coupon) {
            return response()->json([
                'valid' => false,
                'message' => 'كود الخصم غير موجود أو غير صحيح.',
                'messageEn' => 'Promo code not found or invalid.',
            ], 422);
        }

        $eval = $coupon->evaluateForBooking(
            (int) $data['subtotal'],
            $data['customer_phone'] ?? null,
            $data['customer_email'] ?? null
        );

        if (! $eval['valid']) {
            return response()->json([
                'valid' => false,
                'message' => $eval['message'],
                'messageEn' => $eval['messageEn'],
            ], 422);
        }

        return response()->json([
            'valid' => true,
            'discountAmount' => $eval['discount'],
            'coupon' => LuaDataTransformer::transformCoupon($coupon),
            'message' => $eval['message'],
            'messageEn' => $eval['messageEn'],
        ]);
    }

    public function storeBooking(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vehicle_slug' => 'required|string|max:120',
            'vehicle_name' => 'nullable|string|max:160',
            'city' => 'required|string|max:120',
            'pickup_location' => 'nullable|string|max:255',
            'pickup_date' => 'required|string|max:40',
            'dropoff_date' => 'required|string|max:40',
            'days' => 'nullable|integer|min:1|max:365',
            'with_chauffeur' => 'nullable|boolean',
            'addons' => 'nullable|array',
            'payment_method' => 'nullable|string|max:60',
            'subtotal' => 'nullable|integer|min:0',
            'coupon_code' => 'nullable|string|max:40',
            'discount_amount' => 'nullable|integer|min:0',
            'vat_rate' => 'nullable|numeric|min:0|max:100',
            'vat' => 'nullable|integer|min:0',
            'total' => 'nullable|integer|min:0',
            'deposit' => 'nullable|integer|min:0',
            'customer_name' => 'required|string|max:160',
            'customer_phone' => 'required|string|max:60',
            'customer_email' => 'nullable|email|max:180',
            'flight_number' => 'nullable|string|max:60',
            'notes' => 'nullable|string|max:2000',
        ]);

        $vehicle = Vehicle::where('slug', $data['vehicle_slug'])->first();

        $subtotal = (int) ($data['subtotal'] ?? 0);
        $pricing = SiteSetting::where('key', 'booking_pricing')->value('value') ?? [];
        $vatEnabled = array_key_exists('vatEnabled', $pricing) ? (bool) $pricing['vatEnabled'] : true;
        $configuredVatRate = $vatEnabled ? (float) ($pricing['vatRate'] ?? 15) : 0.0;
        $vatRate = array_key_exists('vat_rate', $data) && $data['vat_rate'] !== null
            ? (float) $data['vat_rate']
            : $configuredVatRate;

        $couponCode = null;
        $discountAmount = 0;

        if (! empty($data['coupon_code'])) {
            $code = strtoupper(trim((string) $data['coupon_code']));
            $coupon = Coupon::whereRaw('UPPER(code) = ?', [$code])->first();
            if ($coupon) {
                $eval = $coupon->evaluateForBooking(
                    $subtotal,
                    $data['customer_phone'],
                    $data['customer_email'] ?? null
                );
                if ($eval['valid']) {
                    $couponCode = $coupon->code;
                    $discountAmount = $eval['discount'];
                    $coupon->increment('used_count');
                }
            }
        }

        $taxableSubtotal = max(0, $subtotal - $discountAmount);
        $vat = $couponCode !== null || ! array_key_exists('vat', $data)
            ? (int) round($taxableSubtotal * ($vatRate / 100))
            : (int) $data['vat'];
        $total = $couponCode !== null || ! array_key_exists('total', $data)
            ? ($taxableSubtotal + $vat)
            : (int) $data['total'];

        do {
            $ref = 'LUA-' . date('Y') . '-' . strtoupper(Str::random(5));
        } while (Booking::where('reference', $ref)->exists());

        $booking = Booking::create([
            'reference' => $ref,
            'vehicle_id' => $vehicle?->id,
            'vehicle_slug' => $data['vehicle_slug'],
            'vehicle_name' => $data['vehicle_name'] ?? $vehicle?->name ?? $data['vehicle_slug'],
            'city' => $data['city'],
            'pickup_location' => $data['pickup_location'] ?? null,
            'pickup_date' => $data['pickup_date'],
            'dropoff_date' => $data['dropoff_date'],
            'days' => $data['days'] ?? 1,
            'with_chauffeur' => (bool) ($data['with_chauffeur'] ?? false),
            'addons' => $data['addons'] ?? [],
            'payment_method' => $data['payment_method'] ?? 'tabby',
            'subtotal' => $subtotal,
            'coupon_code' => $couponCode,
            'discount_amount' => $discountAmount,
            'vat_rate' => $vatRate,
            'vat' => $vat,
            'total' => $total,
            'deposit' => $data['deposit'] ?? ($vehicle?->deposit ?? 0),
            'customer_name' => $data['customer_name'],
            'customer_phone' => $data['customer_phone'],
            'customer_email' => $data['customer_email'] ?? null,
            'flight_number' => $data['flight_number'] ?? null,
            'notes' => $data['notes'] ?? null,
            'status' => 'pending',
        ]);

        return response()->json([
            'reference' => $booking->reference,
            'booking' => LuaDataTransformer::transformBooking($booking),
        ], 201);
    }

    public function storeInquiry(Request $request, BookingNotificationService $notifications): JsonResponse
    {
        $data = $request->validate([
            'type' => 'nullable|string|max:60',
            'name' => 'required|string|max:160',
            'phone' => 'required|string|max:60',
            'email' => 'nullable|email|max:180',
            'subject' => 'nullable|string|max:220',
            'message' => 'required|string|max:4000',
            'vehicle_slug' => 'nullable|string|max:120',
        ]);

        $inquiry = Inquiry::create([
            'type' => $data['type'] ?? 'general',
            'name' => $data['name'],
            'phone' => $data['phone'],
            'email' => $data['email'] ?? null,
            'subject' => $data['subject'] ?? null,
            'message' => $data['message'],
            'vehicle_slug' => $data['vehicle_slug'] ?? null,
            'status' => 'new',
        ]);

        try {
            $notifications->sendInquiryNotification($inquiry);
        } catch (\Throwable) {
            // Non-blocking: inquiry is already saved in DB
        }

        return response()->json([
            'inquiry' => LuaDataTransformer::transformInquiry($inquiry),
        ], 201);
    }

    public function storeReview(Request $request, string $slug): JsonResponse
    {
        $vehicle = Vehicle::where('slug', $slug)->firstOrFail();

        $data = $request->validate([
            'author' => 'required|string|max:140',
            'city' => 'nullable|string|max:100',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'required|string|max:2000',
        ]);

        $city = $data['city'] ?: 'الرياض';

        $rev = Review::create([
            'vehicle_id' => $vehicle->id,
            'author' => $data['author'],
            'author_en' => $data['author'],
            'city' => $city,
            'city_en' => $city,
            'rating' => $data['rating'],
            'comment' => $data['comment'],
            'comment_en' => $data['comment'],
            'date_label' => 'الآن',
            'date_label_en' => 'Just now',
            'verified' => false,
            'is_approved' => true,
        ]);

        return response()->json([
            'review' => [
                'id' => (string) $rev->id,
                'author' => $rev->author,
                'authorEn' => $rev->author_en,
                'city' => $rev->city,
                'cityEn' => $rev->city_en,
                'rating' => (int) $rev->rating,
                'date' => $rev->date_label,
                'dateEn' => $rev->date_label_en,
                'comment' => $rev->comment,
                'commentEn' => $rev->comment_en,
                'verified' => (bool) $rev->verified,
            ],
        ], 201);
    }
}
