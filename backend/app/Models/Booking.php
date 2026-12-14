<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Booking extends Model
{
    public const ID_TYPES = ['saudi', 'resident', 'visitor', 'gcc', 'other'];

    protected $fillable = [
        'reference',
        'vehicle_id',
        'user_id',
        'vehicle_slug',
        'vehicle_name',
        'city',
        'pickup_location',
        'assigned_branch',
        'pickup_date',
        'dropoff_date',
        'days',
        'with_chauffeur',
        'addons',
        'payment_method',
        'payment_status',
        'payment_gateway',
        'payment_transaction_id',
        'subtotal',
        'coupon_code',
        'discount_amount',
        'vat_rate',
        'vat',
        'total',
        'deposit',
        'customer_name',
        'customer_phone',
        'customer_email',
        'id_type',
        'id_number',
        'date_of_birth',
        'license_number',
        'flight_number',
        'notes',
        'status',
        'handover_status',
        'admin_notes',
        'abandoned_at',
        'confirmed_at',
        'paid_at',
        'returned_at',
        'notification_log',
        'payment_meta',
    ];

    protected function casts(): array
    {
        return [
            'vehicle_id' => 'integer',
            'user_id' => 'integer',
            'days' => 'integer',
            'with_chauffeur' => 'boolean',
            'addons' => 'array',
            'subtotal' => 'integer',
            'discount_amount' => 'integer',
            'vat_rate' => 'float',
            'vat' => 'integer',
            'total' => 'integer',
            'deposit' => 'integer',
            'notification_log' => 'array',
            'payment_meta' => 'array',
            'abandoned_at' => 'datetime',
            'confirmed_at' => 'datetime',
            'paid_at' => 'datetime',
            'returned_at' => 'datetime',
        ];
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Validate identity number rules according to Saudi & international ID types.
     *
     * @return string|null Arabic error message if invalid, null when valid.
     */
    public static function validateIdentity(?string $idType, ?string $idNumber): ?string
    {
        $type = trim((string) $idType);
        $num = preg_replace('/\s+/', '', trim((string) $idNumber));

        if (! in_array($type, self::ID_TYPES, true)) {
            return 'يرجى اختيار نوع الهوية الصحيح.';
        }

        if ($num === '') {
            return 'يرجى إدخال رقم الهوية / الإقامة / الجواز.';
        }

        if ($type === 'saudi' && ! preg_match('/^1\d{9}$/', $num)) {
            return 'رقم الهوية الوطنية السعودية يجب أن يتكون من 10 أرقام ويبدأ بالرقم 1.';
        }

        if ($type === 'resident' && ! preg_match('/^2\d{9}$/', $num)) {
            return 'رقم هوية المقيم (الإقامة) يجب أن يتكون من 10 أرقام ويبدأ بالرقم 2.';
        }

        if ($type === 'visitor' && ! preg_match('/^([34]\d{9}|[A-Za-z0-9\-]{6,20})$/', $num)) {
            return 'للزائر يرجى إدخال رقم الحدود (10 أرقام يبدأ بـ 3 أو 4) أو رقم جواز سفر صحيح.';
        }

        if ($type === 'gcc' && ! preg_match('/^[A-Za-z0-9\-]{6,20}$/', $num)) {
            return 'يرجى إدخال رقم الهوية الخليجية أو الجواز بشكل صحيح (6 إلى 20 خانة).';
        }

        if ($type === 'other' && ! preg_match('/^[A-Za-z0-9\-]{5,24}$/', $num)) {
            return 'يرجى إدخال رقم الوثيقة / الجواز بشكل صحيح (5 إلى 24 خانة).';
        }

        return null;
    }
}
