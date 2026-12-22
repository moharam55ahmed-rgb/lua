<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Ga4PurchaseDispatch extends Model
{
    protected $fillable = [
        'transaction_id',
        'booking_id',
        'measurement_id',
        'client_id',
        'status',
        'http_status',
        'payload_summary',
        'error_message',
        'sent_at',
    ];

    protected function casts(): array
    {
        return [
            'booking_id' => 'integer',
            'http_status' => 'integer',
            'payload_summary' => 'array',
            'sent_at' => 'datetime',
        ];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
