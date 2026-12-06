<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Review extends Model
{
    protected $fillable = [
        'vehicle_id',
        'author',
        'author_en',
        'city',
        'city_en',
        'rating',
        'comment',
        'comment_en',
        'date_label',
        'date_label_en',
        'verified',
        'is_approved',
    ];

    protected function casts(): array
    {
        return [
            'vehicle_id' => 'integer',
            'rating' => 'integer',
            'verified' => 'boolean',
            'is_approved' => 'boolean',
        ];
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }
}
