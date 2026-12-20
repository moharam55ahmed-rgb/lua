<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\User;
use App\Services\BookingNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class CustomerAuthController extends Controller
{
    private function customerPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'idType' => $user->id_type,
            'idNumber' => $user->id_number,
            'dateOfBirth' => $user->date_of_birth,
            'licenseNumber' => $user->license_number,
            'role' => $user->role,
        ];
    }

    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|min:2|max:140',
            'email' => 'required|email|max:180|unique:users,email',
            'phone' => 'required|string|min:8|max:60',
            'password' => 'required|string|min:6',
            'id_type' => ['nullable', 'string', Rule::in(Booking::ID_TYPES)],
            'id_number' => 'nullable|string|max:40',
            'date_of_birth' => 'nullable|string|max:40',
            'license_number' => 'nullable|string|max:60',
        ]);

        if (! empty($data['id_type']) && ! empty($data['id_number'])) {
            $err = Booking::validateIdentity($data['id_type'], $data['id_number']);
            if ($err !== null) {
                return response()->json(['message' => $err], 422);
            }
        }

        $user = User::create([
            'name' => trim($data['name']),
            'email' => strtolower(trim($data['email'])),
            'phone' => trim($data['phone']),
            'id_type' => $data['id_type'] ?? null,
            'id_number' => ! empty($data['id_number']) ? trim($data['id_number']) : null,
            'date_of_birth' => $data['date_of_birth'] ?? null,
            'license_number' => ! empty($data['license_number']) ? trim($data['license_number']) : null,
            'password' => Hash::make($data['password']),
            'role' => 'customer',
            'permissions' => [],
            'is_active' => true,
        ]);

        $token = $user->createToken('lua-customer')->plainTextToken;

        return response()->json([
            'token' => $token,
            'customer' => $this->customerPayload($user),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', strtolower(trim($data['email'])))->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json([
                'message' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
            ], 422);
        }

        if (! $user->is_active) {
            return response()->json([
                'message' => 'تم إيقاف هذا الحساب. يرجى التواصل مع خدمة العملاء.',
            ], 403);
        }

        $token = $user->createToken('lua-customer')->plainTextToken;

        return response()->json([
            'token' => $token,
            'customer' => $this->customerPayload($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'customer' => $this->customerPayload($request->user()),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json(['message' => 'تم تسجيل الخروج بنجاح.']);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => 'required|string|min:2|max:140',
            'phone' => 'required|string|min:8|max:60',
            'id_type' => ['nullable', 'string', Rule::in(Booking::ID_TYPES)],
            'id_number' => 'nullable|string|max:40',
            'date_of_birth' => 'nullable|string|max:40',
            'license_number' => 'nullable|string|max:60',
        ]);

        if (! empty($data['id_type']) && ! empty($data['id_number'])) {
            $err = Booking::validateIdentity($data['id_type'], $data['id_number']);
            if ($err !== null) {
                return response()->json(['message' => $err], 422);
            }
        }

        $user->update([
            'name' => trim($data['name']),
            'phone' => trim($data['phone']),
            'id_type' => $data['id_type'] ?? $user->id_type,
            'id_number' => ! empty($data['id_number']) ? trim($data['id_number']) : $user->id_number,
            'date_of_birth' => $data['date_of_birth'] ?? $user->date_of_birth,
            'license_number' => ! empty($data['license_number']) ? trim($data['license_number']) : $user->license_number,
        ]);

        return response()->json([
            'message' => 'تم حفظ بيانات ملفك الشخصي بنجاح.',
            'customer' => $this->customerPayload($user->fresh()),
        ]);
    }

    public function forgotPassword(Request $request, BookingNotificationService $notifications): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email|max:180',
        ]);

        $email = strtolower(trim($data['email']));
        $user = User::where('email', $email)
            ->where('role', 'customer')
            ->where('is_active', true)
            ->first();

        if ($user) {
            $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $user->email],
                [
                    'token' => Hash::make($code),
                    'created_at' => now(),
                ]
            );

            try {
                $notifications->sendPasswordResetCode($user, $code);
            } catch (\Throwable) {
                // Keep generic response
            }
        }

        return response()->json([
            'message' => 'إذا كان البريد الإلكتروني مسجلاً لدينا، تم إرسال رمز التحقق المكوّن من 6 أرقام إلى بريدك الإلكتروني (صالح لمدة 15 دقيقة).',
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email|max:180',
            'code' => 'required|string|size:6',
            'password' => 'required|string|min:6',
        ]);

        $email = strtolower(trim($data['email']));
        $row = DB::table('password_reset_tokens')->where('email', $email)->first();

        if (
            ! $row ||
            ! $row->created_at ||
            Carbon::parse($row->created_at)->lt(now()->subMinutes(15)) ||
            ! Hash::check(trim($data['code']), $row->token)
        ) {
            return response()->json([
                'message' => 'رمز التحقق غير صحيح أو منتهي الصلاحية. يرجى طلب رمز جديد.',
            ], 422);
        }

        $user = User::where('email', $email)
            ->where('role', 'customer')
            ->where('is_active', true)
            ->first();

        if (! $user) {
            return response()->json([
                'message' => 'تعذر العثور على حساب عميل نشط لهذا البريد.',
            ], 422);
        }

        $user->password = Hash::make($data['password']);
        $user->save();
        $user->tokens()->delete();

        DB::table('password_reset_tokens')->where('email', $email)->delete();

        return response()->json([
            'message' => 'تم تحديث كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.',
        ]);
    }
}
