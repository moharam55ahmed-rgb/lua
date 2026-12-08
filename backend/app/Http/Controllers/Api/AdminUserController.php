<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    private function transform(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'isActive' => (bool) $user->is_active,
            'branchCity' => $user->branch_city,
            'branchLocation' => $user->branch_location,
            'permissions' => $user->effectivePermissions(),
            'createdAt' => optional($user->created_at)->toIso8601String(),
        ];
    }

    public function index(): JsonResponse
    {
        $items = User::where('role', '!=', 'customer')
            ->orderBy('id')
            ->get()
            ->map(fn ($u) => $this->transform($u))
            ->values()
            ->all();

        return response()->json(['items' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:180|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => ['required', 'string', Rule::in(array_keys(User::ROLE_PRESETS))],
            'permissions' => 'nullable|array',
            'permissions.*' => ['string', Rule::in(User::ALL_PERMISSIONS)],
            'is_active' => 'nullable|boolean',
            'branch_city' => 'nullable|string|max:120',
            'branch_location' => 'nullable|string|max:255',
        ]);

        $perms = $data['role'] === 'super_admin'
            ? User::ALL_PERMISSIONS
            : array_values(array_unique($data['permissions'] ?? User::ROLE_PRESETS[$data['role']]));

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
            'permissions' => $perms,
            'is_active' => (bool) ($data['is_active'] ?? true),
            'branch_city' => ($data['branch_city'] ?? null) ?: null,
            'branch_location' => ($data['branch_location'] ?? null) ?: null,
        ]);

        return response()->json(['item' => $this->transform($user)], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $actor = $request->user();

        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:180|unique:users,email,' . $user->id,
            'password' => 'nullable|string|min:6',
            'role' => ['required', 'string', Rule::in(array_keys(User::ROLE_PRESETS))],
            'permissions' => 'nullable|array',
            'permissions.*' => ['string', Rule::in(User::ALL_PERMISSIONS)],
            'is_active' => 'nullable|boolean',
            'branch_city' => 'nullable|string|max:120',
            'branch_location' => 'nullable|string|max:255',
        ]);

        $nextActive = (bool) ($data['is_active'] ?? $user->is_active);
        $nextPerms = $data['role'] === 'super_admin'
            ? User::ALL_PERMISSIONS
            : array_values(array_unique($data['permissions'] ?? User::ROLE_PRESETS[$data['role']]));

        if ($actor && $actor->id === $user->id) {
            if (! $nextActive) {
                return response()->json([
                    'message' => 'لا يمكنك إيقاف حسابك الحالي.',
                ], 422);
            }
            if (! in_array('users', $nextPerms, true) && $data['role'] !== 'super_admin') {
                return response()->json([
                    'message' => 'لا يمكنك سحب صلاحية إدارة المستخدمين من حسابك الحالي.',
                ], 422);
            }
        }

        if (
            in_array($user->role, ['super_admin', 'admin'], true) &&
            ($data['role'] !== 'super_admin' || ! $nextActive)
        ) {
            $otherSuperAdmins = User::whereIn('role', ['super_admin', 'admin'])
                ->where('is_active', true)
                ->where('id', '!=', $user->id)
                ->count();
            if ($otherSuperAdmins === 0) {
                return response()->json([
                    'message' => 'يجب وجود حساب مدير عام (Super Admin) نشط واحد على الأقل.',
                ], 422);
            }
        }

        $updatePayload = [
            'name' => $data['name'],
            'email' => $data['email'],
            'role' => $data['role'],
            'permissions' => $nextPerms,
            'is_active' => $nextActive,
            'branch_city' => array_key_exists('branch_city', $data) ? (($data['branch_city'] ?? null) ?: null) : $user->branch_city,
            'branch_location' => array_key_exists('branch_location', $data) ? (($data['branch_location'] ?? null) ?: null) : $user->branch_location,
        ];

        if (! empty($data['password'])) {
            $updatePayload['password'] = Hash::make($data['password']);
        }

        $user->update($updatePayload);

        return response()->json(['item' => $this->transform($user->fresh())]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        $actor = $request->user();
        if ($actor && $actor->id === $user->id) {
            return response()->json([
                'message' => 'لا يمكنك حذف حسابك الحالي أثناء تسجيل الدخول.',
            ], 422);
        }

        if (in_array($user->role, ['super_admin', 'admin'], true)) {
            $otherSuperAdmins = User::whereIn('role', ['super_admin', 'admin'])
                ->where('is_active', true)
                ->where('id', '!=', $user->id)
                ->count();
            if ($otherSuperAdmins === 0) {
                return response()->json([
                    'message' => 'لا يمكن حذف آخر حساب مدير عام نشط.',
                ], 422);
            }
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'تم حذف المستخدم بنجاح.']);
    }
}
