<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WhatsappDispatch extends Model
{
    protected $fillable = [
        'idempotency_key',
        'booking_id',
        'template_name',
        'provider',
        'phone_e164',
        'status',
        'provider_message_id',
        'http_status',
        'attempts',
        'payload_summary',
        'error_message',
        'sent_at',
        'delivered_at',
    ];

    protected function casts(): array
    {
        return [
            'booking_id' => 'integer',
            'http_status' => 'integer',
            'attempts' => 'integer',
            'payload_summary' => 'array',
            'sent_at' => 'datetime',
            'delivered_at' => 'datetime',
        ];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
