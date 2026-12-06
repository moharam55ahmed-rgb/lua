<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Booking extends Model
{
    protected $fillable = [
        'reference',
        'vehicle_id',
        'vehicle_slug',
        'vehicle_name',
        'city',
        'pickup_location',
        'pickup_date',
        'dropoff_date',
        'days',
        'with_chauffeur',
        'addons',
        'payment_method',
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
        'flight_number',
        'notes',
        'status',
        'admin_notes',
    ];

    protected function casts(): array
    {
        return [
            'vehicle_id' => 'integer',
            'days' => 'integer',
            'with_chauffeur' => 'boolean',
            'addons' => 'array',
            'subtotal' => 'integer',
            'discount_amount' => 'integer',
            'vat_rate' => 'float',
            'vat' => 'integer',
            'total' => 'integer',
            'deposit' => 'integer',
        ];
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }
}
