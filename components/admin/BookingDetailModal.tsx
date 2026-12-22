"use client";

import { useEffect, useState } from "react";
import {
  FileText,
  Printer,
  Send,
  ShieldCheck,
  TicketPercent,
  X,
} from "lucide-react";
import { useSiteData } from "@/components/SiteDataProvider";
import { WhatsAppIcon } from "@/components/BrandIcons";
import {
  BOOKING_STATUS_INFO,
  computeInvoiceBreakdown,
  formatInvoiceIssueDate,
  getPaymentMethodLabel,
  getPaymentStatusInfo,
  printBookingInvoice,
} from "@/lib/bookingInvoice";
import { getIdTypeLabel } from "@/lib/identity";
import { buildWhatsAppUrl, formatCurrency } from "@/lib/utils";
import type { BookingRecord } from "@/types";

interface BookingDetailModalProps {
  booking: BookingRecord;
  initialTab?: "summary" | "invoice";
  busy?: boolean;
  onClose: () => void;
  onSaveNotes: (booking: BookingRecord, adminNotes: string) => Promise<void> | void;
  onResendNotifications?: (booking: BookingRecord) => Promise<void> | void;
  onGrantCoupon?: (customer: {
    name: string;
    phone: string;
    email?: string | null;
  }) => void;
}

export function BookingDetailModal({
  booking,
  initialTab = "summary",
  busy = false,
  onClose,
  onSaveNotes,
  onResendNotifications,
  onGrantCoupon,
}: BookingDetailModalProps) {
  const { site } = useSiteData();
  const [tab, setTab] = useState<"summary" | "invoice">(initialTab);
  const [adminNotes, setAdminNotes] = useState(booking.adminNotes ?? "");

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, booking.id]);

  useEffect(() => {
    setAdminNotes(booking.adminNotes ?? "");
  }, [booking.id, booking.adminNotes]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const statusMeta =
    BOOKING_STATUS_INFO[booking.status] ?? BOOKING_STATUS_INFO.pending;
  const payStatusMeta = getPaymentStatusInfo(booking.paymentStatus);
  const breakdown = computeInvoiceBreakdown(booking);
  const branchText =
    booking.assignedBranch ||
    [booking.city, booking.pickupLocation].filter(Boolean).join(" — ") ||
    "—";
  const issueDate = formatInvoiceIssueDate(booking.createdAt);
  const logoSrc =
    site.assets?.logoHorizontal || "/images/brand/logo-horizontal.webp";

  const waUrl = buildWhatsAppUrl(
    [
      `مرحبًا ${booking.customerName}، معك فريق لوا لتأجير السيارات بخصوص الحجز رقم ${booking.reference} (${booking.vehicleName}).`,
      booking.status === "abandoned"
        ? `لاحظنا عدم إتمام خطوة الدفع — يسعدنا مساعدتك في إتمام الحجز فوراً.`
        : "",
    ],
    booking.customerPhone
  );

  return (
    <div
      className="fixed inset-0 z-[300] bg-[#140818]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-white shadow-2xl overflow-hidden border border-[#321537]/10">
        {/* Top Modal Header */}
        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[#321537]/10 space-y-3 shrink-0 bg-white">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  dir="ltr"
                  className="px-2.5 py-0.5 rounded-lg bg-[#321537] text-[#f9cc10] text-xs font-mono font-extrabold"
                >
                  {booking.reference}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${statusMeta.badgeClass}`}
                >
                  {statusMeta.labelAr}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${payStatusMeta.cls}`}
                >
                  {payStatusMeta.labelAr}
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#321537]">
                {booking.customerName}
              </h3>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="w-9 h-9 rounded-full bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] grid place-items-center cursor-pointer shrink-0 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Segmented Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center p-1 rounded-xl bg-[#f6f3f7] border border-[#321537]/10">
              <button
                type="button"
                onClick={() => setTab("summary")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  tab === "summary"
                    ? "bg-white text-[#321537] shadow-xs"
                    : "text-[#6c5c71] hover:text-[#321537]"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>ملخص الحجز</span>
              </button>
              <button
                type="button"
                onClick={() => setTab("invoice")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  tab === "invoice"
                    ? "bg-white text-[#321537] shadow-xs"
                    : "text-[#6c5c71] hover:text-[#321537]"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>معاينة الفاتورة</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => printBookingInvoice(booking, site)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#321537] text-[#f9cc10] hover:bg-[#431c49] text-xs font-bold cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة / PDF</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {tab === "summary" ? (
            <>
              {/* Vehicle & Total Hero Card */}
              <div className="rounded-2xl bg-[#faf8fc] border border-[#321537]/10 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-extrabold text-[#321537]" dir="ltr">
                      {booking.vehicleName}
                    </h4>
                    <span className="px-2 py-0.5 rounded-md bg-white border border-[#321537]/10 text-[11px] font-bold text-[#321537]">
                      {booking.days} أيام
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-white border border-[#321537]/10 text-[11px] font-semibold text-[#6c5c71]">
                      {booking.withChauffeur ? "مع سائق محترف" : "قيادة ذاتية"}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#6c5c71]" dir="ltr">
                    {booking.pickupDate} → {booking.dropoffDate}
                  </p>
                </div>

                <div className="text-end">
                  <p className="text-xl font-extrabold text-[#823690]">
                    {formatCurrency(breakdown.total, "ar")}
                  </p>
                  <p className="text-[11px] text-[#6c5c71]">
                    شامل الضريبة ({breakdown.vatRate}% •{" "}
                    {formatCurrency(breakdown.vat, "ar")})
                  </p>
                  {breakdown.couponCode && (
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                      كوبون {breakdown.couponCode}: خصم{" "}
                      {formatCurrency(breakdown.discountAmount, "ar")}
                    </span>
                  )}
                </div>
              </div>

              {/* Clean Customer & Identity Info Grid */}
              <div className="rounded-2xl border border-[#321537]/10 bg-white p-4 space-y-3">
                <p className="text-xs font-extrabold text-[#823690]">
                  بيانات العميل والهوية
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl bg-[#faf8fc] px-3 py-2.5">
                    <span className="block text-[10px] text-[#6c5c71]">
                      الجوال
                    </span>
                    <strong className="text-[#321537] mt-0.5 block" dir="ltr">
                      {booking.customerPhone}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#faf8fc] px-3 py-2.5">
                    <span className="block text-[10px] text-[#6c5c71]">
                      البريد الإلكتروني
                    </span>
                    <strong
                      className="text-[#321537] mt-0.5 block truncate"
                      dir="ltr"
                      title={booking.customerEmail || "—"}
                    >
                      {booking.customerEmail || "—"}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#faf8fc] px-3 py-2.5">
                    <span className="block text-[10px] text-[#6c5c71]">
                      نوع الهوية
                    </span>
                    <strong className="text-[#321537] mt-0.5 block">
                      {getIdTypeLabel(booking.idType, false)}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#faf8fc] px-3 py-2.5">
                    <span className="block text-[10px] text-[#6c5c71]">
                      رقم الهوية
                    </span>
                    <strong className="text-[#823690] mt-0.5 block" dir="ltr">
                      {booking.idNumber || "—"}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#faf8fc] px-3 py-2.5">
                    <span className="block text-[10px] text-[#6c5c71]">
                      تاريخ الميلاد
                    </span>
                    <strong className="text-[#321537] mt-0.5 block" dir="ltr">
                      {booking.dateOfBirth || "—"}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#faf8fc] px-3 py-2.5">
                    <span className="block text-[10px] text-[#6c5c71]">
                      رخصة القيادة
                    </span>
                    <strong className="text-[#823690] mt-0.5 block" dir="ltr">
                      {booking.licenseNumber || "—"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Pickup, Payment & Addons */}
              <div className="rounded-2xl border border-[#321537]/10 bg-white p-4 space-y-3">
                <p className="text-xs font-extrabold text-[#823690]">
                  تفاصيل الاستلام والدفع
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl bg-[#faf8fc] px-3 py-2.5 sm:col-span-1">
                    <span className="block text-[10px] text-[#6c5c71]">
                      الفرع ونقطة الاستلام
                    </span>
                    <strong className="text-[#321537] mt-0.5 block">
                      {branchText}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#faf8fc] px-3 py-2.5">
                    <span className="block text-[10px] text-[#6c5c71]">
                      طريقة وحالة الدفع
                    </span>
                    <strong className="text-[#321537] mt-0.5 block">
                      {getPaymentMethodLabel(booking.paymentMethod)}
                    </strong>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${payStatusMeta.cls}`}
                    >
                      {payStatusMeta.labelAr}
                    </span>
                    {booking.paymentTransactionId && (
                      <span
                        dir="ltr"
                        className="block mt-1 text-[10px] font-mono text-[#6c5c71] truncate"
                        title={booking.paymentTransactionId}
                      >
                        TX: {booking.paymentTransactionId}
                      </span>
                    )}
                  </div>
                  <div className="rounded-xl bg-[#faf8fc] px-3 py-2.5">
                    <span className="block text-[10px] text-[#6c5c71]">
                      مبلغ الضمان المسترد
                    </span>
                    <strong className="text-[#321537] mt-0.5 block">
                      {formatCurrency(breakdown.deposit, "ar")}
                    </strong>
                  </div>
                </div>

                {Array.isArray(booking.addons) && booking.addons.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-bold text-[#6c5c71]">
                      الإضافات:
                    </span>
                    {booking.addons.map((addon, idx) => (
                      <span
                        key={`${addon.id}-${idx}`}
                        className="px-2.5 py-1 rounded-full bg-[#faf8fc] border border-[#321537]/10 text-[11px] font-bold text-[#321537]"
                      >
                        {addon.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Optional Customer Notes */}
              {booking.notes && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-[#321537] whitespace-pre-line">
                  <strong className="text-amber-900">ملاحظات العميل:</strong>{" "}
                  {booking.notes}
                </div>
              )}

              {/* Optional Notification Log */}
              {Array.isArray(booking.notificationLog) &&
                booking.notificationLog.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-[11px] space-y-1 text-emerald-950">
                    <p className="font-bold">
                      سجل إشعارات التأكيد التلقائية (واتساب +966 9200 19209 + الإيميل):
                    </p>
                    {booking.notificationLog.slice(-2).map((entry, idx) => (
                      <p key={idx}>
                        • واتساب {entry.whatsapp?.from || "+966 9200 19209"}:{" "}
                        {entry.whatsapp?.detail || entry.whatsapp?.status} |
                        الإيميل: {entry.email?.detail || entry.email?.status}
                      </p>
                    ))}
                  </div>
                )}

              {/* Admin / Driver Notes */}
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1.5">
                  ملاحظات الإدارة / السائق
                </label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="مثال: تم تعيين السائق محمد وإرسال رابط الدفع..."
                  className="w-full rounded-xl border border-[#321537]/15 p-3 text-xs focus:outline-hidden focus:border-[#823690]"
                />
              </div>
            </>
          ) : (
            /* Live Branded Invoice Paper Preview */
            <div className="lua-invoice-paper rounded-2xl border border-[#321537]/15 bg-white text-[#231327] overflow-hidden shadow-sm">
              {/* Branded Purple & Gold Header */}
              <div className="bg-gradient-to-l from-[#240d2a] via-[#321537] to-[#4a1d53] border-b-[3px] border-[#f9cc10] p-5 text-white flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <img
                    src={logoSrc}
                    alt={site.name}
                    className="h-10 w-auto object-contain"
                  />
                  <p className="text-[11px] text-[#eadcf0]">
                    {site.tagline || "شريكك في كل وجهة."}
                  </p>
                </div>

                <div className="text-end space-y-1">
                  <p className="text-base font-extrabold text-white">
                    فاتورة حجز رسمية
                  </p>
                  <p className="text-[10px] tracking-widest text-[#f9cc10] font-bold">
                    OFFICIAL BOOKING INVOICE
                  </p>
                  <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                    <span
                      dir="ltr"
                      className="px-2.5 py-0.5 rounded-full bg-[#f9cc10]/15 border border-[#f9cc10]/60 text-[#f9cc10] text-[11px] font-mono font-extrabold"
                    >
                      {booking.reference}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-[#321537] text-[10px] font-extrabold">
                      {statusMeta.labelAr}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#eadcf0]" dir="ltr">
                    Issue Date: {issueDate}
                  </p>
                </div>
              </div>

              {/* Invoice Body */}
              <div className="p-4 sm:p-5 space-y-4 text-xs">
                {/* Company vs Customer */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#faf8fc] border border-[#ede4f1] p-3.5 space-y-2">
                    <p className="font-extrabold text-[#823690] border-b border-[#ede4f1] pb-1.5">
                      بيانات المنشأة
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="col-span-2">
                        <span className="text-[#6c5c71] block text-[10px]">
                          الاسم التجاري
                        </span>
                        <strong className="text-[#231327]">
                          {site.name} — {site.englishName}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6c5c71] block text-[10px]">
                          الرقم الموحد / واتساب
                        </span>
                        <strong className="text-[#231327]" dir="ltr">
                          {site.contact.phoneDisplay}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6c5c71] block text-[10px]">
                          البريد الإلكتروني
                        </span>
                        <strong className="text-[#231327] break-all" dir="ltr">
                          {site.contact.email}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6c5c71] block text-[10px]">
                          السجل التجاري
                        </span>
                        <strong className="text-[#231327] tabular-nums" dir="ltr">
                          7032115847
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6c5c71] block text-[10px]">
                          الرقم الضريبي
                        </span>
                        <strong className="text-[#231327] tabular-nums" dir="ltr">
                          311486913800003
                        </strong>
                      </div>
                      <div className="col-span-2">
                        <span className="text-[#6c5c71] block text-[10px]">
                          المقر الرئيسي
                        </span>
                        <strong className="text-[#231327]">
                          {site.contact.hq}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#faf8fc] border border-[#ede4f1] p-3.5 space-y-2">
                    <p className="font-extrabold text-[#823690] border-b border-[#ede4f1] pb-1.5">
                      بيانات العميل
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="col-span-2">
                        <span className="text-[#6c5c71] block text-[10px]">
                          الاسم الكامل
                        </span>
                        <strong className="text-[#231327]">
                          {booking.customerName}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6c5c71] block text-[10px]">
                          الجوال
                        </span>
                        <strong className="text-[#231327]" dir="ltr">
                          {booking.customerPhone}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6c5c71] block text-[10px]">
                          البريد الإلكتروني
                        </span>
                        <strong className="text-[#231327] break-all" dir="ltr">
                          {booking.customerEmail || "—"}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6c5c71] block text-[10px]">
                          الهوية
                        </span>
                        <strong className="text-[#231327]">
                          {getIdTypeLabel(booking.idType, false)}
                          {booking.idNumber ? ` (${booking.idNumber})` : ""}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6c5c71] block text-[10px]">
                          الميلاد / الرخصة
                        </span>
                        <strong className="text-[#231327]" dir="ltr">
                          {booking.dateOfBirth || "—"} •{" "}
                          {booking.licenseNumber || "—"}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Summary Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-xl bg-[#f6f1f9] border border-[#e6d8ec] p-3 text-[11px]">
                  <div>
                    <span className="text-[#6c5c71] block text-[10px]">
                      السيارة
                    </span>
                    <strong className="text-[#321537]" dir="ltr">
                      {booking.vehicleName}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#6c5c71] block text-[10px]">
                      فترة الإيجار
                    </span>
                    <strong className="text-[#321537]" dir="ltr">
                      {booking.pickupDate} → {booking.dropoffDate}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#6c5c71] block text-[10px]">
                      الفرع والاستلام
                    </span>
                    <strong className="text-[#321537]">{branchText}</strong>
                  </div>
                  <div>
                    <span className="text-[#6c5c71] block text-[10px]">
                      طريقة وحالة الدفع
                    </span>
                    <strong className="text-[#321537] block">
                      {getPaymentMethodLabel(booking.paymentMethod)}
                    </strong>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${payStatusMeta.cls}`}
                    >
                      {payStatusMeta.labelAr}
                    </span>
                    {booking.paymentTransactionId && (
                      <span
                        dir="ltr"
                        className="block mt-0.5 text-[9.5px] font-mono text-[#6c5c71] truncate"
                      >
                        {booking.paymentTransactionId}
                      </span>
                    )}
                  </div>
                </div>

                {/* Itemized Table */}
                <div className="overflow-x-auto rounded-xl border border-[#e8dfed]">
                  <table className="w-full text-[11px] border-collapse">
                    <thead>
                      <tr className="bg-[#321537] text-[#f9cc10]">
                        <th className="py-2.5 px-3 text-center w-8">#</th>
                        <th className="py-2.5 px-3 text-right">البيان</th>
                        <th className="py-2.5 px-3 text-right">المدة</th>
                        <th className="py-2.5 px-3 text-right">السعر</th>
                        <th className="py-2.5 px-3 text-right">الإجمالي</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#efe7f3]">
                      {breakdown.lines.map((line, i) => (
                        <tr
                          key={i}
                          className={i % 2 === 1 ? "bg-[#fcfafd]" : "bg-white"}
                        >
                          <td className="py-2.5 px-3 text-center text-[#6c5c71] font-bold">
                            {i + 1}
                          </td>
                          <td className="py-2.5 px-3">
                            <p className="font-bold text-[#231327]">
                              {line.title}
                            </p>
                            <p className="text-[10px] text-[#6c5c71]">
                              {line.detail}
                            </p>
                          </td>
                          <td className="py-2.5 px-3 font-bold text-[#321537] whitespace-nowrap">
                            {line.qtyLabel}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-[#321537] whitespace-nowrap">
                            {formatCurrency(line.unitPrice, "ar")}
                          </td>
                          <td className="py-2.5 px-3 font-extrabold text-[#823690] whitespace-nowrap">
                            {formatCurrency(line.total, "ar")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Bottom Seal & Totals */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <div className="space-y-2.5">
                    <div className="rounded-xl bg-[#faf8fc] border border-[#ede4f1] p-3 text-[10.5px] text-[#5c4d61] space-y-1">
                      <p className="font-bold text-[#321537]">
                        شروط التسليم والفوترة
                      </p>
                      <p>
                        • يشترط إبراز أصل الهوية ورخصة القيادة السارية عند
                        الاستلام.
                      </p>
                      <p>• فاتورة صادرة إلكترونياً ولا تتطلب ختماً ورقياً.</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <svg
                        width="44"
                        height="44"
                        viewBox="0 0 64 64"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          cx="32"
                          cy="32"
                          r="29"
                          stroke="#321537"
                          strokeWidth="2.5"
                          strokeDasharray="4 3"
                        />
                        <circle cx="32" cy="32" r="23" fill="#321537" />
                        <path
                          d="M23 32.5L29 38.5L42 25.5"
                          stroke="#f9cc10"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="text-[10.5px] text-[#6c5c71]">
                        <strong className="block text-[#321537]">
                          معتمدة إلكترونياً • {site.englishName}
                        </strong>
                        <span dir="ltr">{booking.reference}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#e6d8ec] overflow-hidden bg-[#faf8fc] text-[11px]">
                    <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#efe7f3]">
                      <span>المجموع الفرعي</span>
                      <strong>
                        {formatCurrency(breakdown.subtotal, "ar")}
                      </strong>
                    </div>
                    {breakdown.discountAmount > 0 && (
                      <>
                        <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#efe7f3] text-emerald-700 font-bold">
                          <span>
                            خصم كوبون
                            {breakdown.couponCode
                              ? ` (${breakdown.couponCode})`
                              : ""}
                          </span>
                          <span>
                            -{formatCurrency(breakdown.discountAmount, "ar")}
                          </span>
                        </div>
                        <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#efe7f3]">
                          <span>الصافي قبل الضريبة</span>
                          <strong>
                            {formatCurrency(breakdown.taxableSubtotal, "ar")}
                          </strong>
                        </div>
                      </>
                    )}
                    <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#efe7f3]">
                      <span>ضريبة القيمة المضافة ({breakdown.vatRate}%)</span>
                      <strong>{formatCurrency(breakdown.vat, "ar")}</strong>
                    </div>
                    <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#321537] text-white font-extrabold text-xs">
                      <span>الإجمالي المستحق شامل الضريبة</span>
                      <strong className="text-[#f9cc10] text-sm">
                        {formatCurrency(breakdown.total, "ar")}
                      </strong>
                    </div>
                    {breakdown.deposit > 0 && (
                      <div className="flex items-center justify-between px-3.5 py-2 bg-[#f6f1f9] text-[#5c4d61] text-[10.5px]">
                        <span>مبلغ التأمين المسترد (الضمان)</span>
                        <strong className="text-[#321537]">
                          {formatCurrency(breakdown.deposit, "ar")}
                        </strong>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Invoice Paper Footer */}
              <div className="bg-[#faf8fc] border-t border-[#e8dfed] px-4 py-2.5 text-center text-[10px] text-[#6c5c71]">
                {site.name} — {site.englishName} • الرقم الموحد{" "}
                <span dir="ltr">{site.contact.phoneDisplay}</span> •{" "}
                <span dir="ltr">{site.contact.email}</span> •{" "}
                <span dir="ltr">lua.sa</span>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Modal Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-[#321537]/10 bg-white flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#128c4a]/10 text-[#128c4a] hover:bg-[#128c4a] hover:text-white text-xs font-bold transition-colors"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <span>مراسلة واتساب</span>
            </a>
            {onGrantCoupon && (
              <button
                type="button"
                onClick={() => {
                  onGrantCoupon({
                    name: booking.customerName,
                    phone: booking.customerPhone,
                    email: booking.customerEmail,
                  });
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f9cc10]/25 text-[#321537] hover:bg-[#f9cc10]/45 text-xs font-bold cursor-pointer transition-colors"
              >
                <TicketPercent className="w-3.5 h-3.5" />
                <span>منح كوبون</span>
              </button>
            )}
            {booking.status === "confirmed" && onResendNotifications && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void onResendNotifications(booking)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold cursor-pointer disabled:opacity-60 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إعادة إرسال واتساب والإيميل</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#321537]/15 text-xs font-semibold text-[#321537] hover:bg-[#faf8fc] cursor-pointer"
            >
              إغلاق
            </button>
            {tab === "summary" ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void onSaveNotes(booking, adminNotes)}
                className="px-5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] hover:bg-[#431c49] text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                حفظ الملاحظات
              </button>
            ) : (
              <button
                type="button"
                onClick={() => printBookingInvoice(booking, site)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] hover:bg-[#431c49] text-xs font-bold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة / حفظ PDF</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
