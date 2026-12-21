<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Coupon;
use App\Models\Inquiry;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class BookingNotificationService
{
    public function sendOrderConfirmed(Booking $booking): array
    {
        $cfg = SiteSetting::where('key', 'notifications')->value('value') ?? [];

        $fromNumber = trim((string) ($cfg['whatsappFromNumber'] ?? '966920019209')) ?: '966920019209';
        $waEnabled = array_key_exists('whatsappEnabled', $cfg) ? (bool) $cfg['whatsappEnabled'] : true;
        $waProvider = (string) ($cfg['whatsappProvider'] ?? 'log');
        $waApiUrl = trim((string) ($cfg['whatsappApiUrl'] ?? ''));
        $waPhoneId = trim((string) ($cfg['whatsappPhoneNumberId'] ?? ''));
        $waToken = trim((string) ($cfg['whatsappToken'] ?? ''));
        $waTemplate = (string) ($cfg['whatsappTemplateAr'] ?? '');

        $emailEnabled = array_key_exists('emailEnabled', $cfg) ? (bool) $cfg['emailEnabled'] : true;
        $fromEmail = trim((string) ($cfg['emailFromAddress'] ?? 'info@lua.sa')) ?: 'info@lua.sa';
        $fromName = trim((string) ($cfg['emailFromName'] ?? 'لوا لتأجير السيارات | LUA')) ?: 'LUA Car Rental';
        $subjectTpl = (string) ($cfg['emailSubjectAr'] ?? 'تأكيد حجزك رقم {reference} — لوا لتأجير السيارات');

        $vars = [
            '{customer_name}' => $booking->customer_name,
            '{reference}' => $booking->reference,
            '{vehicle_name}' => $booking->vehicle_name,
            '{city}' => $booking->city,
            '{pickup_location}' => $booking->pickup_location ?: $booking->city,
            '{assigned_branch}' => $booking->assigned_branch ?: ($booking->pickup_location ?: $booking->city),
            '{pickup_date}' => $booking->pickup_date,
            '{dropoff_date}' => $booking->dropoff_date,
            '{total}' => number_format((int) $booking->total),
            '{from_number}' => $fromNumber,
        ];

        $messageText = strtr(
            $waTemplate ?: "مرحبًا {customer_name} 🌟\nتم تأكيد حجزكم رقم {reference} لسيارة {vehicle_name} من فرع {assigned_branch} بتاريخ {pickup_date}. الإجمالي: {total} ر.س.",
            $vars
        );

        $waResult = $this->dispatchWhatsApp(
            $waEnabled,
            $waProvider,
            $fromNumber,
            $waApiUrl,
            $waPhoneId,
            $waToken,
            $booking,
            $messageText
        );

        $emailSubject = strtr($subjectTpl, $vars);
        $emailResult = $this->dispatchEmail(
            $emailEnabled,
            $cfg,
            $fromEmail,
            $fromName,
            $booking,
            $emailSubject
        );

        $log = is_array($booking->notification_log) ? $booking->notification_log : [];
        $log[] = [
            'event' => 'booking_confirmed',
            'at' => now()->toIso8601String(),
            'whatsapp' => $waResult,
            'email' => $emailResult,
        ];
        $booking->notification_log = array_slice($log, -15);
        $booking->save();

        return [
            'whatsapp' => $waResult,
            'email' => $emailResult,
        ];
    }

    private function formatInternationalPhone(?string $phone): string
    {
        $norm = Coupon::normalizePhone($phone);
        if ($norm !== '' && strlen($norm) === 9 && str_starts_with($norm, '5')) {
            return '966' . $norm;
        }
        return preg_replace('/\D+/', '', (string) $phone) ?: '';
    }

    private function dispatchWhatsApp(
        bool $enabled,
        string $provider,
        string $fromNumber,
        string $apiUrl,
        string $phoneNumberId,
        string $token,
        Booking $booking,
        string $messageText
    ): array {
        if (! $enabled) {
            return [
                'status' => 'disabled',
                'from' => $fromNumber,
                'to' => $booking->customer_phone,
                'detail' => 'الإرسال التلقائي عبر واتساب معطّل من الإعدادات.',
            ];
        }

        $toIntl = $this->formatInternationalPhone($booking->customer_phone);
        if ($toIntl === '') {
            return [
                'status' => 'skipped',
                'from' => $fromNumber,
                'to' => $booking->customer_phone,
                'detail' => 'رقم جوال العميل غير صالح.',
            ];
        }

        try {
            if ($provider === 'meta_cloud' && $phoneNumberId !== '' && $token !== '') {
                $resp = Http::timeout(10)
                    ->withToken($token)
                    ->post("https://graph.facebook.com/v20.0/{$phoneNumberId}/messages", [
                        'messaging_product' => 'whatsapp',
                        'to' => $toIntl,
                        'type' => 'text',
                        'text' => ['body' => $messageText],
                    ]);

                return [
                    'status' => $resp->successful() ? 'sent' : 'failed',
                    'provider' => 'meta_cloud',
                    'from' => $fromNumber,
                    'to' => $toIntl,
                    'httpStatus' => $resp->status(),
                    'detail' => $resp->successful()
                        ? "تم إرسال رسالة واتساب تلقائياً من {$fromNumber}."
                        : 'تعذر الإرسال عبر Meta Cloud API.',
                ];
            }

            if ($provider === 'webhook' && $apiUrl !== '') {
                $req = Http::timeout(10);
                if ($token !== '') {
                    $req = $req->withToken($token);
                }
                $resp = $req->post($apiUrl, [
                    'from' => $fromNumber,
                    'to' => $toIntl,
                    'customer_name' => $booking->customer_name,
                    'reference' => $booking->reference,
                    'vehicle_name' => $booking->vehicle_name,
                    'message' => $messageText,
                ]);

                return [
                    'status' => $resp->successful() ? 'sent' : 'failed',
                    'provider' => 'webhook',
                    'from' => $fromNumber,
                    'to' => $toIntl,
                    'httpStatus' => $resp->status(),
                    'detail' => $resp->successful()
                        ? "تم إرسال إشعار واتساب عبر بوابة {$fromNumber}."
                        : 'فشل استدعاء رابط WhatsApp API.',
                ];
            }

            // Local simulation / log mode until client adds live 90200 API credentials
            Log::info('[LUA WhatsApp 90200 Dispatch]', [
                'from' => $fromNumber,
                'to' => $toIntl,
                'reference' => $booking->reference,
                'message' => $messageText,
            ]);

            return [
                'status' => 'logged_local',
                'provider' => 'log',
                'from' => $fromNumber,
                'to' => $toIntl,
                'detail' => "تم تجهيز وتسجيل رسالة واتساب من الرقم الموحد {$fromNumber} (وضع الاختبار المحلي — أضف مفاتيح API من الإعدادات للتشغيل الفعلي).",
            ];
        } catch (\Throwable $e) {
            Log::warning('WhatsApp dispatch exception: ' . $e->getMessage());

            return [
                'status' => 'failed',
                'from' => $fromNumber,
                'to' => $toIntl,
                'detail' => $e->getMessage(),
            ];
        }
    }

    private function dispatchEmail(
        bool $enabled,
        array $cfg,
        string $fromEmail,
        string $fromName,
        Booking $booking,
        string $subject
    ): array {
        if (! $enabled) {
            return [
                'status' => 'disabled',
                'to' => $booking->customer_email,
                'detail' => 'إرسال البريد الإلكتروني معطّل من الإعدادات.',
            ];
        }

        if (empty($booking->customer_email)) {
            return [
                'status' => 'skipped',
                'to' => null,
                'detail' => 'لا يوجد بريد إلكتروني مسجل للعميل.',
            ];
        }

        $smtpHost = trim((string) ($cfg['smtpHost'] ?? ''));
        if ($smtpHost === '') {
            $smtpHost = trim((string) config('mail.mailers.smtp.host', ''));
            if ($smtpHost === '127.0.0.1' || $smtpHost === 'localhost') {
                $smtpHost = '';
            }
        }
        $smtpPort = (int) ($cfg['smtpPort'] ?? 0) ?: (int) config('mail.mailers.smtp.port', 587);
        $envScheme = (string) config('mail.mailers.smtp.scheme', '');
        $smtpEnc = trim((string) ($cfg['smtpEncryption'] ?? ''));
        if ($smtpEnc === '') {
            $smtpEnc = $envScheme === 'smtps' ? 'ssl' : 'tls';
        }
        $smtpUser = trim((string) ($cfg['smtpUsername'] ?? '')) ?: trim((string) config('mail.mailers.smtp.username', ''));
        $smtpPass = (string) ($cfg['smtpPassword'] ?? '');
        if ($smtpPass === '') {
            $smtpPass = (string) config('mail.mailers.smtp.password', '');
        }

        $html = $this->buildEmailHtml($booking, $fromEmail);

        try {
            Config::set('mail.from.address', $fromEmail);
            Config::set('mail.from.name', $fromName);

            if ($smtpHost !== '') {
                $smtpScheme = $smtpEnc === 'ssl' ? 'smtps' : 'smtp';
                Config::set('mail.default', 'smtp');
                Config::set('mail.mailers.smtp.host', $smtpHost);
                Config::set('mail.mailers.smtp.port', $smtpPort);
                Config::set('mail.mailers.smtp.scheme', $smtpScheme);
                Config::set('mail.mailers.smtp.encryption', $smtpEnc === 'none' ? null : $smtpEnc);
                Config::set('mail.mailers.smtp.username', $smtpUser ?: null);
                Config::set('mail.mailers.smtp.password', $smtpPass ?: null);
                Mail::purge('smtp');

                Mail::html($html, function ($m) use ($booking, $subject, $fromEmail, $fromName) {
                    $m->from($fromEmail, $fromName)
                        ->to($booking->customer_email, $booking->customer_name)
                        ->subject($subject);
                });

                return [
                    'status' => 'sent',
                    'to' => $booking->customer_email,
                    'detail' => "تم إرسال بريد التأكيد إلى {$booking->customer_email}.",
                ];
            }

            Config::set('mail.default', 'log');
            Mail::html($html, function ($m) use ($booking, $subject, $fromEmail, $fromName) {
                $m->from($fromEmail, $fromName)
                    ->to($booking->customer_email, $booking->customer_name)
                    ->subject($subject);
            });

            return [
                'status' => 'logged_local',
                'to' => $booking->customer_email,
                'detail' => "تم تجهيز وتسجيل إيميل التأكيد لـ {$booking->customer_email} (أضف بيانات SMTP في الإعدادات للإرسال الفعلي).",
            ];
        } catch (\Throwable $e) {
            Log::warning('Email dispatch failed: ' . $e->getMessage());

            return [
                'status' => 'failed',
                'to' => $booking->customer_email,
                'detail' => $e->getMessage(),
            ];
        }
    }

    public function sendInquiryNotification(Inquiry $inquiry): array
    {
        $contact = SiteSetting::where('key', 'contact')->value('value') ?? [];
        $cfg = SiteSetting::where('key', 'notifications')->value('value') ?? [];

        $targetEmail = trim((string) ($contact['email'] ?? ($cfg['emailFromAddress'] ?? 'info@lua.sa'))) ?: 'info@lua.sa';
        $typeLabel = match ($inquiry->type) {
            'corporate' => 'طلب شركات',
            'support' => 'دعم فني',
            default => 'استفسار عام',
        };
        $subject = "رسالة جديدة ({$typeLabel}) من {$inquiry->name} — موقع لوا";
        $html = $this->buildInquiryEmailHtml($inquiry, $typeLabel);

        return $this->sendConfiguredHtmlEmail(
            $targetEmail,
            'فريق لوا لتأجير السيارات',
            $subject,
            $html,
            $inquiry->email ?: null
        );
    }

    public function sendPasswordResetCode(User $user, string $code): array
    {
        $subject = 'رمز استعادة كلمة المرور — لوا لتأجير السيارات';
        $html = $this->buildPasswordResetEmailHtml($user, $code);

        return $this->sendConfiguredHtmlEmail(
            $user->email,
            $user->name,
            $subject,
            $html
        );
    }

    private function sendConfiguredHtmlEmail(
        string $toEmail,
        ?string $toName,
        string $subject,
        string $html,
        ?string $replyTo = null
    ): array {
        $cfg = SiteSetting::where('key', 'notifications')->value('value') ?? [];
        $fromEmail = trim((string) ($cfg['emailFromAddress'] ?? 'info@lua.sa')) ?: 'info@lua.sa';
        $fromName = trim((string) ($cfg['emailFromName'] ?? 'لوا لتأجير السيارات | LUA')) ?: 'LUA Car Rental';
        $smtpHost = trim((string) ($cfg['smtpHost'] ?? ''));
        if ($smtpHost === '') {
            $smtpHost = trim((string) config('mail.mailers.smtp.host', ''));
            if ($smtpHost === '127.0.0.1' || $smtpHost === 'localhost') {
                $smtpHost = '';
            }
        }
        $smtpPort = (int) ($cfg['smtpPort'] ?? 0) ?: (int) config('mail.mailers.smtp.port', 587);
        $envScheme = (string) config('mail.mailers.smtp.scheme', '');
        $smtpEnc = trim((string) ($cfg['smtpEncryption'] ?? ''));
        if ($smtpEnc === '') {
            $smtpEnc = $envScheme === 'smtps' ? 'ssl' : 'tls';
        }
        $smtpUser = trim((string) ($cfg['smtpUsername'] ?? '')) ?: trim((string) config('mail.mailers.smtp.username', ''));
        $smtpPass = (string) ($cfg['smtpPassword'] ?? '');
        if ($smtpPass === '') {
            $smtpPass = (string) config('mail.mailers.smtp.password', '');
        }

        try {
            Config::set('mail.from.address', $fromEmail);
            Config::set('mail.from.name', $fromName);

            if ($smtpHost !== '') {
                $smtpScheme = $smtpEnc === 'ssl' ? 'smtps' : 'smtp';
                Config::set('mail.default', 'smtp');
                Config::set('mail.mailers.smtp.host', $smtpHost);
                Config::set('mail.mailers.smtp.port', $smtpPort);
                Config::set('mail.mailers.smtp.scheme', $smtpScheme);
                Config::set('mail.mailers.smtp.encryption', $smtpEnc === 'none' ? null : $smtpEnc);
                Config::set('mail.mailers.smtp.username', $smtpUser ?: null);
                Config::set('mail.mailers.smtp.password', $smtpPass ?: null);
                Mail::purge('smtp');
            } else {
                Config::set('mail.default', 'log');
            }

            Mail::html($html, function ($m) use ($toEmail, $toName, $subject, $fromEmail, $fromName, $replyTo) {
                $m->from($fromEmail, $fromName)
                    ->to($toEmail, $toName ?: '')
                    ->subject($subject);
                if (! empty($replyTo) && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
                    $m->replyTo($replyTo);
                }
            });

            if ($smtpHost !== '') {
                return [
                    'status' => 'sent',
                    'to' => $toEmail,
                    'detail' => "تم إرسال البريد إلى {$toEmail}.",
                ];
            }

            return [
                'status' => 'logged_local',
                'to' => $toEmail,
                'detail' => "تم تجهيز وتسجيل البريد لـ {$toEmail} (أضف بيانات SMTP في الإعدادات للإرسال الفعلي).",
            ];
        } catch (\Throwable $e) {
            Log::warning('Email dispatch failed: ' . $e->getMessage());

            return [
                'status' => 'failed',
                'to' => $toEmail,
                'detail' => $e->getMessage(),
            ];
        }
    }

    private function buildInquiryEmailHtml(Inquiry $inq, string $typeLabel): string
    {
        $esc = static fn ($v): string => htmlspecialchars((string) $v, ENT_QUOTES, 'UTF-8');
        $vehicleRow = $inq->vehicle_slug
            ? '<p style="margin:4px 0;"><strong>السيارة:</strong> ' . $esc($inq->vehicle_slug) . '</p>'
            : '';
        $subjectRow = $inq->subject
            ? '<p style="margin:4px 0;"><strong>الموضوع:</strong> ' . $esc($inq->subject) . '</p>'
            : '';
        $emailRow = $inq->email
            ? '<p style="margin:4px 0;"><strong>البريد الإلكتروني:</strong> ' . $esc($inq->email) . '</p>'
            : '';
        $msgHtml = nl2br($esc($inq->message));

        return <<<HTML
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="UTF-8"><title>رسالة جديدة من الموقع</title></head>
<body style="margin:0;padding:24px;background:#f8f6fa;font-family:Tahoma,Arial,sans-serif;color:#231327;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7deec;">
    <div style="background:#321537;color:#ffffff;padding:20px 24px;">
      <p style="margin:0;color:#f9cc10;font-weight:700;font-size:12px;">لوا لتأجير السيارات | LUA Car Rental</p>
      <h1 style="margin:6px 0 0;font-size:19px;">رسالة جديدة ({$esc($typeLabel)})</h1>
    </div>
    <div style="padding:24px;line-height:1.8;font-size:14px;">
      <div style="background:#faf8fc;border:1px solid #ece3f1;border-radius:12px;padding:14px 16px;margin-bottom:14px;">
        <p style="margin:4px 0;"><strong>الاسم:</strong> {$esc($inq->name)}</p>
        <p style="margin:4px 0;"><strong>الجوال:</strong> <span dir="ltr">{$esc($inq->phone)}</span></p>
        {$emailRow}
        {$subjectRow}
        {$vehicleRow}
      </div>
      <div style="background:#ffffff;border:1px solid #ece3f1;border-radius:12px;padding:14px 16px;">
        <p style="margin:0 0 6px;font-weight:700;color:#321537;">نص الرسالة:</p>
        <p style="margin:0;">{$msgHtml}</p>
      </div>
    </div>
  </div>
</body>
</html>
HTML;
    }

    private function buildPasswordResetEmailHtml(User $user, string $code): string
    {
        $esc = static fn ($v): string => htmlspecialchars((string) $v, ENT_QUOTES, 'UTF-8');

        return <<<HTML
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="UTF-8"><title>رمز استعادة كلمة المرور</title></head>
<body style="margin:0;padding:24px;background:#f8f6fa;font-family:Tahoma,Arial,sans-serif;color:#231327;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7deec;">
    <div style="background:#321537;color:#ffffff;padding:22px 24px;text-align:center;">
      <p style="margin:0;color:#f9cc10;font-weight:700;font-size:12px;">لوا لتأجير السيارات | LUA Car Rental</p>
      <h1 style="margin:6px 0 0;font-size:20px;">استعادة كلمة المرور</h1>
    </div>
    <div style="padding:26px 24px;line-height:1.8;font-size:14px;text-align:center;">
      <p style="margin:0 0 8px;">مرحبًا <strong>{$esc($user->name)}</strong>،</p>
      <p style="margin:0 0 18px;color:#5a4d60;">استخدم رمز التحقق التالي لإعادة تعيين كلمة مرور حسابك (صالح لمدة <strong>15 دقيقة</strong>):</p>
      <div style="display:inline-block;background:#faf8fc;border:2px dashed #823690;border-radius:14px;padding:14px 30px;margin-bottom:18px;">
        <span dir="ltr" style="font-family:Consolas,monospace;font-size:30px;font-weight:700;letter-spacing:8px;color:#321537;">{$esc($code)}</span>
      </div>
      <p style="margin:0;font-size:12px;color:#6c5c71;">إذا لم تطلب تغيير كلمة المرور، يمكنك تجاهل هذه الرسالة بأمان.</p>
    </div>
  </div>
</body>
</html>
HTML;
    }

    private function buildEmailHtml(Booking $b, string $replyEmail): string
    {
        $esc = static fn ($v): string => htmlspecialchars((string) $v, ENT_QUOTES, 'UTF-8');
        $branch = $b->assigned_branch ?: ($b->pickup_location ?: $b->city);
        $total = number_format((int) $b->total);

        return <<<HTML
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="UTF-8"><title>تأكيد الحجز {$esc($b->reference)}</title></head>
<body style="margin:0;padding:24px;background:#f8f6fa;font-family:Tahoma,Arial,sans-serif;color:#231327;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e7deec;">
    <div style="background:#321537;color:#ffffff;padding:24px;text-align:center;">
      <p style="margin:0;color:#f9cc10;font-weight:700;font-size:13px;">لوا لتأجير السيارات | LUA Car Rental</p>
      <h1 style="margin:8px 0 0;font-size:22px;">تم تأكيد حجزك بنجاح</h1>
      <p style="margin:6px 0 0;font-size:14px;opacity:0.85;">المرجع: {$esc($b->reference)}</p>
    </div>
    <div style="padding:24px;line-height:1.8;font-size:14px;">
      <p>مرحبًا <strong>{$esc($b->customer_name)}</strong>،</p>
      <p>يسعدنا إبلاغك بأنه تم تأكيد حجزك في لوا لتأجير السيارات بالتفاصيل التالية:</p>
      <div style="background:#faf8fc;border:1px solid #ece3f1;border-radius:12px;padding:16px;margin:16px 0;">
        <p style="margin:4px 0;"><strong>السيارة:</strong> {$esc($b->vehicle_name)}</p>
        <p style="margin:4px 0;"><strong>فرع الاستلام:</strong> {$esc($branch)}</p>
        <p style="margin:4px 0;"><strong>تاريخ الاستلام:</strong> {$esc($b->pickup_date)}</p>
        <p style="margin:4px 0;"><strong>تاريخ التسليم:</strong> {$esc($b->dropoff_date)}</p>
        <p style="margin:4px 0;"><strong>رقم الرخصة المسجل:</strong> {$esc($b->license_number ?: '—')}</p>
        <p style="margin:8px 0 0;color:#823690;font-size:16px;"><strong>الإجمالي: {$total} ر.س</strong></p>
      </div>
      <p style="font-size:12px;color:#6c5c71;">للاستفسار الفوري يمكنك التواصل معنا على الرقم الموحد للواتساب <strong dir="ltr">+966 9200 19209</strong> أو الرد على {$esc($replyEmail)}.</p>
    </div>
  </div>
</body>
</html>
HTML;
    }
}
