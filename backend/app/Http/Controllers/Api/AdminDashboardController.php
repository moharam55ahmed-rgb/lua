<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Inquiry;
use App\Models\Review;
use App\Models\Vehicle;
use App\Support\LuaDataTransformer;
use Illuminate\Http\JsonResponse;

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
}
