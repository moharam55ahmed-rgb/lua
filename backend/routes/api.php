<?php

use App\Http\Controllers\Api\AdminAnalyticsController;
use App\Http\Controllers\Api\AdminAuthController;
use App\Http\Controllers\Api\AdminBookingController;
use App\Http\Controllers\Api\AdminCmsController;
use App\Http\Controllers\Api\AdminCouponController;
use App\Http\Controllers\Api\AdminDashboardController;
use App\Http\Controllers\Api\AdminInquiryController;
use App\Http\Controllers\Api\AdminReviewController;
use App\Http\Controllers\Api\AdminSketchfabController;
use App\Http\Controllers\Api\AdminTranslateController;
use App\Http\Controllers\Api\AdminUploadController;
use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\AdminVehicleController;
use App\Http\Controllers\Api\CustomerAuthController;
use App\Http\Controllers\Api\CustomerBookingController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PublicApiController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public API (Next.js site)
    Route::get('/health', [PublicApiController::class, 'health']);
    Route::get('/bootstrap', [PublicApiController::class, 'bootstrap']);
    Route::get('/vehicles', [PublicApiController::class, 'vehicles']);
    Route::get('/vehicles/{slug}', [PublicApiController::class, 'vehicle']);
    Route::get('/vehicles/{slug}/availability', [PublicApiController::class, 'vehicleAvailability']);
    Route::post('/bookings', [PublicApiController::class, 'storeBooking']);
    Route::post('/coupons/validate', [PublicApiController::class, 'validateCoupon']);
    Route::post('/inquiries', [PublicApiController::class, 'storeInquiry']);
    Route::post('/vehicles/{slug}/reviews', [PublicApiController::class, 'storeReview']);
    Route::post('/payments/webhook/{gateway}', [PaymentController::class, 'webhook'])
        ->whereIn('gateway', ['moyasar', 'tabby', 'tamara', 'tap']);

    // Customer Auth & Bookings
    Route::post('/customer/register', [CustomerAuthController::class, 'register']);
    Route::post('/customer/login', [CustomerAuthController::class, 'login']);
    Route::post('/customer/forgot-password', [CustomerAuthController::class, 'forgotPassword']);
    Route::post('/customer/reset-password', [CustomerAuthController::class, 'resetPassword']);
    Route::prefix('customer')->middleware('auth:sanctum')->group(function () {
        Route::get('/me', [CustomerAuthController::class, 'me']);
        Route::post('/logout', [CustomerAuthController::class, 'logout']);
        Route::put('/profile', [CustomerAuthController::class, 'updateProfile']);
        Route::get('/bookings', [CustomerBookingController::class, 'index']);
        Route::post('/bookings/draft', [CustomerBookingController::class, 'saveDraft']);
        Route::post('/bookings', [CustomerBookingController::class, 'store']);
        Route::post('/bookings/{booking}/cancel', [CustomerBookingController::class, 'cancel']);
        Route::post('/payments/initiate', [PaymentController::class, 'initiate']);
        Route::post('/payments/verify', [PaymentController::class, 'verify']);
    });

    // Admin Authentication
    Route::post('/admin/login', [AdminAuthController::class, 'login']);

    // Protected Admin Routes
    Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AdminAuthController::class, 'logout']);
        Route::get('/me', [AdminAuthController::class, 'me']);
        Route::put('/profile', [AdminAuthController::class, 'updateProfile']);

        Route::get('/dashboard', [AdminDashboardController::class, 'index'])
            ->middleware('perm:dashboard');
        Route::post('/dashboard/reset', [AdminDashboardController::class, 'reset'])
            ->middleware('perm:dashboard');
        Route::get('/sketchfab/search', [AdminSketchfabController::class, 'search'])
            ->middleware('perm:vehicles');
        Route::post('/upload', [AdminUploadController::class, 'store']);
        Route::post('/translate', [AdminTranslateController::class, 'translate']);

        Route::middleware('perm:vehicles')->group(function () {
            Route::get('/vehicles', [AdminVehicleController::class, 'index']);
            Route::post('/vehicles', [AdminVehicleController::class, 'store']);
            Route::put('/vehicles/{vehicle}', [AdminVehicleController::class, 'update']);
            Route::delete('/vehicles/{vehicle}', [AdminVehicleController::class, 'destroy']);
        });

        Route::middleware('perm:bookings')->group(function () {
            Route::get('/bookings/export', [AdminBookingController::class, 'export']);
            Route::get('/bookings', [AdminBookingController::class, 'index']);
            Route::put('/bookings/{booking}', [AdminBookingController::class, 'update']);
            Route::post('/bookings/{booking}/resend-notifications', [AdminBookingController::class, 'resendNotifications']);
            Route::delete('/bookings/{booking}', [AdminBookingController::class, 'destroy']);
        });

        Route::middleware('perm:branch_tasks')->group(function () {
            Route::get('/branch-tasks', [AdminBookingController::class, 'branchTasks']);
        });

        Route::middleware('perm:analytics')->group(function () {
            Route::get('/analytics', [AdminAnalyticsController::class, 'index']);
        });

        Route::middleware('perm:coupons')->group(function () {
            Route::get('/coupons', [AdminCouponController::class, 'index']);
            Route::post('/coupons', [AdminCouponController::class, 'store']);
            Route::put('/coupons/{coupon}', [AdminCouponController::class, 'update']);
            Route::delete('/coupons/{coupon}', [AdminCouponController::class, 'destroy']);
        });

        Route::middleware('perm:inquiries')->group(function () {
            Route::get('/inquiries', [AdminInquiryController::class, 'index']);
            Route::put('/inquiries/{inquiry}', [AdminInquiryController::class, 'update']);
            Route::delete('/inquiries/{inquiry}', [AdminInquiryController::class, 'destroy']);
        });

        Route::middleware('perm:reviews')->group(function () {
            Route::get('/reviews', [AdminReviewController::class, 'index']);
            Route::post('/reviews', [AdminReviewController::class, 'store']);
            Route::put('/reviews/{review}', [AdminReviewController::class, 'update']);
            Route::delete('/reviews/{review}', [AdminReviewController::class, 'destroy']);
        });

        Route::middleware('perm:services')->group(function () {
            Route::get('/services', [AdminCmsController::class, 'servicesIndex']);
            Route::post('/services', [AdminCmsController::class, 'serviceStore']);
            Route::put('/services/{service}', [AdminCmsController::class, 'serviceUpdate']);
            Route::delete('/services/{service}', [AdminCmsController::class, 'serviceDestroy']);
        });

        Route::middleware('perm:catalog')->group(function () {
            Route::get('/cities', [AdminCmsController::class, 'citiesIndex']);
            Route::post('/cities', [AdminCmsController::class, 'cityStore']);
            Route::put('/cities/{city}', [AdminCmsController::class, 'cityUpdate']);
            Route::delete('/cities/{city}', [AdminCmsController::class, 'cityDestroy']);

            Route::get('/brands', [AdminCmsController::class, 'brandsIndex']);
            Route::post('/brands', [AdminCmsController::class, 'brandStore']);
            Route::put('/brands/{brand}', [AdminCmsController::class, 'brandUpdate']);
            Route::delete('/brands/{brand}', [AdminCmsController::class, 'brandDestroy']);

            Route::get('/faqs', [AdminCmsController::class, 'faqsIndex']);
            Route::post('/faqs', [AdminCmsController::class, 'faqStore']);
            Route::put('/faqs/{faq}', [AdminCmsController::class, 'faqUpdate']);
            Route::delete('/faqs/{faq}', [AdminCmsController::class, 'faqDestroy']);
        });

        Route::middleware('perm:settings,pages,payments,services,seo')->group(function () {
            Route::get('/settings', [AdminCmsController::class, 'getSettings']);
            Route::put('/settings', [AdminCmsController::class, 'updateSettings']);
        });

        Route::middleware('perm:users')->group(function () {
            Route::get('/users', [AdminUserController::class, 'index']);
            Route::post('/users', [AdminUserController::class, 'store']);
            Route::put('/users/{user}', [AdminUserController::class, 'update']);
            Route::delete('/users/{user}', [AdminUserController::class, 'destroy']);
        });
    });
});
