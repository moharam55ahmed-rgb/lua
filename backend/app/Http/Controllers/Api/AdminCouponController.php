<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Support\LuaDataTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminCouponController extends Controller
{
    public function index(): JsonResponse
    {
        $items = Coupon::latest('id')
            ->get()
            ->map(fn (Coupon $c) => LuaDataTransformer::transformCoupon($c))
            ->values()
            ->all();

        return response()->json(['items' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validatePayload($request);
        $coupon = Coupon::create($data);

        return response()->json([
            'item' => LuaDataTransformer::transformCoupon($coupon),
        ], 201);
    }

    public function update(Request $request, Coupon $coupon): JsonResponse
    {
        $data = $this->validatePayload($request, $coupon->id);
        $coupon->update($data);

        return response()->json([
            'item' => LuaDataTransformer::transformCoupon($coupon->fresh()),
        ]);
    }

    public function destroy(Coupon $coupon): JsonResponse
    {
        $coupon->delete();

        return response()->json(['message' => 'تم حذف كوبون الخصم بنجاح.']);
    }

    private function validatePayload(Request $request, ?int $ignoreId = null): array
    {
        $request->merge([
            'code' => strtoupper(trim((string) $request->input('code', ''))),
        ]);

        $uniqueRule = Rule::unique('coupons', 'code');
        if ($ignoreId !== null) {
            $uniqueRule->ignore($ignoreId);
        }

        $data = $request->validate([
            'code' => ['required', 'string', 'min:3', 'max:40', $uniqueRule],
            'title' => 'nullable|string|max:160',
            'discount_type' => 'required|string|in:percentage,fixed',
            'discount_value' => [
                'required',
                'integer',
                'min:1',
                function (string $attr, mixed $value, \Closure $fail) use ($request) {
                    if ($request->input('discount_type') === 'percentage' && (int) $value > 100) {
                        $fail('نسبة الخصم يجب ألا تتجاوز 100%.');
                    }
                },
            ],
            'max_discount_amount' => 'nullable|integer|min:0',
            'min_order_amount' => 'nullable|integer|min:0',
            'max_uses' => 'nullable|integer|min:1',
            'customer_name' => 'nullable|string|max:160',
            'customer_phone' => 'nullable|string|max:60',
            'customer_email' => 'nullable|email|max:180',
            'starts_at' => 'nullable|string|max:40',
            'expires_at' => 'nullable|string|max:40',
            'is_active' => 'nullable|boolean',
            'notes' => 'nullable|string|max:2000',
        ]);

        return [
            'code' => strtoupper(trim($data['code'])),
            'title' => $data['title'] ?? null,
            'discount_type' => $data['discount_type'],
            'discount_value' => (int) $data['discount_value'],
            'max_discount_amount' => $data['max_discount_amount'] ?? null,
            'min_order_amount' => (int) ($data['min_order_amount'] ?? 0),
            'max_uses' => $data['max_uses'] ?? null,
            'customer_name' => ($data['customer_name'] ?? null) ?: null,
            'customer_phone' => ($data['customer_phone'] ?? null) ?: null,
            'customer_email' => ($data['customer_email'] ?? null) ?: null,
            'starts_at' => ($data['starts_at'] ?? null) ?: null,
            'expires_at' => ($data['expires_at'] ?? null) ?: null,
            'is_active' => array_key_exists('is_active', $data) ? (bool) $data['is_active'] : true,
            'notes' => $data['notes'] ?? null,
        ];
    }
}
