<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Coupon;
use App\Models\Inquiry;
use App\Models\Review;
use App\Models\Vehicle;
use App\Support\LuaDataTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class AdminDashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $vehiclesCount = Vehicle::count();
        $availableVehiclesCount = Vehicle::where('is_active', true)
            ->where('availability', 'available')
            ->count();
        $bookingsCount = Booking::count();
        $pendingBookingsCount = Booking::where('status', 'pending')->count();
        $confirmedBookingsCount = Booking::where('status', 'confirmed')->count();
        $unreadInquiriesCount = Inquiry::where('status', 'new')->count();
        $reviewsCount = Review::count();
        $estimatedRevenue = (int) Booking::whereIn('status', ['confirmed', 'completed'])->sum('total');

        $recentBookings = Booking::latest('id')
            ->limit(6)
            ->get()
            ->map(fn ($b) => LuaDataTransformer::transformBooking($b))
            ->values()
            ->all();

        $recentInquiries = Inquiry::latest('id')
            ->limit(5)
            ->get()
            ->map(fn ($i) => LuaDataTransformer::transformInquiry($i))
            ->values()
            ->all();

        $bookingsByStatus = [
            'pending' => Booking::where('status', 'pending')->count(),
            'confirmed' => Booking::where('status', 'confirmed')->count(),
            'completed' => Booking::where('status', 'completed')->count(),
            'cancelled' => Booking::where('status', 'cancelled')->count(),
        ];

        return response()->json([
            'stats' => [
                'vehiclesCount' => $vehiclesCount,
                'availableVehiclesCount' => $availableVehiclesCount,
                'bookingsCount' => $bookingsCount,
                'pendingBookingsCount' => $pendingBookingsCount,
                'confirmedBookingsCount' => $confirmedBookingsCount,
                'unreadInquiriesCount' => $unreadInquiriesCount,
                'reviewsCount' => $reviewsCount,
                'estimatedRevenue' => $estimatedRevenue,
            ],
            'recentBookings' => $recentBookings,
            'recentInquiries' => $recentInquiries,
            'bookingsByStatus' => $bookingsByStatus,
        ]);
    }

    public function reset(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! in_array($user->role, ['super_admin', 'admin'], true)) {
            return response()->json([
                'message' => 'فقط المدير العام يمكنه تنفيذ إعادة تعيين لوحة التحكم.',
            ], 403);
        }

        $data = $request->validate([
            'confirm_phrase' => 'required|string|max:40',
            'bookings_mode' => 'required|string|in:none,non_active,all',
            'clear_inquiries' => 'nullable|boolean',
            'reset_coupon_usage' => 'nullable|boolean',
        ]);

        $phrase = trim((string) $data['confirm_phrase']);
        if ($phrase !== 'تصفير' && strtoupper($phrase) !== 'RESET') {
            return response()->json([
                'message' => 'يرجى كتابة كلمة «تصفير» للتأكيد قبل المتابعة.',
            ], 422);
        }

        $bookingsMode = (string) $data['bookings_mode'];
        $clearInquiries = (bool) ($data['clear_inquiries'] ?? false);
        $resetCouponUsage = (bool) ($data['reset_coupon_usage'] ?? false);

        if ($bookingsMode === 'none' && ! $clearInquiries && ! $resetCouponUsage) {
            return response()->json([
                'message' => 'يرجى اختيار بند واحد على الأقل للتصفير.',
            ], 422);
        }

        $deletedBookings = 0;
        $deletedInquiries = 0;
        $resetCoupons = 0;

        DB::transaction(function () use (
            $bookingsMode,
            $clearInquiries,
            $resetCouponUsage,
            &$deletedBookings,
            &$deletedInquiries,
            &$resetCoupons
        ) {
            if ($bookingsMode !== 'none') {
                $bookingQuery = Booking::query();
                if ($bookingsMode === 'non_active') {
                    $bookingQuery->whereIn('status', ['abandoned', 'cancelled']);
                }

                $bookingIds = (clone $bookingQuery)->pluck('id');
                if ($bookingIds->isNotEmpty()) {
                    if (Schema::hasTable('whatsapp_dispatches')) {
                        DB::table('whatsapp_dispatches')
                            ->whereIn('booking_id', $bookingIds)
                            ->delete();
                    }
                    if (Schema::hasTable('ga4_purchase_dispatches')) {
                        DB::table('ga4_purchase_dispatches')
                            ->whereIn('booking_id', $bookingIds)
                            ->delete();
                    }
                }

                $deletedBookings = $bookingQuery->delete();
            }

            if ($clearInquiries) {
                $deletedInquiries = Inquiry::query()->delete();
            }

            if ($resetCouponUsage) {
                $resetCoupons = Coupon::query()->update(['used_count' => 0]);
            }
        });

        Log::info('Admin dashboard reset executed', [
            'admin_id' => $user->id,
            'bookings_mode' => $bookingsMode,
            'deleted_bookings' => $deletedBookings,
            'deleted_inquiries' => $deletedInquiries,
            'reset_coupons' => $resetCoupons,
        ]);

        return response()->json([
            'message' => 'تم تصفير البيانات المختارة بنجاح.',
            'summary' => [
                'deletedBookings' => $deletedBookings,
                'deletedInquiries' => $deletedInquiries,
                'resetCoupons' => $resetCoupons,
            ],
        ]);
    }
}
