<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Vehicle extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'make',
        'model',
        'category',
        'body',
        'body_en',
        'image',
        'alt',
        'tagline',
        'tagline_en',
        'description',
        'description_en',
        'price_per_day',
        'price_per_week',
        'price_per_month',
        'deposit',
        'daily_km',
        'min_age',
        'availability',
        'chauffeur_available',
        'specs',
        'features',
        'features_en',
        'gallery',
        'colors',
        'showcase360',
        'seo',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'description' => 'array',
            'description_en' => 'array',
            'price_per_day' => 'integer',
            'price_per_week' => 'integer',
            'price_per_month' => 'integer',
            'deposit' => 'integer',
            'daily_km' => 'integer',
            'min_age' => 'integer',
            'chauffeur_available' => 'boolean',
            'specs' => 'array',
            'features' => 'array',
            'features_en' => 'array',
            'gallery' => 'array',
            'colors' => 'array',
            'showcase360' => 'array',
            'seo' => 'array',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }
}
