<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class City extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'name_en',
        'region',
        'region_en',
        'locations',
        'locations_en',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'locations' => 'array',
            'locations_en' => 'array',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
