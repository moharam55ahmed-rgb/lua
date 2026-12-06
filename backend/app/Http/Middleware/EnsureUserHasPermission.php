<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasPermission
{
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = $request->user();

        if (! $user || ! $user->is_active) {
            return response()->json([
                'message' => 'الحساب غير نشط أو غير مصرح له بالدخول.',
            ], 403);
        }

        if (empty($permissions)) {
            return $next($request);
        }

        foreach ($permissions as $perm) {
            if ($user->hasPermission(trim($perm))) {
                return $next($request);
            }
        }

        return response()->json([
            'message' => 'ليس لديك صلاحية للوصول إلى هذا القسم.',
        ], 403);
    }
}
