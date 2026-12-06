<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    protected $fillable = [
        'code',
        'title',
        'discount_type',
        'discount_value',
        'max_discount_amount',
        'min_order_amount',
        'max_uses',
        'used_count',
        'customer_name',
        'customer_phone',
        'customer_email',
        'starts_at',
        'expires_at',
        'is_active',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'discount_value' => 'integer',
            'max_discount_amount' => 'integer',
            'min_order_amount' => 'integer',
            'max_uses' => 'integer',
            'used_count' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public static function normalizePhone(?string $phone): string
    {
        $digits = preg_replace('/\D+/', '', (string) $phone);
        if (! $digits) {
            return '';
        }

        if (str_starts_with($digits, '00966') && strlen($digits) >= 14) {
            $digits = substr($digits, 5);
        } elseif (str_starts_with($digits, '966') && strlen($digits) >= 12) {
            $digits = substr($digits, 3);
        } elseif (str_starts_with($digits, '05') && strlen($digits) === 10) {
            $digits = substr($digits, 1);
        }

        return $digits;
    }

    /**
     * Evaluate coupon eligibility and calculate SAR discount amount.
     *
     * @return array{valid: bool, message: string, messageEn: string, discount: int}
     */
    public function evaluateForBooking(int $subtotal, ?string $phone = null, ?string $email = null): array
    {
        if (! $this->is_active) {
            return [
                'valid' => false,
                'message' => 'كود الخصم غير مفعل حالياً.',
                'messageEn' => 'This promo code is currently inactive.',
                'discount' => 0,
            ];
        }

        $today = now()->toDateString();

        if ($this->starts_at && $today < substr((string) $this->starts_at, 0, 10)) {
            return [
                'valid' => false,
                'message' => 'لم تبدأ صلاحية هذا الكوبون بعد.',
                'messageEn' => 'This promo code is not active yet.',
                'discount' => 0,
            ];
        }

        if ($this->expires_at && $today > substr((string) $this->expires_at, 0, 10)) {
            return [
                'valid' => false,
                'message' => 'انتهت صلاحية كود الخصم.',
                'messageEn' => 'This promo code has expired.',
                'discount' => 0,
            ];
        }

        if ($this->max_uses !== null && $this->used_count >= $this->max_uses) {
            return [
                'valid' => false,
                'message' => 'تم استنفاد الحد الأقصى لاستخدام هذا الكوبون.',
                'messageEn' => 'This promo code has reached its maximum usage limit.',
                'discount' => 0,
            ];
        }

        if ($this->min_order_amount > 0 && $subtotal < $this->min_order_amount) {
            return [
                'valid' => false,
                'message' => "الحد الأدنى لتطبيق الكوبون هو {$this->min_order_amount} ر.س.",
                'messageEn' => "Minimum booking amount for this code is {$this->min_order_amount} SAR.",
                'discount' => 0,
            ];
        }

        $targetPhone = self::normalizePhone($this->customer_phone);
        if ($targetPhone !== '') {
            $givenPhone = self::normalizePhone($phone);
            if ($givenPhone === '') {
                return [
                    'valid' => false,
                    'message' => 'هذا الكوبون مخصص لعميل محدد — يرجى إدخال رقم الجوال أولاً للتحقق.',
                    'messageEn' => 'This VIP coupon is customer-specific — please enter your mobile number first.',
                    'discount' => 0,
                ];
            }
            if ($givenPhone !== $targetPhone) {
                return [
                    'valid' => false,
                    'message' => 'هذا الكوبون غير مرتبط برقم الجوال المدخل.',
                    'messageEn' => 'This promo code is not linked to the entered mobile number.',
                    'discount' => 0,
                ];
            }
        }

        $targetEmail = strtolower(trim((string) $this->customer_email));
        $givenEmail = strtolower(trim((string) $email));
        if ($targetEmail !== '' && $givenEmail !== '' && $givenEmail !== $targetEmail) {
            return [
                'valid' => false,
                'message' => 'هذا الكوبون مخصص لبريد إلكتروني آخر.',
                'messageEn' => 'This promo code is assigned to another email address.',
                'discount' => 0,
            ];
        }

        if ($this->discount_type === 'percentage') {
            $discount = (int) round(($subtotal * (int) $this->discount_value) / 100);
            if ($this->max_discount_amount !== null && $this->max_discount_amount > 0) {
                $discount = min($discount, (int) $this->max_discount_amount);
            }
        } else {
            $discount = (int) $this->discount_value;
        }

        $discount = max(0, min($discount, $subtotal));

        return [
            'valid' => true,
            'message' => "تم تطبيق الكوبون ({$this->code}) وخصم {$discount} ر.س.",
            'messageEn' => "Promo code ({$this->code}) applied: {$discount} SAR off.",
            'discount' => $discount,
        ];
    }
}
