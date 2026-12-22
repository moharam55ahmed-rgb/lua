<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Coupon;
use App\Models\SiteSetting;
use App\Models\Vehicle;
use App\Support\LuaDataTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CustomerBookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $normPhone = Coupon::normalizePhone($user->phone);
        $email = strtolower(trim((string) $user->email));

        $bookings = Booking::latest('id')->get()->filter(function (Booking $b) use ($user, $normPhone, $email) {
            if ($b->user_id === $user->id) {
                return true;
            }
            if ($email !== '' && strtolower(trim((string) $b->customer_email)) === $email) {
                return true;
            }
            if ($normPhone !== '' && Coupon::normalizePhone($b->customer_phone) === $normPhone) {
                return true;
            }
            return false;
        })->map(fn (Booking $b) => LuaDataTransformer::transformBooking($b))->values()->all();

        return response()->json(['items' => $bookings]);
    }

    /**
     * Auto-save an abandoned checkout draft when a customer fills details / reaches payment and stops.
     */
    public function saveDraft(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'draft_id' => 'nullable|integer',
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
            'customer_name' => 'nullable|string|max:160',
            'customer_phone' => 'nullable|string|max:60',
            'customer_email' => 'nullable|email|max:180',
            'id_type' => 'nullable|string|max:20',
            'id_number' => 'nullable|string|max:40',
            'date_of_birth' => 'nullable|string|max:40',
            'license_number' => 'nullable|string|max:60',
            'notes' => 'nullable|string|max:2000',
        ]);

        $vehicle = Vehicle::where('slug', $data['vehicle_slug'])->first();
        $assignedBranch = ! empty($data['pickup_location'])
            ? "{$data['city']} — {$data['pickup_location']}"
            : $data['city'];

        $payload = [
            'user_id' => $user->id,
            'vehicle_id' => $vehicle?->id,
            'vehicle_slug' => $data['vehicle_slug'],
            'vehicle_name' => $data['vehicle_name'] ?? $vehicle?->name ?? $data['vehicle_slug'],
            'city' => $data['city'],
            'pickup_location' => $data['pickup_location'] ?? null,
            'assigned_branch' => $assignedBranch,
            'pickup_date' => $data['pickup_date'],
            'dropoff_date' => $data['dropoff_date'],
            'days' => $data['days'] ?? 1,
            'with_chauffeur' => (bool) ($data['with_chauffeur'] ?? false),
            'addons' => $data['addons'] ?? [],
            'payment_method' => $data['payment_method'] ?? 'tabby',
            'subtotal' => (int) ($data['subtotal'] ?? 0),
            'coupon_code' => $data['coupon_code'] ?? null,
            'discount_amount' => (int) ($data['discount_amount'] ?? 0),
            'vat_rate' => (float) ($data['vat_rate'] ?? 15),
            'vat' => (int) ($data['vat'] ?? 0),
            'total' => (int) ($data['total'] ?? 0),
            'deposit' => (int) ($data['deposit'] ?? ($vehicle?->deposit ?? 0)),
            'customer_name' => trim((string) ($data['customer_name'] ?? '')) ?: $user->name,
            'customer_phone' => trim((string) ($data['customer_phone'] ?? '')) ?: ($user->phone ?: '0500000000'),
            'customer_email' => trim((string) ($data['customer_email'] ?? '')) ?: $user->email,
            'id_type' => $data['id_type'] ?? $user->id_type,
            'id_number' => $data['id_number'] ?? $user->id_number,
            'date_of_birth' => $data['date_of_birth'] ?? $user->date_of_birth,
            'license_number' => $data['license_number'] ?? $user->license_number,
            'notes' => $data['notes'] ?? null,
            'status' => 'abandoned',
            'abandoned_at' => now(),
        ];

        $existing = null;
        if (! empty($data['draft_id'])) {
            $existing = Booking::where('id', (int) $data['draft_id'])
                ->where('user_id', $user->id)
                ->where('status', 'abandoned')
                ->first();
        }

        if ($existing) {
            $existing->update($payload);
            $booking = $existing->fresh();
        } else {
            do {
                $ref = 'LUA-' . date('Y') . '-' . strtoupper(Str::random(5));
            } while (Booking::where('reference', $ref)->exists());

            $booking = Booking::create(array_merge($payload, [
                'reference' => $ref,
                'handover_status' => 'pending',
            ]));
        }

        return response()->json([
            'booking' => LuaDataTransformer::transformBooking($booking),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'draft_id' => 'nullable|integer',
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
            'customer_name' => 'required|string|min:2|max:160',
            'customer_phone' => 'required|string|min:8|max:60',
            'customer_email' => 'required|email|max:180',
            'id_type' => ['required', 'string', Rule::in(Booking::ID_TYPES)],
            'id_number' => 'required|string|max:40',
            'date_of_birth' => 'required|date|before:today',
            'license_number' => $request->boolean('with_chauffeur')
                ? 'nullable|string|max:60'
                : 'required|string|min:4|max:60',
            'flight_number' => 'nullable|string|max:60',
            'notes' => 'nullable|string|max:2000',
            'initiate_payment' => 'nullable|boolean',
            'ga_client_id' => 'nullable|string|max:120',
            'ga_session_id' => 'nullable|string|max:60',
        ]);

        $idErr = Booking::validateIdentity($data['id_type'], $data['id_number']);
        if ($idErr !== null) {
            return response()->json(['message' => $idErr], 422);
        }

        // Verify minimum driver age >= 18
        $dob = \Carbon\Carbon::parse($data['date_of_birth']);
        if ($dob->age < 18) {
            return response()->json([
                'message' => 'عذراً، الحد الأدنى للعمر لاستئجار سيارة هو 18 عاماً.',
            ], 422);
        }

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
                    $data['customer_email']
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

        $assignedBranch = ! empty($data['pickup_location'])
            ? "{$data['city']} — {$data['pickup_location']}"
            : $data['city'];

        // Persist latest identity & driving credentials onto customer profile
        $userProfileUpdate = [
            'phone' => trim($data['customer_phone']),
            'id_type' => $data['id_type'],
            'id_number' => preg_replace('/\s+/', '', trim($data['id_number'])),
            'date_of_birth' => $data['date_of_birth'],
        ];
        if (! empty($data['license_number'])) {
            $userProfileUpdate['license_number'] = trim((string) $data['license_number']);
        }
        $user->update($userProfileUpdate);

        $paymentMethod = $data['payment_method'] ?? 'tabby';
        $isOnlineGateway = ! empty($data['initiate_payment'])
            && in_array($paymentMethod, ['moyasar', 'tabby', 'tamara', 'tap'], true);

        $bookingFields = [
            'user_id' => $user->id,
            'vehicle_id' => $vehicle?->id,
            'vehicle_slug' => $data['vehicle_slug'],
            'vehicle_name' => $data['vehicle_name'] ?? $vehicle?->name ?? $data['vehicle_slug'],
            'city' => $data['city'],
            'pickup_location' => $data['pickup_location'] ?? null,
            'assigned_branch' => $assignedBranch,
            'pickup_date' => $data['pickup_date'],
            'dropoff_date' => $data['dropoff_date'],
            'days' => $data['days'] ?? 1,
            'with_chauffeur' => (bool) ($data['with_chauffeur'] ?? false),
            'addons' => $data['addons'] ?? [],
            'payment_method' => $paymentMethod,
            'payment_gateway' => $isOnlineGateway ? $paymentMethod : null,
            'payment_status' => $isOnlineGateway ? 'pending' : 'unpaid',
            'subtotal' => $subtotal,
            'coupon_code' => $couponCode,
            'discount_amount' => $discountAmount,
            'vat_rate' => $vatRate,
            'vat' => $vat,
            'total' => $total,
            'deposit' => $data['deposit'] ?? ($vehicle?->deposit ?? 0),
            'customer_name' => trim($data['customer_name']),
            'customer_phone' => trim($data['customer_phone']),
            'customer_email' => strtolower(trim($data['customer_email'])),
            'id_type' => $data['id_type'],
            'id_number' => preg_replace('/\s+/', '', trim($data['id_number'])),
            'date_of_birth' => $data['date_of_birth'],
            'license_number' => ! empty($data['license_number']) ? trim((string) $data['license_number']) : null,
            'flight_number' => $data['flight_number'] ?? null,
            'notes' => $data['notes'] ?? null,
            'status' => $isOnlineGateway ? 'abandoned' : 'pending',
            'handover_status' => 'pending',
            'abandoned_at' => $isOnlineGateway ? now() : null,
        ];

        $existingDraft = null;
        if (! empty($data['draft_id'])) {
            $existingDraft = Booking::where('id', (int) $data['draft_id'])
                ->where('user_id', $user->id)
                ->where('status', 'abandoned')
                ->first();
        }

        if ($existingDraft) {
            $mergedMeta = is_array($existingDraft->payment_meta) ? $existingDraft->payment_meta : [];
            if (! empty($data['ga_client_id'])) {
                $mergedMeta['ga_client_id'] = trim((string) $data['ga_client_id']);
            }
            if (! empty($data['ga_session_id'])) {
                $mergedMeta['ga_session_id'] = trim((string) $data['ga_session_id']);
            }
            if (! empty($mergedMeta)) {
                $bookingFields['payment_meta'] = $mergedMeta;
            }
            $existingDraft->update($bookingFields);
            $booking = $existingDraft->fresh();
        } else {
            $initialMeta = [];
            if (! empty($data['ga_client_id'])) {
                $initialMeta['ga_client_id'] = trim((string) $data['ga_client_id']);
            }
            if (! empty($data['ga_session_id'])) {
                $initialMeta['ga_session_id'] = trim((string) $data['ga_session_id']);
            }
            if (! empty($initialMeta)) {
                $bookingFields['payment_meta'] = $initialMeta;
            }
            do {
                $ref = 'LUA-' . date('Y') . '-' . strtoupper(Str::random(5));
            } while (Booking::where('reference', $ref)->exists());

            $booking = Booking::create(array_merge($bookingFields, [
                'reference' => $ref,
            ]));
        }

        return response()->json([
            'reference' => $booking->reference,
            'booking' => LuaDataTransformer::transformBooking($booking),
        ], 201);
    }

    public function cancel(Request $request, Booking $booking): JsonResponse
    {
        $user = $request->user();
        $normPhone = Coupon::normalizePhone($user->phone);
        $email = strtolower(trim((string) $user->email));

        $ownsBooking = ($booking->user_id === $user->id)
            || ($email !== '' && strtolower(trim((string) $booking->customer_email)) === $email)
            || ($normPhone !== '' && Coupon::normalizePhone($booking->customer_phone) === $normPhone);

        if (! $ownsBooking) {
            return response()->json(['message' => 'غير مصرح لك بتعديل هذا الحجز.'], 403);
        }

        if (! in_array($booking->status, ['abandoned', 'pending', 'confirmed'], true)) {
            return response()->json([
                'message' => 'لا يمكن إلغاء حجز مكتمل أو ملغى مسبقاً.',
            ], 422);
        }

        $reason = trim((string) $request->input('reason', ''));
        $noteLine = 'تم الإلغاء بواسطة العميل من حسابه بتاريخ ' . now()->format('Y-m-d H:i')
            . ($reason !== '' ? " — السبب: {$reason}" : '');

        $booking->update([
            'status' => 'cancelled',
            'admin_notes' => trim(($booking->admin_notes ? $booking->admin_notes . "\n" : '') . $noteLine),
        ]);

        return response()->json([
            'message' => 'تم إلغاء الطلب بنجاح.',
            'booking' => LuaDataTransformer::transformBooking($booking->fresh()),
        ]);
    }
}
