<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Coupon;
use App\Models\SiteSetting;
use App\Models\WhatsappDispatch;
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
        string $frontendOrigin
    ): array {
        if (! in_array($gatewayId, self::SUPPORTED_GATEWAYS, true)) {
            $this->fail('بوابة الدفع المختارة غير مدعومة.', 422);
        }

        $gw = $this->getGatewayConfig($gatewayId);
        if ($gw && array_key_exists('enabled', $gw) && ! (bool) $gw['enabled']) {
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
            return $this->initiateTabby($booking, $publicKey ?: $secretKey, $merchantCode, $callbackUrl);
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
            return [
                'verified' => true,
                'alreadyPaid' => true,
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
            $notifResults = $this->markBookingPaidAndConfirmed(
                $booking,
                $gatewayId,
                $verification['transactionId'] ?: $txId,
                $verification['meta']
            );

            return [
                'verified' => true,
                'alreadyPaid' => false,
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
        $firstPaidTransition = false;
        $wasConfirmed = false;
        $dispatchToSend = null;

        DB::transaction(function () use (
            $booking,
            $gatewayId,
            $transactionId,
            $meta,
            $isDemoSandbox,
            &$firstPaidTransition,
            &$wasConfirmed,
            &$dispatchToSend
        ) {
            /** @var Booking $locked */
            $locked = Booking::where('id', $booking->id)->lockForUpdate()->firstOrFail();

            $firstPaidTransition = $locked->payment_status !== 'paid';
            $wasConfirmed = $locked->status === 'confirmed';

            $locked->update([
                'payment_status' => 'paid',
                'payment_gateway' => $gatewayId,
                'payment_method' => $gatewayId,
                'payment_transaction_id' => $transactionId,
                'paid_at' => $locked->paid_at ?? now(),
                'payment_meta' => $meta,
                'status' => $locked->status === 'completed' ? 'completed' : 'confirmed',
                'confirmed_at' => $locked->confirmed_at ?? now(),
                'abandoned_at' => null,
                'handover_status' => $locked->handover_status ?: 'pending',
            ]);

            if ($firstPaidTransition && ! $isDemoSandbox) {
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
            }
        });

        $fresh = $booking->fresh();
        if (! $firstPaidTransition && $wasConfirmed) {
            return null;
        }

        // Keep email & WhatsApp Respond.io paths completely independent AFTER commit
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
        } elseif ($isDemoSandbox) {
            $waResult = [
                'status' => 'skipped_demo',
                'provider' => 'respond_io',
                'detail' => 'تم تخطي إرسال قالب واتساب الرسمي لوضع التجربة (Demo Sandbox).',
            ];
        }

        return [
            'whatsapp' => $waResult,
            'email' => $emailResult,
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
        $resp = Http::timeout(15)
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
        string $token,
        string $merchantCode,
        string $callbackUrl
    ): array {
        $resp = Http::timeout(15)
            ->withToken($token)
            ->post('https://api.tabby.ai/api/v2/checkout', [
                'payment' => [
                    'amount' => number_format((float) $booking->total, 2, '.', ''),
                    'currency' => 'SAR',
                    'description' => "LUA Booking {$booking->reference}",
                    'buyer' => [
                        'phone' => $this->normalizeSaudiPhone($booking->customer_phone),
                        'email' => $booking->customer_email ?: 'customer@luacar.sa',
                        'name' => $booking->customer_name,
                    ],
                    'order' => [
                        'reference_id' => $booking->reference,
                        'items' => [[
                            'title' => $booking->vehicle_name,
                            'quantity' => 1,
                            'unit_price' => number_format((float) $booking->total, 2, '.', ''),
                            'category' => 'Car Rental',
                        ]],
                    ],
                    'meta' => [
                        'booking_reference' => $booking->reference,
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

        $json = $resp->json() ?? [];
        $webUrl = $json['configuration']['available_products']['installments'][0]['web_url'] ?? null;
        if (! $resp->successful() || empty($webUrl)) {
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

        $resp = Http::timeout(15)
            ->withToken($secretKey)
            ->post("{$base}/checkout", $payload);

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
        $resp = Http::timeout(15)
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
        $resp = Http::timeout(15)
            ->withBasicAuth($secretKey, '')
            ->get("https://api.moyasar.com/v1/payments/{$txId}");

        if (! $resp->successful()) {
            $resp = Http::timeout(15)
                ->withBasicAuth($secretKey, '')
                ->get("https://api.moyasar.com/v1/invoices/{$txId}");
        }

        $json = $resp->json() ?? [];
        $status = strtolower((string) ($json['status'] ?? ''));
        $amountHalala = (int) ($json['amount'] ?? 0);
        $expectedHalala = (int) $booking->total * 100;

        if ($resp->successful() && $status === 'paid' && ($expectedHalala === 0 || $amountHalala >= $expectedHalala)) {
            return [
                'verified' => true,
                'transactionId' => (string) ($json['id'] ?? $txId),
                'meta' => [
                    'gateway' => 'moyasar',
                    'status' => $status,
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
        $resp = Http::timeout(15)
            ->withToken($secretKey)
            ->get("https://api.tabby.ai/api/v2/payments/{$txId}");

        $json = $resp->json() ?? [];
        $status = strtoupper((string) ($json['status'] ?? ''));

        if ($resp->successful() && in_array($status, ['AUTHORIZED', 'CLOSED'], true)) {
            if ($status === 'AUTHORIZED') {
                Http::timeout(15)
                    ->withToken($secretKey)
                    ->post("https://api.tabby.ai/api/v2/payments/{$txId}/captures", [
                        'amount' => number_format((float) $booking->total, 2, '.', ''),
                    ]);
            }

            return [
                'verified' => true,
                'transactionId' => (string) ($json['id'] ?? $txId),
                'meta' => [
                    'gateway' => 'tabby',
                    'status' => $status,
                ],
            ];
        }

        return [
            'verified' => false,
            'transactionId' => $txId,
            'message' => 'لم يتم اعتماد دفعة تابي (Tabby) بعد.',
            'meta' => $json,
        ];
    }

    private function verifyTamara(Booking $booking, string $secretKey, string $mode, string $txId): array
    {
        $base = $mode === 'live' ? 'https://api.tamara.co' : 'https://api-sandbox.tamara.co';
        $resp = Http::timeout(15)
            ->withToken($secretKey)
            ->get("{$base}/orders/{$txId}");

        $json = $resp->json() ?? [];
        $status = strtolower((string) ($json['status'] ?? ''));

        if ($resp->successful() && $status === 'approved') {
            $authResp = Http::timeout(15)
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
        $resp = Http::timeout(15)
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
