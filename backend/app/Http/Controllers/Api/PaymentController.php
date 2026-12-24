<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Coupon;
use App\Models\User;
use App\Services\PaymentGatewayService;
use App\Support\LuaDataTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class PaymentController extends Controller
{
    public function initiate(Request $request, PaymentGatewayService $service): JsonResponse
    {
        $data = $request->validate([
            'reference' => 'nullable|string|max:60',
            'booking_id' => 'nullable|integer',
            'gateway' => ['required', 'string', Rule::in(PaymentGatewayService::SUPPORTED_GATEWAYS)],
            'frontend_origin' => 'nullable|string|max:255',
            'tabby_qa' => 'nullable|boolean',
        ]);

        $booking = $this->findCustomerBooking(
            $request->user(),
            $data['reference'] ?? null,
            isset($data['booking_id']) ? (int) $data['booking_id'] : null
        );

        $origin = trim((string) ($data['frontend_origin'] ?? ''));
        if ($origin === '') {
            $origin = $request->header('Origin') ?: 'http://localhost:3000';
        }

        $result = $service->initiateCheckout(
            $booking,
            $data['gateway'],
            $origin,
            $request->boolean('tabby_qa')
        );

        return response()->json([
            'mode' => $result['mode'],
            'checkoutUrl' => $result['checkoutUrl'],
            'gateway' => $result['gateway'],
            'transactionId' => $result['transactionId'],
            'reference' => $booking->reference,
            'booking' => LuaDataTransformer::transformBooking($booking->fresh()),
        ]);
    }

    public function verify(Request $request, PaymentGatewayService $service): JsonResponse
    {
        $data = $request->validate([
            'reference' => 'required|string|max:60',
            'gateway' => ['required', 'string', Rule::in(PaymentGatewayService::SUPPORTED_GATEWAYS)],
            'transaction_id' => 'nullable|string|max:140',
            'demo_result' => 'nullable|string|in:paid,failed,cancelled',
        ]);

        $booking = $this->findCustomerBooking($request->user(), $data['reference'], null);

        $res = $service->verifyAndConfirm(
            $booking,
            $data['gateway'],
            $data['transaction_id'] ?? null,
            $data['demo_result'] ?? null
        );

        return response()->json([
            'verified' => (bool) $res['verified'],
            'alreadyPaid' => (bool) $res['alreadyPaid'],
            'message' => $res['message'],
            'booking' => LuaDataTransformer::transformBooking($res['booking']),
            'notificationResults' => $res['notificationResults'],
        ]);
    }

    public function webhook(
        Request $request,
        string $gateway,
        PaymentGatewayService $service
    ): JsonResponse {
        $payload = $request->all();
        Log::info("Payment webhook received [{$gateway}]", [
            'gateway' => $gateway,
            'reference' => $payload['order_reference_id']
                ?? $payload['data']['metadata']['booking_reference']
                ?? $payload['order']['reference_id']
                ?? $payload['reference']['order']
                ?? null,
            'txId' => $payload['id'] ?? $payload['order_id'] ?? $payload['data']['id'] ?? null,
        ]);

        $res = $service->handleWebhook($gateway, $payload);

        return response()->json($res);
    }

    private function findCustomerBooking(
        User $user,
        ?string $reference,
        ?int $bookingId
    ): Booking {
        $booking = null;
        if ($bookingId) {
            $booking = Booking::find($bookingId);
        } elseif ($reference) {
            $booking = Booking::where('reference', trim($reference))->first();
        }

        if (! $booking) {
            abort(404, 'تعذر العثور على الحجز المطلوب.');
        }

        $normPhone = Coupon::normalizePhone($user->phone);
        $email = strtolower(trim((string) $user->email));

        $ownsBooking = ($booking->user_id === $user->id)
            || ($email !== '' && strtolower(trim((string) $booking->customer_email)) === $email)
            || ($normPhone !== '' && Coupon::normalizePhone($booking->customer_phone) === $normPhone);

        if (! $ownsBooking) {
            abort(403, 'غير مصرح لك بالوصول إلى هذا الحجز.');
        }

        return $booking;
    }
}
