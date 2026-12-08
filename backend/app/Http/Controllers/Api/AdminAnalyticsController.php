<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Coupon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminAnalyticsController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $from = trim((string) $request->query('from', ''));
        $to = trim((string) $request->query('to', ''));
        $dateBy = $request->query('date_by') === 'created_at' ? 'created_at' : 'pickup_date';

        $query = Booking::latest('id');
        if ($from !== '') {
            if ($dateBy === 'created_at') {
                $query->whereDate('created_at', '>=', $from);
            } else {
                $query->where('pickup_date', '>=', $from);
            }
        }
        if ($to !== '') {
            if ($dateBy === 'created_at') {
                $query->whereDate('created_at', '<=', $to);
            } else {
                $query->where('pickup_date', '<=', $to);
            }
        }

        $bookings = $query->get();
        $coupons = Coupon::all();

        $totalBookings = $bookings->count();
        $activeBookingsList = $bookings->whereIn('status', ['confirmed', 'completed']);
        $activeBookings = $activeBookingsList->count();
        $pendingBookings = $bookings->where('status', 'pending')->count();
        $cancelledBookings = $bookings->where('status', 'cancelled')->count();

        $confirmedRevenue = (int) $activeBookingsList->sum('total');
        $pipelineRevenue = (int) $bookings->whereNotIn('status', ['cancelled', 'abandoned'])->sum('total');
        $totalDaysBooked = (int) $bookings->whereNotIn('status', ['cancelled', 'abandoned'])->sum('days');
        $totalDiscountGiven = (int) $bookings->sum('discount_amount');
        $couponsUsedCount = $bookings->filter(fn ($b) => ! empty($b->coupon_code))->count();

        $avgBookingValue = $activeBookings > 0
            ? (int) round($confirmedRevenue / $activeBookings)
            : ($totalBookings > 0 ? (int) round($pipelineRevenue / $totalBookings) : 0);

        $conversionRate = $totalBookings > 0
            ? round(($activeBookings / $totalBookings) * 100, 1)
            : 0.0;

        // Top vehicles
        $vehicleGroups = [];
        foreach ($bookings as $b) {
            $slug = $b->vehicle_slug ?: 'unknown';
            if (! isset($vehicleGroups[$slug])) {
                $vehicleGroups[$slug] = [
                    'vehicleSlug' => $slug,
                    'vehicleName' => $b->vehicle_name ?: $slug,
                    'bookingsCount' => 0,
                    'confirmedCount' => 0,
                    'totalDays' => 0,
                    'totalRevenue' => 0,
                ];
            }
            $vehicleGroups[$slug]['bookingsCount']++;
            $vehicleGroups[$slug]['totalDays'] += (int) $b->days;
            if (in_array($b->status, ['confirmed', 'completed'], true)) {
                $vehicleGroups[$slug]['confirmedCount']++;
                $vehicleGroups[$slug]['totalRevenue'] += (int) $b->total;
            }
        }

        $topVehicles = collect(array_values($vehicleGroups))
            ->map(function (array $row) use ($totalBookings) {
                $row['sharePercent'] = $totalBookings > 0
                    ? round(($row['bookingsCount'] / $totalBookings) * 100, 1)
                    : 0.0;
                return $row;
            })
            ->sort(function ($a, $b) {
                if ($a['bookingsCount'] !== $b['bookingsCount']) {
                    return $b['bookingsCount'] <=> $a['bookingsCount'];
                }
                return $b['totalRevenue'] <=> $a['totalRevenue'];
            })
            ->values()
            ->all();

        // Cities breakdown
        $cityGroups = [];
        foreach ($bookings as $b) {
            $city = $b->city ?: 'غير محدد';
            if (! isset($cityGroups[$city])) {
                $cityGroups[$city] = [
                    'city' => $city,
                    'bookingsCount' => 0,
                    'totalRevenue' => 0,
                ];
            }
            $cityGroups[$city]['bookingsCount']++;
            if ($b->status !== 'cancelled') {
                $cityGroups[$city]['totalRevenue'] += (int) $b->total;
            }
        }
        $byCity = collect(array_values($cityGroups))
            ->sortByDesc('bookingsCount')
            ->values()
            ->all();

        // Payment methods
        $paymentGroups = [];
        foreach ($bookings as $b) {
            $m = strtolower((string) ($b->payment_method ?: 'tabby'));
            if (! isset($paymentGroups[$m])) {
                $paymentGroups[$m] = [
                    'method' => $m,
                    'count' => 0,
                    'totalRevenue' => 0,
                ];
            }
            $paymentGroups[$m]['count']++;
            if ($b->status !== 'cancelled') {
                $paymentGroups[$m]['totalRevenue'] += (int) $b->total;
            }
        }
        $byPaymentMethod = collect(array_values($paymentGroups))
            ->sortByDesc('count')
            ->values()
            ->all();

        // Add-ons popularity
        $addonCounts = [];
        foreach ($bookings as $b) {
            foreach (($b->addons ?? []) as $addon) {
                $id = is_array($addon) ? (string) ($addon['id'] ?? ($addon['title'] ?? 'addon')) : (string) $addon;
                $title = is_array($addon) ? (string) ($addon['title'] ?? $id) : $id;
                if (! isset($addonCounts[$id])) {
                    $addonCounts[$id] = [
                        'id' => $id,
                        'title' => $title,
                        'count' => 0,
                    ];
                }
                $addonCounts[$id]['count']++;
            }
        }
        $addonsPopularity = collect(array_values($addonCounts))
            ->sortByDesc('count')
            ->values()
            ->all();

        // Monthly trend
        $months = [];
        foreach ($bookings as $b) {
            $rawDate = $dateBy === 'created_at'
                ? optional($b->created_at)->format('Y-m-d')
                : (string) $b->pickup_date;
            $ym = strlen((string) $rawDate) >= 7 ? substr((string) $rawDate, 0, 7) : date('Y-m');
            if (! isset($months[$ym])) {
                $months[$ym] = [
                    'month' => $ym,
                    'bookingsCount' => 0,
                    'revenue' => 0,
                ];
            }
            $months[$ym]['bookingsCount']++;
            if ($b->status !== 'cancelled') {
                $months[$ym]['revenue'] += (int) $b->total;
            }
        }
        ksort($months);
        $monthlyTrend = array_values($months);

        // Coupon counts mapped by normalized customer phone
        $couponsByPhone = [];
        foreach ($coupons as $c) {
            $np = Coupon::normalizePhone($c->customer_phone);
            if ($np !== '') {
                $couponsByPhone[$np] = ($couponsByPhone[$np] ?? 0) + 1;
            }
        }

        // Customers & repeat loyalty tracking
        $customerMap = [];
        foreach ($bookings as $b) {
            $normPhone = Coupon::normalizePhone($b->customer_phone);
            $emailKey = strtolower(trim((string) $b->customer_email));
            $key = $normPhone !== '' ? ('p:' . $normPhone) : ($emailKey !== '' ? ('e:' . $emailKey) : ('n:' . $b->customer_name));

            if (! isset($customerMap[$key])) {
                $customerMap[$key] = [
                    'key' => $key,
                    'name' => $b->customer_name,
                    'phone' => $b->customer_phone,
                    'email' => $b->customer_email,
                    'bookingsCount' => 0,
                    'confirmedCount' => 0,
                    'totalSpent' => 0,
                    'lastBookingDate' => $b->pickup_date,
                    'vehicleCounts' => [],
                    'couponsCount' => $normPhone !== '' ? ($couponsByPhone[$normPhone] ?? 0) : 0,
                ];
            }

            $customerMap[$key]['bookingsCount']++;
            if (in_array($b->status, ['confirmed', 'completed'], true)) {
                $customerMap[$key]['confirmedCount']++;
            }
            if ($b->status !== 'cancelled') {
                $customerMap[$key]['totalSpent'] += (int) $b->total;
            }
            if ($b->pickup_date > $customerMap[$key]['lastBookingDate']) {
                $customerMap[$key]['lastBookingDate'] = $b->pickup_date;
            }
            if (! empty($b->customer_email) && empty($customerMap[$key]['email'])) {
                $customerMap[$key]['email'] = $b->customer_email;
            }
            $vName = $b->vehicle_name ?: $b->vehicle_slug;
            $customerMap[$key]['vehicleCounts'][$vName] = ($customerMap[$key]['vehicleCounts'][$vName] ?? 0) + 1;
        }

        $customers = collect(array_values($customerMap))
            ->map(function (array $c) {
                arsort($c['vehicleCounts']);
                $fav = array_key_first($c['vehicleCounts']) ?? '—';
                unset($c['vehicleCounts']);
                $c['favoriteVehicle'] = $fav;
                $c['isRepeat'] = $c['bookingsCount'] >= 2;
                return $c;
            })
            ->sort(function ($a, $b) {
                if ($a['bookingsCount'] !== $b['bookingsCount']) {
                    return $b['bookingsCount'] <=> $a['bookingsCount'];
                }
                return $b['totalSpent'] <=> $a['totalSpent'];
            })
            ->values()
            ->all();

        $totalUniqueCustomers = count($customers);
        $repeatCustomersCount = collect($customers)->where('isRepeat', true)->count();

        return response()->json([
            'range' => [
                'from' => $from !== '' ? $from : null,
                'to' => $to !== '' ? $to : null,
                'dateBy' => $dateBy,
            ],
            'summary' => [
                'totalBookings' => $totalBookings,
                'activeBookings' => $activeBookings,
                'pendingBookings' => $pendingBookings,
                'cancelledBookings' => $cancelledBookings,
                'confirmedRevenue' => $confirmedRevenue,
                'pipelineRevenue' => $pipelineRevenue,
                'avgBookingValue' => $avgBookingValue,
                'totalDaysBooked' => $totalDaysBooked,
                'conversionRate' => $conversionRate,
                'totalUniqueCustomers' => $totalUniqueCustomers,
                'repeatCustomersCount' => $repeatCustomersCount,
                'totalDiscountGiven' => $totalDiscountGiven,
                'couponsUsedCount' => $couponsUsedCount,
            ],
            'topVehicles' => $topVehicles,
            'byCity' => $byCity,
            'byStatus' => [
                'abandoned' => $bookings->where('status', 'abandoned')->count(),
                'pending' => $pendingBookings,
                'confirmed' => $bookings->where('status', 'confirmed')->count(),
                'completed' => $bookings->where('status', 'completed')->count(),
                'cancelled' => $cancelledBookings,
            ],
            'byPaymentMethod' => $byPaymentMethod,
            'addonsPopularity' => $addonsPopularity,
            'monthlyTrend' => $monthlyTrend,
            'customers' => $customers,
        ]);
    }
}
