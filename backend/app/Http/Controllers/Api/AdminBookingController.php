<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Support\LuaDataTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminBookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status');
        $query = Booking::latest('id');
        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }

        $items = $query->get()
            ->map(fn ($b) => LuaDataTransformer::transformBooking($b))
            ->values()
            ->all();

        return response()->json(['items' => $items]);
    }

    public function update(Request $request, Booking $booking): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|string|in:pending,confirmed,completed,cancelled',
            'admin_notes' => 'nullable|string|max:2000',
        ]);

        $booking->update([
            'status' => $data['status'],
            'admin_notes' => $data['admin_notes'] ?? $booking->admin_notes,
        ]);

        return response()->json([
            'item' => LuaDataTransformer::transformBooking($booking->fresh()),
        ]);
    }

    public function destroy(Booking $booking): JsonResponse
    {
        $booking->delete();

        return response()->json(['message' => 'تم حذف الحجز بنجاح.']);
    }
}
