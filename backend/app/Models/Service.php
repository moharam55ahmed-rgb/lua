<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $fillable = [
        'slug',
        'title',
        'title_en',
        'summary',
        'summary_en',
        'details',
        'details_en',
        'includes',
        'includes_en',
        'steps',
        'steps_en',
        'image',
        'alt',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'details' => 'array',
            'details_en' => 'array',
            'includes' => 'array',
            'includes_en' => 'array',
            'steps' => 'array',
            'steps_en' => 'array',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
