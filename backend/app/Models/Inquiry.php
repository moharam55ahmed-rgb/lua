<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Inquiry extends Model
{
    protected $fillable = [
        'type',
        'name',
        'phone',
        'email',
        'subject',
        'message',
        'vehicle_slug',
        'status',
    ];
}
