<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable([
    'name',
    'email',
    'phone',
    'id_type',
    'id_number',
    'date_of_birth',
    'license_number',
    'password',
    'role',
    'permissions',
    'is_active',
    'branch_city',
    'branch_location',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    public const ALL_PERMISSIONS = [
        'dashboard',
        'vehicles',
        'bookings',
        'branch_tasks',
        'analytics',
        'coupons',
        'inquiries',
        'reviews',
        'services',
        'catalog',
        'pages',
        'payments',
        'seo',
        'settings',
        'users',
    ];

    public const ROLE_PRESETS = [
        'super_admin' => self::ALL_PERMISSIONS,
        'manager' => [
            'dashboard',
            'vehicles',
            'bookings',
            'branch_tasks',
            'analytics',
            'coupons',
            'inquiries',
            'reviews',
            'services',
            'catalog',
            'pages',
            'seo',
        ],
        'editor' => [
            'dashboard',
            'vehicles',
            'services',
            'catalog',
            'pages',
            'reviews',
            'seo',
        ],
        'bookings_agent' => [
            'dashboard',
            'bookings',
            'branch_tasks',
            'analytics',
            'coupons',
            'inquiries',
        ],
        'branch_agent' => [
            'dashboard',
            'branch_tasks',
            'bookings',
        ],
        'viewer' => ['dashboard'],
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'permissions' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function isCustomer(): bool
    {
        return $this->role === 'customer';
    }

    public function effectivePermissions(): array
    {
        if ($this->role === 'customer') {
            return [];
        }

        if (in_array($this->role, ['super_admin', 'admin'], true)) {
            return self::ALL_PERMISSIONS;
        }

        if (is_array($this->permissions) && count($this->permissions) > 0) {
            return array_values(array_intersect($this->permissions, self::ALL_PERMISSIONS));
        }

        return self::ROLE_PRESETS[$this->role] ?? ['dashboard'];
    }

    public function hasPermission(string $permission): bool
    {
        return in_array($permission, $this->effectivePermissions(), true);
    }
}
