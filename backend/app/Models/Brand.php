<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Brand extends Model
{
    protected $fillable = [
        'name',
        'logo',
        'height',
        'width',
        'intrinsic_height',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'height' => 'integer',
            'width' => 'integer',
            'intrinsic_height' => 'integer',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
