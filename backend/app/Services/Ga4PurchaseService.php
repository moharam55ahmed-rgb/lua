<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Ga4PurchaseDispatch;
use App\Models\SiteSetting;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class Ga4PurchaseService
{
    /**
     * Send GA4 Measurement Protocol `purchase` event strictly once per booking reference
     * after verified server-side payment transition to `paid`.
     * Never logs or exposes GA4_API_SECRET.
     */
    public function sendPaidBookingPurchase(Booking $booking, Ga4PurchaseDispatch $dispatch): array
    {
        $measurementId = trim((string) config('services.ga4.measurement_id', ''));
        if ($measurementId === '') {
            $seo = SiteSetting::where('key', 'seo')->value('value');
            if (is_array($seo)) {
                $measurementId = trim((string) ($seo['global']['ga4Id'] ?? ''));
            }
        }

        $apiSecret = trim((string) config('services.ga4.api_secret', ''));

        if ($measurementId === '' || $apiSecret === '') {
            $detail = 'GA4 Measurement ID or API Secret not configured on server.';
            $dispatch->update([
                'measurement_id' => $measurementId,
                'status' => 'skipped',
                'error_message' => $detail,
            ]);

            return [
                'status' => 'skipped',
                'serverSent' => false,
                'detail' => $detail,
            ];
        }

        $meta = is_array($booking->payment_meta) ? $booking->payment_meta : [];
        $clientId = trim((string) ($meta['ga_client_id'] ?? ''));
        if ($clientId === '') {
            $clientId = "lua.booking.{$booking->id}";
        }
        $sessionIdRaw = trim((string) ($meta['ga_session_id'] ?? ''));

        $value = round((float) $booking->total, 2);
        $tax = round((float) ($booking->vat ?? 0), 2);

        $eventParams = [
            'transaction_id' => (string) $booking->reference,
            'value' => $value,
            'currency' => 'SAR',
            'tax' => $tax,
            'payment_type' => (string) ($booking->payment_gateway ?: $booking->payment_method ?: 'online'),
            'engagement_time_msec' => 100,
            'items' => [[
                'item_id' => (string) ($booking->vehicle_slug ?: 'vehicle'),
                'item_name' => (string) ($booking->vehicle_name ?: 'Car Rental'),
                'item_category' => 'Car Rental',
                'item_variant' => $booking->with_chauffeur ? 'with_chauffeur' : 'self_drive',
                'price' => $value,
                'quantity' => 1,
            ]],
        ];

        if (! empty($booking->coupon_code)) {
            $eventParams['coupon'] = (string) $booking->coupon_code;
        }
        if ($sessionIdRaw !== '' && ctype_digit($sessionIdRaw)) {
            $eventParams['session_id'] = (int) $sessionIdRaw;
        }

        $payload = [
            'client_id' => $clientId,
            'events' => [[
                'name' => 'purchase',
                'params' => $eventParams,
            ]],
        ];

        $endpoint = 'https://www.google-analytics.com/mp/collect'
            . '?measurement_id=' . urlencode($measurementId)
            . '&api_secret=' . urlencode($apiSecret);

        try {
            $resp = Http::timeout(10)
                ->acceptJson()
                ->asJson()
                ->post($endpoint, $payload);

            $httpStatus = $resp->status();
            if ($resp->successful()) {
                $dispatch->update([
                    'measurement_id' => $measurementId,
                    'client_id' => $clientId,
                    'status' => 'sent',
                    'http_status' => $httpStatus,
                    'payload_summary' => [
                        'transaction_id' => $eventParams['transaction_id'],
                        'value' => $value,
                        'currency' => 'SAR',
                        'tax' => $tax,
                        'has_session_id' => isset($eventParams['session_id']),
                    ],
                    'error_message' => null,
                    'sent_at' => now(),
                ]);

                return [
                    'status' => 'sent',
                    'serverSent' => true,
                    'transactionId' => (string) $booking->reference,
                    'httpStatus' => $httpStatus,
                ];
            }

            $err = $this->redactSecret("HTTP {$httpStatus}", $apiSecret);
            Log::warning('GA4 Measurement Protocol returned non-2xx', [
                'booking_id' => $booking->id,
                'reference' => $booking->reference,
                'status' => $httpStatus,
            ]);
            $dispatch->update([
                'measurement_id' => $measurementId,
                'client_id' => $clientId,
                'status' => 'failed',
                'http_status' => $httpStatus,
                'error_message' => $err,
            ]);

            return [
                'status' => 'failed',
                'serverSent' => false,
                'httpStatus' => $httpStatus,
            ];
        } catch (\Throwable $e) {
            $err = $this->redactSecret($e->getMessage(), $apiSecret);
            Log::warning('GA4 Measurement Protocol exception', [
                'booking_id' => $booking->id,
                'reference' => $booking->reference,
                'error' => $err,
            ]);
            $dispatch->update([
                'measurement_id' => $measurementId,
                'client_id' => $clientId,
                'status' => 'failed',
                'error_message' => $err,
            ]);

            return [
                'status' => 'failed',
                'serverSent' => false,
                'detail' => $err,
            ];
        }
    }

    private function redactSecret(string $text, string $secret): string
    {
        return $secret !== '' ? str_replace($secret, '[REDACTED]', $text) : $text;
    }
}
