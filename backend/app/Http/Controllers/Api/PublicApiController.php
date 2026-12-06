<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Inquiry;
use App\Models\Review;
use App\Models\Vehicle;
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
            'subtotal' => $data['subtotal'] ?? 0,
            'vat' => $data['vat'] ?? 0,
            'total' => $data['total'] ?? 0,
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

    public function storeInquiry(Request $request): JsonResponse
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
