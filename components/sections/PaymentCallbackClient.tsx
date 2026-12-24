"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Printer,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { customerApi } from "@/lib/api";
import { printBookingInvoice } from "@/lib/bookingInvoice";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";
import { formatCurrency } from "@/lib/utils";
import type { BookingRecord } from "@/types";

const GATEWAY_NAMES: Record<string, { ar: string; en: string }> = {
  moyasar: { ar: "ميسر (Moyasar)", en: "Moyasar" },
  tabby: { ar: "تابي (Tabby) — تقسيط", en: "Tabby Installments" },
  tamara: { ar: "تمارا (Tamara) — تقسيط", en: "Tamara Installments" },
  tap: { ar: "تاب (Tap Payments)", en: "Tap Payments" },
};

type GaWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
};

export function PaymentCallbackClient() {
  const searchParams = useSearchParams();
  const { locale } = useLanguage();
  const { site } = useSiteData();
  const isEn = locale === "en";

  const reference = (searchParams.get("ref") || "").trim();
  const gateway = (searchParams.get("gateway") || "moyasar").trim().toLowerCase();
  const isDemo = searchParams.get("demo") === "1";
  const callbackStatus = (
    searchParams.get("status") ||
    searchParams.get("paymentStatus") ||
    ""
  )
    .trim()
    .toLowerCase();
  const txId =
    searchParams.get("id") ||
    searchParams.get("payment_id") ||
    searchParams.get("orderId") ||
    searchParams.get("tap_id") ||
    null;

  const [loading, setLoading] = useState(!isDemo);
  const [submittingDemo, setSubmittingDemo] = useState(false);
  const [verified, setVerified] = useState<boolean | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const firedPurchaseRef = useRef<Set<string>>(new Set());

  const trackPurchaseOnce = useCallback(
    (
      bookingRecord: BookingRecord | null | undefined,
      _alreadyPaid: boolean,
      ga4ServerSent: boolean
    ) => {
      if (typeof window === "undefined") return;
      if (isDemo || !bookingRecord) return;
      if (bookingRecord.paymentStatus !== "paid") return;
      if (ga4ServerSent) return;

      const ref = (bookingRecord.reference || "").trim();
      if (!ref) return;

      const storageKey = `lua_ga4_purchase_${ref}`;
      if (firedPurchaseRef.current.has(ref)) return;
      try {
        if (window.localStorage.getItem(storageKey) === "1") return;
      } catch {
        // ignore storage access issues
      }

      firedPurchaseRef.current.add(ref);
      try {
        window.localStorage.setItem(storageKey, "1");
      } catch {
        // ignore storage access issues
      }

      const value = Number(bookingRecord.total || 0);
      const tax = Number(bookingRecord.vat || 0);
      const payload: Record<string, unknown> = {
        transaction_id: ref,
        value,
        currency: "SAR",
        tax,
        payment_type:
          bookingRecord.paymentGateway ||
          bookingRecord.paymentMethod ||
          gateway,
        ...(bookingRecord.couponCode
          ? { coupon: bookingRecord.couponCode }
          : {}),
        items: [
          {
            item_id: bookingRecord.vehicleSlug || "vehicle",
            item_name: bookingRecord.vehicleName || "Car Rental",
            item_category: "Car Rental",
            item_variant: bookingRecord.withChauffeur
              ? "with_chauffeur"
              : "self_drive",
            price: value,
            quantity: 1,
          },
        ],
      };

      const w = window as GaWindow;
      if (typeof w.gtag === "function") {
        w.gtag("event", "purchase", payload);
      } else if (Array.isArray(w.dataLayer)) {
        w.dataLayer.push({ ecommerce: null });
        w.dataLayer.push({
          event: "purchase",
          ecommerce: payload,
        });
      }
    },
    [isDemo, gateway]
  );

  const gwName = GATEWAY_NAMES[gateway]
    ? isEn
      ? GATEWAY_NAMES[gateway].en
      : GATEWAY_NAMES[gateway].ar
    : gateway.toUpperCase();

  const runVerification = useCallback(
    async (demoResult?: "paid" | "failed") => {
      if (!reference) {
        setError(
          isEn
            ? "Missing booking reference in payment callback."
            : "رقم مرجع الحجز مفقود في رابط الدفع."
        );
        setLoading(false);
        return;
      }

      if (demoResult) {
        setSubmittingDemo(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const res = await customerApi.verifyPayment({
          reference,
          gateway,
          transaction_id: txId,
          demo_result: demoResult,
        });
        setVerified(res.verified);
        setBooking(res.booking);
        setMessage(res.message);
        if (res.verified && res.booking) {
          trackPurchaseOnce(
            res.booking,
            Boolean(res.alreadyPaid),
            Boolean(res.ga4ServerSent)
          );
        }
      } catch (err) {
        setVerified(false);
        setError(
          err instanceof Error
            ? err.message
            : isEn
            ? "Could not verify payment status with the gateway."
            : "تعذر التحقق من حالة الدفع لدى البوابة حالياً."
        );
      } finally {
        setLoading(false);
        setSubmittingDemo(false);
      }
    },
    [reference, gateway, txId, isEn, trackPurchaseOnce]
  );

  useEffect(() => {
    if (isDemo) return;
    if (callbackStatus === "cancelled" || callbackStatus === "failed") {
      setVerified(false);
      setLoading(false);
      if (gateway === "tabby") {
        setMessage(
          callbackStatus === "cancelled"
            ? isEn
              ? "You aborted the payment. Please retry or choose another payment method."
              : "لقد ألغيت الدفعة. فضلاً حاول مجددًا أو اختر طريقة دفع أخرى."
            : isEn
            ? "Sorry, Tabby is unable to approve this purchase. Please use an alternative payment method for your order."
            : "نأسف، تابي غير قادرة على الموافقة على هذه العملية. الرجاء استخدام طريقة دفع أخرى."
        );
      } else {
        setMessage(
          isEn
            ? "Payment was cancelled or declined. Your booking draft is saved and ready to resume."
            : "تم إلغاء عملية الدفع أو رفضها — تم حفظ بيانات حجزك كطلب غير مكتمل ويمكنك استكماله في أي وقت."
        );
      }
      void runVerification();
      return;
    }
    void runVerification();
  }, [isDemo, callbackStatus, gateway, runVerification, isEn]);

  const handleRetryPayment = async () => {
    if (!reference) return;
    setLoading(true);
    setError(null);
    try {
      const init = await customerApi.initiatePayment({
        reference,
        gateway,
        frontend_origin: window.location.origin,
      });
      window.location.href = init.checkoutUrl;
    } catch (err) {
      setLoading(false);
      setError(
        err instanceof Error
          ? err.message
          : isEn
          ? "Could not restart checkout."
          : "تعذر إعادة فتح صفحة الدفع."
      );
    }
  };

  return (
    <section className="lua-section">
      <div className="lua-container max-w-xl mx-auto">
        {/* Sandbox Simulator Screen */}
        {isDemo && verified === null && (
          <div className="rounded-3xl bg-white border border-[rgba(50,21,55,0.12)] shadow-xl overflow-hidden">
            <div className="bg-gradient-to-l from-[#240d2a] via-[#321537] to-[#4a1d53] text-white p-6 border-b-[3px] border-[#f9cc10] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f9cc10]/15 border border-[#f9cc10]/50 text-[#f9cc10] text-xs font-extrabold">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>{isEn ? "Sandbox Checkout" : "بيئة اختبار الدفع (Sandbox)"}</span>
                </span>
                <span dir="ltr" className="text-xs font-mono font-bold text-[#f9cc10]">
                  {reference}
                </span>
              </div>
              <h2 className="text-xl font-extrabold">
                {isEn ? `Test Payment via ${gwName}` : `بوابة الدفع التجريبية — ${gwName}`}
              </h2>
              <p className="text-xs text-[#eadcf0]">
                {isEn
                  ? "This is a test checkout session. Choose Confirm Payment to test instant reservation confirmation, or Cancel Payment to save your request as incomplete."
                  : "هذه جلسة دفع تجريبية لاختبار الحجز — اختر تأكيد الدفع لتأكيد حجزك فوراً وإصدار الفاتورة، أو الإلغاء لحفظ الطلب حتى تكمله لاحقاً."}
              </p>
            </div>

            <div className="p-6 space-y-4">
              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={submittingDemo}
                  onClick={() => void runVerification("paid")}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {submittingDemo ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>{isEn ? "Simulate Paid ✅" : "تأكيد نجاح الدفع ✅"}</span>
                </button>

                <button
                  type="button"
                  disabled={submittingDemo}
                  onClick={() => void runVerification("failed")}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-sm font-bold cursor-pointer disabled:opacity-60 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  <span>{isEn ? "Simulate Cancel / Fail ❌" : "محاكاة إلغاء / توقف ❌"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="rounded-3xl bg-white border border-[rgba(50,21,55,0.1)] p-10 text-center space-y-3 shadow-lg">
            <Loader2 className="w-10 h-10 mx-auto text-[#823690] animate-spin" />
            <h2 className="text-lg font-extrabold text-[#321537]">
              {isEn
                ? "Verifying Payment with Gateway..."
                : "جاري التحقق من عملية الدفع لدى البوابة..."}
            </h2>
            <p className="text-xs text-[#6c5c71]">
              {isEn
                ? "Please wait while we verify your payment and confirm your reservation."
                : "يرجى الانتظار لحظات ليتم مطابقة العملية وتأكيد الحجز تلقائياً وإرسال الإشعارات."}
            </p>
          </div>
        )}

        {/* Payment Verified -> Auto Confirmed */}
        {!loading && verified === true && (
          <div className="rounded-3xl bg-white border border-emerald-200 p-7 sm:p-9 text-center space-y-5 shadow-xl">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 grid place-items-center mx-auto">
              <ShieldCheck className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
                {isEn ? "Paid & Auto-Confirmed" : "تم الدفع وتأكيد الحجز تلقائياً ✅"}
              </span>
              <h2 className="text-2xl font-extrabold text-[#321537]">
                {isEn ? "Reservation Confirmed!" : "شكراً لك! تم تأكيد حجزك بنجاح"}
              </h2>
              <p className="text-sm text-[#6c5c71]">
                {message ||
                  (isEn
                    ? "Your payment has been verified and confirmation was dispatched via WhatsApp and email."
                    : "تم التحقق من الدفع بنجاح وتأكيد الحجز وإرسال رسالة التأكيد عبر واتساب والبريد الإلكتروني.")}
              </p>
            </div>

            {booking && (
              <div className="rounded-2xl bg-[#faf8fc] border border-[#321537]/10 p-4 text-xs grid grid-cols-2 gap-3 text-start">
                <div>
                  <span className="text-[#6c5c71] block text-[10px]">
                    {isEn ? "Booking Reference" : "رقم المرجع"}
                  </span>
                  <strong className="text-[#321537] font-mono" dir="ltr">
                    {booking.reference}
                  </strong>
                </div>
                <div>
                  <span className="text-[#6c5c71] block text-[10px]">
                    {isEn ? "Total Paid" : "المبلغ المدفوع"}
                  </span>
                  <strong className="text-[#823690]">
                    {formatCurrency(booking.total, locale)}
                  </strong>
                </div>
                <div>
                  <span className="text-[#6c5c71] block text-[10px]">
                    {isEn ? "Gateway" : "البوابة"}
                  </span>
                  <strong className="text-[#321537]">{gwName}</strong>
                </div>
                <div>
                  <span className="text-[#6c5c71] block text-[10px]">
                    {isEn ? "Transaction ID" : "رقم العملية"}
                  </span>
                  <strong className="text-[#321537] font-mono truncate block" dir="ltr">
                    {booking.paymentTransactionId || "—"}
                  </strong>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {booking && (
                <button
                  type="button"
                  onClick={() => printBookingInvoice(booking, site)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] text-xs font-bold cursor-pointer transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>{isEn ? "Print / PDF Invoice" : "طباعة / تحميل الفاتورة PDF"}</span>
                </button>
              )}
              <Link href="/account" className="lua-btn lua-btn--primary">
                <span>{isEn ? "Track My Booking" : "متابعة حجزي في حسابي"}</span>
              </Link>
            </div>
          </div>
        )}

        {/* Payment Failed / Cancelled -> Kept as Abandoned */}
        {!loading && verified === false && (
          <div className="rounded-3xl bg-white border border-amber-200 p-7 sm:p-9 text-center space-y-5 shadow-xl">
            <div className="w-16 h-16 rounded-full bg-amber-50 border border-amber-200 text-amber-700 grid place-items-center mx-auto">
              <ShieldAlert className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-800 text-xs font-bold">
                {callbackStatus === "cancelled"
                  ? isEn
                    ? "Payment Cancelled"
                    : "تم إلغاء عملية الدفع"
                  : callbackStatus === "failed" && gateway === "tabby"
                  ? isEn
                    ? "Payment Declined"
                    : "تعذّر اعتماد الدفع"
                  : isEn
                  ? "Payment Incomplete"
                  : "لم يكتمل الدفع — محفوظ كمسودة"}
              </span>
              <h2 className="text-xl font-extrabold text-[#321537]">
                {callbackStatus === "cancelled"
                  ? isEn
                    ? "Payment Cancelled"
                    : "تم إلغاء عملية الدفع"
                  : callbackStatus === "failed" && gateway === "tabby"
                  ? isEn
                    ? "Payment Declined"
                    : "تعذّر اعتماد الدفع"
                  : isEn
                  ? "Payment Not Completed"
                  : "لم تكتمل عملية الدفع"}
              </h2>
              <p className="text-sm text-[#6c5c71]">
                {callbackStatus === "cancelled" && gateway === "tabby"
                  ? isEn
                    ? "You aborted the payment. Please retry or choose another payment method."
                    : "لقد ألغيت الدفعة. فضلاً حاول مجددًا أو اختر طريقة دفع أخرى."
                  : callbackStatus === "failed" && gateway === "tabby"
                  ? isEn
                    ? "Sorry, Tabby is unable to approve this purchase. Please use an alternative payment method for your order."
                    : "نأسف، تابي غير قادرة على الموافقة على هذه العملية. الرجاء استخدام طريقة دفع أخرى."
                  : error ||
                    message ||
                    (isEn
                      ? "Your booking details are safely preserved under Incomplete Bookings so you can pay anytime."
                      : "تم حفظ كافة بيانات حجزك في حسابك تحت قسم (غير مكتملة) ويمكنك إعادة محاولة الدفع الآن.")}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {reference && (
                <button
                  type="button"
                  onClick={() => void handleRetryPayment()}
                  className="lua-btn lua-btn--primary"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{isEn ? "Retry Payment" : "إعادة محاولة الدفع"}</span>
                </button>
              )}
              <Link
                href="/booking"
                className="px-5 py-3 rounded-xl border border-[#823690]/25 bg-[#faf8fc] text-xs font-bold text-[#321537] hover:border-[#823690]"
              >
                {isEn ? "Choose Another Payment Method" : "تغيير طريقة الدفع"}
              </Link>
              <Link
                href="/account"
                className="px-5 py-3 rounded-xl border border-[#321537]/15 text-xs font-bold text-[#321537] hover:bg-[#faf8fc]"
              >
                {isEn ? "Go to My Account" : "الذهاب إلى حسابي"}
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
