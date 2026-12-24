<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Coupon;
use App\Models\Ga4PurchaseDispatch;
use App\Models\SiteSetting;
use App\Models\WhatsappDispatch;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class PaymentGatewayService
{
    public const SUPPORTED_GATEWAYS = ['moyasar', 'tabby', 'tamara', 'tap'];

    public function __construct(
        private readonly BookingNotificationService $notifications
    ) {
    }

    public function getGatewayConfig(string $gatewayId): ?array
    {
        $payments = SiteSetting::where('key', 'payments')->value('value');
        if (! is_array($payments)) {
            return null;
        }

        foreach ($payments as $gw) {
            if (is_array($gw) && ($gw['id'] ?? null) === $gatewayId) {
                return $gw;
            }
        }

        return null;
    }

    public function isDemoSandboxAllowed(?array $gw): bool
    {
        if (! $gw) {
            return true;
        }
        $enabled = array_key_exists('enabled', $gw) ? (bool) $gw['enabled'] : true;
        if (! $enabled) {
            return false;
        }
        $mode = (string) ($gw['mode'] ?? 'sandbox');
        $secretKey = trim((string) ($gw['secretKey'] ?? ''));

        return $mode === 'sandbox' && $secretKey === '';
    }

    public function initiateCheckout(
        Booking $booking,
        string $gatewayId,
        string $frontendOrigin,
        bool $allowTabbySandboxQa = false
    ): array {
        if (! in_array($gatewayId, self::SUPPORTED_GATEWAYS, true)) {
            $this->fail('بوابة الدفع المختارة غير مدعومة.', 422);
        }

        $gw = $this->getGatewayConfig($gatewayId);
        $isTabbySandbox = $gatewayId === 'tabby' && (($gw['mode'] ?? '') === 'sandbox');
        $emailLower = strtolower(trim((string) $booking->customer_email));
        $isTabbyTestEmail = in_array($emailLower, ['otp.success@tabby.ai', 'otp.rejected@tabby.ai'], true);
        if (
            $gw
            && array_key_exists('enabled', $gw)
            && ! (bool) $gw['enabled']
            && ! ($isTabbySandbox && ($allowTabbySandboxQa || $isTabbyTestEmail))
        ) {
            $this->fail('بوابة الدفع المختارة معطلة حالياً من لوحة التحكم.', 422);
        }

        $origin = rtrim(trim($frontendOrigin) ?: 'http://localhost:3000', '/');
        if (! preg_match('/^https?:\/\//i', $origin)) {
            $origin = 'http://localhost:3000';
        }

        $callbackUrl = "{$origin}/booking/payment-callback?ref=" . urlencode($booking->reference)
            . '&gateway=' . urlencode($gatewayId);
        $webhookUrl = url("/api/v1/payments/webhook/{$gatewayId}");

        $booking->update([
            'payment_method' => $gatewayId,
            'payment_gateway' => $gatewayId,
            'payment_status' => $booking->payment_status === 'paid' ? 'paid' : 'pending',
        ]);

        if ($this->isDemoSandboxAllowed($gw)) {
            return [
                'mode' => 'demo_sandbox',
                'checkoutUrl' => "{$callbackUrl}&demo=1",
                'gateway' => $gatewayId,
                'transactionId' => null,
            ];
        }

        $secretKey = trim((string) ($gw['secretKey'] ?? ''));
        $publicKey = trim((string) ($gw['publicKey'] ?? ''));
        $merchantCode = trim((string) ($gw['merchantCode'] ?? ''));
        $mode = (string) ($gw['mode'] ?? 'sandbox');

        if ($secretKey === '') {
            $this->fail('يرجى إدخال المفتاح السري (Secret Key) لبوابة الدفع في لوحة التحكم.', 422);
        }

        if ($gatewayId === 'moyasar') {
            return $this->initiateMoyasar($booking, $secretKey, $callbackUrl, $origin);
        }
        if ($gatewayId === 'tabby') {
            return $this->initiateTabby($booking, $secretKey, $merchantCode, $callbackUrl);
        }
        if ($gatewayId === 'tamara') {
            return $this->initiateTamara($booking, $secretKey, $mode, $callbackUrl, $webhookUrl);
        }

        return $this->initiateTap($booking, $secretKey, $callbackUrl, $webhookUrl);
    }

    public function verifyAndConfirm(
        Booking $booking,
        string $gatewayId,
        ?string $transactionId = null,
        ?string $demoResult = null
    ): array {
        if (! in_array($gatewayId, self::SUPPORTED_GATEWAYS, true)) {
            $this->fail('بوابة الدفع غير مدعومة.', 422);
        }

        if ($booking->payment_status === 'paid') {
            $ga4ServerSent = Ga4PurchaseDispatch::where('transaction_id', $booking->reference)
                ->where('status', 'sent')
                ->exists();

            return [
                'verified' => true,
                'alreadyPaid' => true,
                'ga4ServerSent' => $ga4ServerSent,
                'message' => 'تم تأكيد الدفع والحجز مسبقاً.',
                'booking' => $booking,
                'notificationResults' => null,
            ];
        }

        $gw = $this->getGatewayConfig($gatewayId);

        if ($demoResult !== null) {
            if (! $this->isDemoSandboxAllowed($gw)) {
                $this->fail('وضع المحاكاة معطّل لأن مفاتيح البوابة الفعلية مفعّلة.', 403);
            }

            if ($demoResult === 'paid') {
                $txId = 'SANDBOX-' . strtoupper($gatewayId) . '-' . strtoupper(Str::random(8));
                $notifResults = $this->markBookingPaidAndConfirmed($booking, $gatewayId, $txId, [
                    'mode' => 'demo_sandbox',
                    'gateway' => $gatewayId,
                    'verified_at' => now()->toIso8601String(),
                ]);

                return [
                    'verified' => true,
                    'alreadyPaid' => false,
                    'ga4ServerSent' => false,
                    'message' => 'تم تأكيد الدفع بنجاح وتأكيد الحجز تلقائياً.',
                    'booking' => $booking->fresh(),
                    'notificationResults' => $notifResults,
                ];
            }

            return $this->markBookingPaymentFailed(
                $booking,
                $gatewayId,
                'لم يكتمل الدفع — تم حفظ بيانات حجزك كطلب غير مكتمل ويمكنك استكماله في أي وقت.'
            );
        }

        $secretKey = trim((string) ($gw['secretKey'] ?? ''));
        $mode = (string) ($gw['mode'] ?? 'sandbox');
        $txId = trim((string) ($transactionId ?: $booking->payment_transaction_id ?: ''));

        if ($secretKey === '' || $txId === '') {
            return $this->markBookingPaymentFailed(
                $booking,
                $gatewayId,
                'تعذر التحقق من رقم العملية لدى بوابة الدفع.'
            );
        }

        $verification = match ($gatewayId) {
            'moyasar' => $this->verifyMoyasar($booking, $secretKey, $txId),
            'tabby' => $this->verifyTabby($booking, $secretKey, $txId),
            'tamara' => $this->verifyTamara($booking, $secretKey, $mode, $txId),
            'tap' => $this->verifyTap($secretKey, $txId),
        };

        if ($verification['verified']) {
            $verifiedMeta = array_merge(
                is_array($verification['meta'] ?? null) ? $verification['meta'] : [],
                ['mode' => $mode]
            );
            $notifResults = $this->markBookingPaidAndConfirmed(
                $booking,
                $gatewayId,
                $verification['transactionId'] ?: $txId,
                $verifiedMeta
            );

            $ga4ServerSent = Ga4PurchaseDispatch::where('transaction_id', $booking->reference)
                ->where('status', 'sent')
                ->exists();

            return [
                'verified' => true,
                'alreadyPaid' => false,
                'ga4ServerSent' => $ga4ServerSent,
                'message' => 'تم التحقق من الدفع وتأكيد الحجز تلقائياً.',
                'booking' => $booking->fresh(),
                'notificationResults' => $notifResults,
            ];
        }

        return $this->markBookingPaymentFailed(
            $booking,
            $gatewayId,
            $verification['message'] ?? 'لم يتم تأكيد الدفع من البوابة بعد.'
        );
    }

    public function handleWebhook(string $gatewayId, array $payload): array
    {
        if (! in_array($gatewayId, self::SUPPORTED_GATEWAYS, true)) {
            $this->fail('Unsupported payment gateway webhook.', 422);
        }

        if ($gatewayId === 'moyasar') {
            $expectedSecret = trim((string) config('services.moyasar.webhook_secret', ''));
            $incomingSecret = trim((string) ($payload['secret_token'] ?? ''));

            if ($expectedSecret !== '' && ($incomingSecret === '' || ! hash_equals($expectedSecret, $incomingSecret))) {
                Log::warning('Moyasar webhook rejected: invalid secret_token');
                $this->fail('Unauthorized webhook signature.', 401);
            }

            if (strtolower((string) ($payload['type'] ?? '')) === 'webhook_verification') {
                $webhookId = trim((string) ($payload['data']['webhook_id'] ?? ''));
                $code = trim((string) ($payload['data']['verification_code'] ?? ''));

                Log::info('[Moyasar Webhook Verification Code]', [
                    'webhook_id' => $webhookId,
                    'verification_code' => $code,
                ]);

                $autoVerified = false;
                $verifyHttp = null;
                $gw = $this->getGatewayConfig('moyasar');
                $sk = trim((string) ($gw['secretKey'] ?? ''));

                if ($sk !== '' && $webhookId !== '' && $code !== '') {
                    try {
                        $verifyResp = Http::timeout(25)
                            ->withBasicAuth($sk, '')
                            ->post("https://api.moyasar.com/v1/webhooks/{$webhookId}/verify", [
                                'code' => $code,
                            ]);
                        $verifyHttp = $verifyResp->status();
                        $autoVerified = $verifyResp->successful();
                        Log::info('Moyasar webhook auto-verify attempted', [
                            'webhook_id' => $webhookId,
                            'http_status' => $verifyHttp,
                            'auto_verified' => $autoVerified,
                        ]);
                    } catch (\Throwable $e) {
                        Log::warning('Moyasar webhook auto-verify failed', [
                            'webhook_id' => $webhookId,
                            'error' => $e->getMessage(),
                        ]);
                    }
                }

                return [
                    'ok' => true,
                    'type' => 'webhook_verification',
                    'webhook_id' => $webhookId,
                    'auto_verified' => $autoVerified,
                    'http_status' => $verifyHttp,
                ];
            }
        }

        [$reference, $txId] = match ($gatewayId) {
            'moyasar' => [
                $payload['data']['metadata']['booking_reference']
                    ?? $payload['metadata']['booking_reference']
                    ?? null,
                $payload['data']['id'] ?? $payload['id'] ?? null,
            ],
            'tabby' => [
                $payload['order']['reference_id']
                    ?? $payload['meta']['booking_reference']
                    ?? null,
                $payload['id'] ?? null,
            ],
            'tamara' => [
                $payload['order_reference_id'] ?? null,
                $payload['order_id'] ?? null,
            ],
            'tap' => [
                $payload['reference']['order'] ?? null,
                $payload['id'] ?? null,
            ],
        };

        $booking = null;
        if ($reference) {
            $booking = Booking::where('reference', trim((string) $reference))->first();
        }
        if (! $booking && $txId) {
            $booking = Booking::where('payment_transaction_id', trim((string) $txId))->first();
        }
        if (! $booking && $gatewayId === 'moyasar') {
            $invoiceId = $payload['data']['invoice_id'] ?? null;
            if ($invoiceId) {
                $booking = Booking::where('payment_transaction_id', trim((string) $invoiceId))->first();
            }
        }

        if (! $booking) {
            return [
                'ok' => false,
                'message' => 'Booking not found for webhook payload.',
            ];
        }

        $res = $this->verifyAndConfirm(
            $booking,
            $gatewayId,
            $txId ? (string) $txId : null,
            null
        );

        return [
            'ok' => true,
            'verified' => $res['verified'],
            'reference' => $booking->reference,
        ];
    }

    private function markBookingPaidAndConfirmed(
        Booking $booking,
        string $gatewayId,
        string $transactionId,
        array $meta
    ): ?array {
        $isDemoSandbox = ($meta['mode'] ?? null) === 'demo_sandbox';
        $isSandboxPayment = $isDemoSandbox || (($meta['mode'] ?? null) === 'sandbox');
        $firstPaidTransition = false;
        $wasConfirmed = false;
        $dispatchToSend = null;
        $ga4DispatchToSend = null;

        DB::transaction(function () use (
            $booking,
            $gatewayId,
            $transactionId,
            $meta,
            $isSandboxPayment,
            &$firstPaidTransition,
            &$wasConfirmed,
            &$dispatchToSend,
            &$ga4DispatchToSend
        ) {
            /** @var Booking $locked */
            $locked = Booking::where('id', $booking->id)->lockForUpdate()->firstOrFail();

            $firstPaidTransition = $locked->payment_status !== 'paid';
            $wasConfirmed = $locked->status === 'confirmed';

            $existingMeta = is_array($locked->payment_meta) ? $locked->payment_meta : [];

            $locked->update([
                'payment_status' => 'paid',
                'payment_gateway' => $gatewayId,
                'payment_method' => $gatewayId,
                'payment_transaction_id' => $transactionId,
                'paid_at' => $locked->paid_at ?? now(),
                'payment_meta' => array_merge($existingMeta, $meta),
                'status' => $locked->status === 'completed' ? 'completed' : 'confirmed',
                'confirmed_at' => $locked->confirmed_at ?? now(),
                'abandoned_at' => null,
                'handover_status' => $locked->handover_status ?: 'pending',
            ]);

            if ($firstPaidTransition && ! $isSandboxPayment) {
                $templateName = trim((string) config('services.respond_io.template_name', 'lua_booking_confirmed_ar'))
                    ?: 'lua_booking_confirmed_ar';
                $idempotencyKey = "booking:{$locked->id}:{$templateName}";
                $phoneE164 = $this->notifications->formatE164Phone($locked->customer_phone);

                $dispatch = WhatsappDispatch::firstOrCreate(
                    ['idempotency_key' => $idempotencyKey],
                    [
                        'booking_id' => $locked->id,
                        'template_name' => $templateName,
                        'provider' => 'respond_io',
                        'phone_e164' => $phoneE164,
                        'status' => 'pending',
                    ]
                );

                if ($dispatch->wasRecentlyCreated) {
                    $dispatchToSend = $dispatch;
                }

                $ga4Dispatch = Ga4PurchaseDispatch::firstOrCreate(
                    ['transaction_id' => $locked->reference],
                    [
                        'booking_id' => $locked->id,
                        'status' => 'pending',
                    ]
                );

                if ($ga4Dispatch->wasRecentlyCreated) {
                    $ga4DispatchToSend = $ga4Dispatch;
                }
            }
        });

        $fresh = $booking->fresh();
        if (! $firstPaidTransition && $wasConfirmed) {
            return null;
        }

        // Keep email, WhatsApp Respond.io, and GA4 Measurement Protocol paths completely independent AFTER commit
        $emailResult = null;
        if ($firstPaidTransition || ! $wasConfirmed) {
            try {
                $emailResult = $this->notifications->sendOrderConfirmedEmailOnly($fresh);
            } catch (\Throwable $e) {
                Log::warning('Paid booking email path failed: ' . $e->getMessage(), [
                    'booking_id' => $fresh->id,
                ]);
                $emailResult = [
                    'status' => 'failed',
                    'detail' => $e->getMessage(),
                ];
            }
        }

        $waResult = null;
        if ($dispatchToSend !== null) {
            try {
                $waResult = $this->notifications->sendPaidBookingRespondIo($fresh, $dispatchToSend);
            } catch (\Throwable $e) {
                Log::warning('Paid booking Respond.io path failed: ' . $e->getMessage(), [
                    'booking_id' => $fresh->id,
                ]);
                $waResult = [
                    'status' => 'failed',
                    'provider' => 'respond_io',
                    'detail' => $e->getMessage(),
                ];
            }
        } elseif ($isSandboxPayment) {
            $waResult = [
                'status' => $isDemoSandbox ? 'skipped_demo' : 'skipped_sandbox',
                'provider' => 'respond_io',
                'detail' => 'تم تخطي إرسال قالب واتساب الرسمي لوضع التجربة (Sandbox).',
            ];
        }

        $ga4Result = null;
        if ($ga4DispatchToSend !== null) {
            try {
                $ga4Result = app(Ga4PurchaseService::class)->sendPaidBookingPurchase($fresh, $ga4DispatchToSend);
            } catch (\Throwable $e) {
                Log::warning('Paid booking GA4 Measurement Protocol path failed: ' . $e->getMessage(), [
                    'booking_id' => $fresh->id,
                ]);
                $ga4Result = [
                    'status' => 'failed',
                    'serverSent' => false,
                    'detail' => $e->getMessage(),
                ];
            }
        }

        return [
            'whatsapp' => $waResult,
            'email' => $emailResult,
            'ga4' => $ga4Result,
        ];
    }

    private function markBookingPaymentFailed(
        Booking $booking,
        string $gatewayId,
        string $message
    ): array {
        if (! in_array($booking->status, ['confirmed', 'completed'], true)) {
            $booking->update([
                'payment_status' => 'failed',
                'payment_gateway' => $gatewayId,
                'status' => 'abandoned',
                'abandoned_at' => now(),
            ]);
        } else {
            $booking->update([
                'payment_status' => 'failed',
                'payment_gateway' => $gatewayId,
            ]);
        }

        return [
            'verified' => false,
            'alreadyPaid' => false,
            'ga4ServerSent' => false,
            'message' => $message,
            'booking' => $booking->fresh(),
            'notificationResults' => null,
        ];
    }

    private function initiateMoyasar(
        Booking $booking,
        string $secretKey,
        string $callbackUrl,
        string $origin
    ): array {
        try {
            $resp = Http::timeout(25)
                ->withBasicAuth($secretKey, '')
                ->post('https://api.moyasar.com/v1/invoices', [
                    'amount' => max(100, (int) $booking->total * 100),
                    'currency' => 'SAR',
                    'description' => "LUA Car Rental — {$booking->reference}",
                    'callback_url' => $callbackUrl,
                    'success_url' => $callbackUrl,
                    'back_url' => "{$origin}/booking?draft={$booking->id}",
                    'metadata' => [
                        'booking_reference' => $booking->reference,
                        'booking_id' => (string) $booking->id,
                    ],
                ]);
        } catch (ConnectionException $e) {
            Log::warning('Payment gateway timeout', [
                'booking_reference' => $booking->reference,
                'gateway' => 'moyasar',
            ]);
            $this->fail('استغرقت بوابة الدفع وقتاً طويلاً للاستجابة — يرجى المحاولة مرة أخرى.', 504);
        }

        $json = $resp->json() ?? [];
        if (! $resp->successful() || empty($json['url'])) {
            $this->fail('تعذر إنشاء فاتورة الدفع عبر ميسر: ' . ($json['message'] ?? $resp->status()), 502);
        }

        $txId = (string) ($json['id'] ?? '');
        if ($txId !== '') {
            $booking->update(['payment_transaction_id' => $txId]);
        }

        return [
            'mode' => 'gateway',
            'checkoutUrl' => (string) $json['url'],
            'gateway' => 'moyasar',
            'transactionId' => $txId ?: null,
        ];
    }

    private function initiateTabby(
        Booking $booking,
        string $secretKey,
        string $merchantCode,
        string $callbackUrl
    ): array {
        $total = round((float) $booking->total, 2);
        $tax = round(min($total, max(0.0, (float) ($booking->vat ?? 0))), 2);
        $discount = round(max(0.0, (float) ($booking->discount_amount ?? 0)), 2);
        $unitPrice = round(max(0.0, $total - $tax + $discount), 2);

        $phone = '+' . $this->normalizeSaudiPhone($booking->customer_phone);
        $email = filter_var($booking->customer_email, FILTER_VALIDATE_EMAIL)
            ? $booking->customer_email
            : 'info@lua.sa';
        $city = trim((string) ($booking->city ?: 'Riyadh')) ?: 'Riyadh';
        $address = trim((string) ($booking->pickup_location ?: $city)) ?: 'Riyadh, Saudi Arabia';

        $buyer = [
            'phone' => $phone,
            'email' => $email,
            'name' => trim((string) $booking->customer_name) ?: 'Customer',
        ];
        if (! empty($booking->date_of_birth)) {
            $dob = substr(trim((string) $booking->date_of_birth), 0, 10);
            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $dob)) {
                $buyer['dob'] = $dob;
            }
        }

        // Build buyer_history & order_history from customer's prior bookings (excluding current)
        $booking->loadMissing('user');
        $priorQuery = Booking::where('id', '!=', $booking->id);
        if ($booking->user_id) {
            $priorQuery->where(function ($q) use ($booking) {
                $q->where('user_id', $booking->user_id);
                if (! empty($booking->customer_email)) {
                    $q->orWhere('customer_email', $booking->customer_email);
                }
            });
        } elseif (! empty($booking->customer_email)) {
            $priorQuery->where('customer_email', $booking->customer_email);
        } else {
            $priorQuery->whereRaw('1 = 0');
        }

        $loyaltyLevel = (clone $priorQuery)
            ->whereIn('status', ['confirmed', 'completed'])
            ->count();

        $priorBookings = (clone $priorQuery)
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        $registeredSince = $booking->user?->created_at?->toIso8601String()
            ?? $booking->created_at?->toIso8601String()
            ?? now()->toIso8601String();

        $buyerHistory = [
            'registered_since' => $registeredSince,
            'loyalty_level' => (int) $loyaltyLevel,
            'wishlist_count' => 0,
            'is_social_networks_connected' => false,
            'is_phone_number_verified' => true,
            'is_email_verified' => true,
        ];

        $orderHistory = $priorBookings->map(function (Booking $prev) {
            $prevStatus = match ($prev->status) {
                'completed' => 'complete',
                'confirmed' => 'processing',
                'cancelled' => 'canceled',
                'pending', 'abandoned' => 'new',
                default => 'unknown',
            };
            $prevCity = trim((string) ($prev->city ?: 'Riyadh')) ?: 'Riyadh';
            $prevAddress = trim((string) ($prev->pickup_location ?: $prevCity)) ?: 'Riyadh, Saudi Arabia';
            $prevAmount = number_format((float) $prev->total, 2, '.', '');
            $prevEmail = filter_var($prev->customer_email, FILTER_VALIDATE_EMAIL)
                ? $prev->customer_email
                : 'info@lua.sa';

            return [
                'purchased_at' => $prev->created_at?->toIso8601String() ?? now()->toIso8601String(),
                'amount' => $prevAmount,
                'payment_method' => (string) ($prev->payment_method ?: 'card'),
                'status' => $prevStatus,
                'buyer' => [
                    'phone' => '+' . $this->normalizeSaudiPhone($prev->customer_phone),
                    'email' => $prevEmail,
                    'name' => trim((string) $prev->customer_name) ?: 'Customer',
                ],
                'shipping_address' => [
                    'city' => $prevCity,
                    'address' => $prevAddress,
                    'zip' => '11564',
                ],
                'items' => [[
                    'reference_id' => (string) ($prev->vehicle_slug ?: 'vehicle'),
                    'title' => (string) ($prev->vehicle_name ?: 'Car Rental'),
                    'description' => "Car Rental Booking {$prev->reference}",
                    'quantity' => 1,
                    'unit_price' => $prevAmount,
                    'category' => 'Car Rental',
                ]],
            ];
        })->values()->all();

        try {
            $resp = Http::timeout(25)
                ->withToken($secretKey)
                ->post('https://api.tabby.ai/api/v2/checkout', [
                    'payment' => [
                        'amount' => number_format($total, 2, '.', ''),
                        'currency' => 'SAR',
                        'description' => "LUA Booking {$booking->reference}",
                        'buyer' => $buyer,
                        'shipping_address' => [
                            'city' => $city,
                            'address' => $address,
                            'zip' => '11564',
                        ],
                        'order' => [
                            'tax_amount' => number_format($tax, 2, '.', ''),
                            'shipping_amount' => '0.00',
                            'discount_amount' => number_format($discount, 2, '.', ''),
                            'reference_id' => $booking->reference,
                            'items' => [[
                                'reference_id' => (string) ($booking->vehicle_slug ?: 'vehicle'),
                                'title' => (string) ($booking->vehicle_name ?: 'Car Rental'),
                                'description' => "LUA Car Rental — {$booking->reference}",
                                'quantity' => 1,
                                'unit_price' => number_format($unitPrice, 2, '.', ''),
                                'category' => 'Car Rental',
                            ]],
                        ],
                        'buyer_history' => $buyerHistory,
                        'order_history' => $orderHistory,
                        'meta' => [
                            'booking_reference' => $booking->reference,
                            'booking_id' => (string) $booking->id,
                        ],
                    ],
                    'lang' => 'ar',
                    'merchant_code' => $merchantCode ?: 'default',
                    'merchant_urls' => [
                        'success' => $callbackUrl,
                        'cancel' => "{$callbackUrl}&status=cancelled",
                        'failure' => "{$callbackUrl}&status=failed",
                    ],
                ]);
        } catch (ConnectionException $e) {
            Log::warning('Payment gateway timeout', [
                'booking_reference' => $booking->reference,
                'gateway' => 'tabby',
            ]);
            $this->fail('استغرقت بوابة الدفع وقتاً طويلاً للاستجابة — يرجى المحاولة مرة أخرى.', 504);
        }

        $json = $resp->json() ?? [];
        $sessionStatus = strtolower((string) ($json['status'] ?? ''));
        $webUrl = $json['configuration']['available_products']['installments'][0]['web_url'] ?? null;
        if (! $resp->successful() || $sessionStatus === 'rejected' || empty($webUrl)) {
            Log::warning('Tabby checkout failed', [
                'booking_reference' => $booking->reference,
                'status' => $resp->status(),
                'response_status' => $sessionStatus ?: null,
            ]);
            if ($sessionStatus === 'rejected') {
                $this->fail('عذراً، تابي غير متاح حالياً لهذا الطلب. يمكنك اختيار طريقة دفع أخرى.', 422);
            }
            $this->fail('تعذر بدء جلسة التقسيط عبر تابي (Tabby). تأكد من صحة المفاتيح وأهلية الطلب.', 502);
        }

        $txId = (string) ($json['payment']['id'] ?? '');
        if ($txId !== '') {
            $booking->update(['payment_transaction_id' => $txId]);
        }

        return [
            'mode' => 'gateway',
            'checkoutUrl' => (string) $webUrl,
            'gateway' => 'tabby',
            'transactionId' => $txId ?: null,
        ];
    }

    private function initiateTamara(
        Booking $booking,
        string $secretKey,
        string $mode,
        string $callbackUrl,
        string $webhookUrl
    ): array {
        $base = $mode === 'live' ? 'https://api.tamara.co' : 'https://api-sandbox.tamara.co';
        $parts = preg_split('/\s+/', trim($booking->customer_name), 2);
        $firstName = trim((string) ($parts[0] ?? '')) ?: 'Customer';
        $lastName = trim((string) ($parts[1] ?? '')) ?: $firstName;

        $total = round((float) $booking->total, 2);
        $tax = round(min($total, max(0.0, (float) ($booking->vat ?? 0))), 2);
        $unitNet = round(max(0.0, $total - $tax), 2);

        $phone = $this->normalizeSaudiPhone($booking->customer_phone);
        $email = filter_var($booking->customer_email, FILTER_VALIDATE_EMAIL)
            ? $booking->customer_email
            : 'info@lua.sa';
        $city = trim((string) ($booking->city ?: 'Riyadh')) ?: 'Riyadh';
        $line1 = trim((string) ($booking->pickup_location ?: $city)) ?: 'Riyadh, Saudi Arabia';

        $address = [
            'first_name' => $firstName,
            'last_name' => $lastName,
            'line1' => $line1,
            'city' => $city,
            'country_code' => 'SA',
            'phone_number' => $phone,
        ];

        $payload = [
            'order_reference_id' => $booking->reference,
            'order_number' => $booking->reference,
            'total_amount' => [
                'amount' => $total,
                'currency' => 'SAR',
            ],
            'shipping_amount' => [
                'amount' => 0.0,
                'currency' => 'SAR',
            ],
            'tax_amount' => [
                'amount' => $tax,
                'currency' => 'SAR',
            ],
            'discount' => [
                'name' => $booking->coupon_code ?: 'None',
                'amount' => [
                    'amount' => 0.0,
                    'currency' => 'SAR',
                ],
            ],
            'description' => "LUA Car Rental {$booking->reference}",
            'country_code' => 'SA',
            'payment_type' => 'PAY_BY_INSTALMENTS',
            'instalments' => 4,
            'locale' => 'ar_SA',
            'items' => [[
                'reference_id' => $booking->vehicle_slug,
                'type' => 'Physical',
                'name' => $booking->vehicle_name,
                'sku' => $booking->vehicle_slug,
                'quantity' => 1,
                'unit_price' => [
                    'amount' => $unitNet,
                    'currency' => 'SAR',
                ],
                'discount_amount' => [
                    'amount' => 0.0,
                    'currency' => 'SAR',
                ],
                'tax_amount' => [
                    'amount' => $tax,
                    'currency' => 'SAR',
                ],
                'total_amount' => [
                    'amount' => $total,
                    'currency' => 'SAR',
                ],
            ]],
            'consumer' => [
                'first_name' => $firstName,
                'last_name' => $lastName,
                'phone_number' => $phone,
                'email' => $email,
            ],
            'billing_address' => $address,
            'shipping_address' => $address,
            'merchant_url' => [
                'success' => $callbackUrl,
                'failure' => "{$callbackUrl}&status=failed",
                'cancel' => "{$callbackUrl}&status=cancelled",
                'notification' => $webhookUrl,
            ],
        ];

        try {
            $resp = Http::timeout(25)
                ->withToken($secretKey)
                ->post("{$base}/checkout", $payload);
        } catch (ConnectionException $e) {
            Log::warning('Payment gateway timeout', [
                'booking_reference' => $booking->reference,
                'gateway' => 'tamara',
            ]);
            $this->fail('استغرقت بوابة الدفع وقتاً طويلاً للاستجابة — يرجى المحاولة مرة أخرى.', 504);
        }

        $json = $resp->json() ?? [];
        if (! $resp->successful() || empty($json['checkout_url'])) {
            Log::warning('Tamara checkout failed', [
                'booking_reference' => $booking->reference,
                'status' => $resp->status(),
                'body' => $json,
            ]);
            $detail = trim((string) ($json['message'] ?? $resp->status()));
            if (! empty($json['errors']) && is_array($json['errors'])) {
                $firstErr = $json['errors'][0]['error_code']
                    ?? $json['errors'][0]['message']
                    ?? json_encode($json['errors'][0], JSON_UNESCAPED_UNICODE);
                if (is_string($firstErr) && $firstErr !== '') {
                    $detail .= " ({$firstErr})";
                }
            }
            $this->fail('تعذر إنشاء طلب التقسيط عبر تمارا (Tamara): ' . $detail, 502);
        }

        $txId = (string) ($json['order_id'] ?? '');
        if ($txId !== '') {
            $booking->update(['payment_transaction_id' => $txId]);
        }

        return [
            'mode' => 'gateway',
            'checkoutUrl' => (string) $json['checkout_url'],
            'gateway' => 'tamara',
            'transactionId' => $txId ?: null,
        ];
    }

    private function initiateTap(
        Booking $booking,
        string $secretKey,
        string $callbackUrl,
        string $webhookUrl
    ): array {
        try {
            $resp = Http::timeout(25)
                ->withToken($secretKey)
                ->post('https://api.tap.company/v2/charges', [
                    'amount' => (float) $booking->total,
                    'currency' => 'SAR',
                    'customer_initiated' => true,
                    'threeDSecure' => true,
                    'description' => "LUA Booking {$booking->reference}",
                    'reference' => [
                        'order' => $booking->reference,
                    ],
                    'customer' => [
                        'first_name' => $booking->customer_name,
                        'email' => $booking->customer_email ?: 'customer@luacar.sa',
                        'phone' => [
                            'country_code' => '966',
                            'number' => Coupon::normalizePhone($booking->customer_phone) ?: '500000000',
                        ],
                    ],
                    'source' => ['id' => 'src_all'],
                    'redirect' => ['url' => $callbackUrl],
                    'post' => ['url' => $webhookUrl],
                ]);
        } catch (ConnectionException $e) {
            Log::warning('Payment gateway timeout', [
                'booking_reference' => $booking->reference,
                'gateway' => 'tap',
            ]);
            $this->fail('استغرقت بوابة الدفع وقتاً طويلاً للاستجابة — يرجى المحاولة مرة أخرى.', 504);
        }

        $json = $resp->json() ?? [];
        $txUrl = $json['transaction']['url'] ?? null;
        if (! $resp->successful() || empty($txUrl)) {
            $this->fail('تعذر بدء عملية الدفع عبر بوابة تاب (Tap).', 502);
        }

        $txId = (string) ($json['id'] ?? '');
        if ($txId !== '') {
            $booking->update(['payment_transaction_id' => $txId]);
        }

        return [
            'mode' => 'gateway',
            'checkoutUrl' => (string) $txUrl,
            'gateway' => 'tap',
            'transactionId' => $txId ?: null,
        ];
    }

    private function verifyMoyasar(Booking $booking, string $secretKey, string $txId): array
    {
        $resp = Http::timeout(25)
            ->withBasicAuth($secretKey, '')
            ->get("https://api.moyasar.com/v1/payments/{$txId}");

        if (! $resp->successful()) {
            $resp = Http::timeout(25)
                ->withBasicAuth($secretKey, '')
                ->get("https://api.moyasar.com/v1/invoices/{$txId}");
        }

        $json = $resp->json() ?? [];
        $status = strtolower((string) ($json['status'] ?? ''));
        $currency = strtoupper((string) ($json['currency'] ?? 'SAR'));
        $amountHalala = (int) ($json['amount'] ?? 0);
        $expectedHalala = (int) $booking->total * 100;
        $metaRef = trim((string) ($json['metadata']['booking_reference'] ?? ''));

        if ($metaRef !== '' && $metaRef !== $booking->reference) {
            Log::warning('Moyasar payment reference mismatch', [
                'booking_reference' => $booking->reference,
                'meta_reference' => $metaRef,
                'tx_id' => $txId,
            ]);

            return [
                'verified' => false,
                'transactionId' => $txId,
                'message' => 'مرجع الحجز في عملية ميسر لا يطابق الحجز المطلوب.',
                'meta' => [
                    'gateway' => 'moyasar',
                    'status' => $status,
                ],
            ];
        }

        if (
            $resp->successful()
            && in_array($status, ['paid', 'captured'], true)
            && $currency === 'SAR'
            && ($expectedHalala === 0 || $amountHalala >= $expectedHalala)
        ) {
            return [
                'verified' => true,
                'transactionId' => (string) ($json['id'] ?? $txId),
                'meta' => [
                    'gateway' => 'moyasar',
                    'status' => $status,
                    'currency' => $currency,
                    'amount' => $amountHalala,
                ],
            ];
        }

        return [
            'verified' => false,
            'transactionId' => $txId,
            'message' => 'لم تكتمل عملية الدفع في ميسر بعد (الحالة: ' . ($status ?: 'غير مدفوع') . ').',
            'meta' => $json,
        ];
    }

    private function verifyTabby(Booking $booking, string $secretKey, string $txId): array
    {
        $resp = Http::timeout(25)
            ->withToken($secretKey)
            ->get("https://api.tabby.ai/api/v2/payments/{$txId}");

        $json = $resp->json() ?? [];
        $status = strtoupper((string) ($json['status'] ?? ''));
        $currency = strtoupper((string) ($json['currency'] ?? ''));
        $amount = round((float) ($json['amount'] ?? 0), 2);
        $expectedAmount = round((float) $booking->total, 2);
        $tax = round(min($expectedAmount, max(0.0, (float) ($booking->vat ?? 0))), 2);
        $discount = round(max(0.0, (float) ($booking->discount_amount ?? 0)), 2);
        $captureRef = "CAP-{$booking->reference}";

        if (! $resp->successful()) {
            return [
                'verified' => false,
                'transactionId' => $txId,
                'message' => 'تعذر التحقق من دفعة تابي (Tabby) حالياً.',
                'meta' => $json,
            ];
        }

        if ($currency !== 'SAR' || ($expectedAmount > 0 && abs($amount - $expectedAmount) > 0.05)) {
            Log::warning('Tabby payment amount/currency mismatch', [
                'booking_reference' => $booking->reference,
                'tx_id' => $txId,
                'currency' => $currency,
                'amount' => $amount,
                'expected' => $expectedAmount,
            ]);

            return [
                'verified' => false,
                'transactionId' => $txId,
                'message' => 'بيانات المبلغ أو العملة في تابي لا تطابق قيمة الحجز.',
                'meta' => [
                    'gateway' => 'tabby',
                    'status' => $status,
                    'amount' => $amount,
                    'currency' => $currency,
                ],
            ];
        }

        if ($status === 'CLOSED') {
            return [
                'verified' => true,
                'transactionId' => (string) ($json['id'] ?? $txId),
                'meta' => [
                    'gateway' => 'tabby',
                    'status' => $status,
                    'amount' => $amount,
                    'currency' => $currency,
                    'capture_reference' => $captureRef,
                ],
            ];
        }

        if ($status === 'AUTHORIZED') {
            $captured = false;
            try {
                $captureResp = Http::timeout(25)
                    ->withToken($secretKey)
                    ->post("https://api.tabby.ai/api/v2/payments/{$txId}/captures", [
                        'amount' => number_format($expectedAmount, 2, '.', ''),
                        'tax_amount' => number_format($tax, 2, '.', ''),
                        'shipping_amount' => '0.00',
                        'discount_amount' => number_format($discount, 2, '.', ''),
                        'reference_id' => $captureRef,
                        'created_at' => now()->toIso8601String(),
                    ]);
                if ($captureResp->successful()) {
                    $captureJson = $captureResp->json() ?? [];
                    $capStatus = strtoupper((string) ($captureJson['status'] ?? ''));
                    if ($capStatus !== '') {
                        $status = $capStatus;
                    }
                    $captured = true;
                }
            } catch (\Throwable $e) {
                Log::warning('Tabby capture request exception; re-fetching payment state', [
                    'booking_reference' => $booking->reference,
                    'tx_id' => $txId,
                ]);
            }

            if (! $captured) {
                $recheck = Http::timeout(25)
                    ->withToken($secretKey)
                    ->get("https://api.tabby.ai/api/v2/payments/{$txId}");
                if ($recheck->successful()) {
                    $reJson = $recheck->json() ?? [];
                    $reStatus = strtoupper((string) ($reJson['status'] ?? ''));
                    $captures = is_array($reJson['captures'] ?? null) ? $reJson['captures'] : [];
                    $hasCapRef = collect($captures)->contains(
                        fn ($cap) => is_array($cap) && ($cap['reference_id'] ?? null) === $captureRef
                    );
                    if ($reStatus === 'CLOSED' || $hasCapRef) {
                        $status = $reStatus ?: $status;
                        $captured = true;
                    }
                }
            }

            if (! $captured) {
                return [
                    'verified' => false,
                    'transactionId' => (string) ($json['id'] ?? $txId),
                    'message' => 'تم تفويض دفعة تابي ولكن تعذر تحصيلها (Capture) — يرجى المحاولة مجدداً.',
                    'meta' => [
                        'gateway' => 'tabby',
                        'status' => $status,
                        'amount' => $amount,
                        'currency' => $currency,
                        'capture_reference' => $captureRef,
                    ],
                ];
            }

            return [
                'verified' => true,
                'transactionId' => (string) ($json['id'] ?? $txId),
                'meta' => [
                    'gateway' => 'tabby',
                    'status' => $status,
                    'amount' => $amount,
                    'currency' => $currency,
                    'capture_reference' => $captureRef,
                ],
            ];
        }

        return [
            'verified' => false,
            'transactionId' => $txId,
            'message' => 'لم يتم اعتماد دفعة تابي (Tabby) بعد.',
            'meta' => [
                'gateway' => 'tabby',
                'status' => $status,
                'amount' => $amount,
                'currency' => $currency,
            ],
        ];
    }

    private function verifyTamara(Booking $booking, string $secretKey, string $mode, string $txId): array
    {
        $base = $mode === 'live' ? 'https://api.tamara.co' : 'https://api-sandbox.tamara.co';
        $resp = Http::timeout(25)
            ->withToken($secretKey)
            ->get("{$base}/orders/{$txId}");

        $json = $resp->json() ?? [];
        $status = strtolower((string) ($json['status'] ?? ''));

        if ($resp->successful() && $status === 'approved') {
            $authResp = Http::timeout(25)
                ->withToken($secretKey)
                ->post("{$base}/orders/{$txId}/authorise");
            if ($authResp->successful()) {
                $status = 'authorised';
            }
        }

        if ($resp->successful() && in_array($status, ['approved', 'authorised', 'fully_captured'], true)) {
            return [
                'verified' => true,
                'transactionId' => (string) ($json['order_id'] ?? $txId),
                'meta' => [
                    'gateway' => 'tamara',
                    'status' => $status,
                ],
            ];
        }

        return [
            'verified' => false,
            'transactionId' => $txId,
            'message' => 'لم يتم اعتماد طلب التقسيط عبر تمارا (Tamara) بعد.',
            'meta' => $json,
        ];
    }

    private function verifyTap(string $secretKey, string $txId): array
    {
        $resp = Http::timeout(25)
            ->withToken($secretKey)
            ->get("https://api.tap.company/v2/charges/{$txId}");

        $json = $resp->json() ?? [];
        $status = strtoupper((string) ($json['status'] ?? ''));

        if ($resp->successful() && $status === 'CAPTURED') {
            return [
                'verified' => true,
                'transactionId' => (string) ($json['id'] ?? $txId),
                'meta' => [
                    'gateway' => 'tap',
                    'status' => $status,
                ],
            ];
        }

        return [
            'verified' => false,
            'transactionId' => $txId,
            'message' => 'لم تكتمل عملية الدفع في بوابة تاب (Tap) بعد.',
            'meta' => $json,
        ];
    }

    private function normalizeSaudiPhone(?string $phone): string
    {
        $raw = trim((string) $phone);
        if ($raw === '') {
            return '966500000000';
        }
        $hasPlus = str_starts_with($raw, '+');
        $digits = preg_replace('/\D+/', '', $raw) ?: '';
        if ($digits === '') {
            return '966500000000';
        }
        if (! $hasPlus) {
            if (str_starts_with($digits, '00')) {
                return substr($digits, 2);
            }
            if (strlen($digits) === 10 && str_starts_with($digits, '05')) {
                return '966' . substr($digits, 1);
            }
            if (strlen($digits) === 9 && str_starts_with($digits, '5')) {
                return '966' . $digits;
            }
        }
        return $digits;
    }

    private function fail(string $message, int $status = 422): never
    {
        throw new HttpResponseException(
            response()->json(['message' => $message], $status)
        );
    }
}
