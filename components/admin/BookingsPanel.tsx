"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  Download,
  Eye,
  FileSpreadsheet,
  Printer,
  Repeat,
  Search,
  TicketPercent,
  Trash2,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { buildWhatsAppUrl, formatCurrency, todayISO } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { BookingDetailModal } from "@/components/admin/BookingDetailModal";
import type { BookingRecord } from "@/types";

interface BookingsPanelProps {
  bookings: BookingRecord[];
  onUpdated: (booking: BookingRecord) => void;
  onDeleted: (id: number) => void;
  onGrantCoupon?: (customer: {
    name: string;
    phone: string;
    email?: string | null;
  }) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const STATUS_TABS: Array<{ id: BookingRecord["status"] | "all"; label: string }> = [
  { id: "all", label: "الكل" },
  { id: "abandoned", label: "غير مكتمل (توقف عند الدفع)" },
  { id: "pending", label: "قيد المراجعة" },
  { id: "confirmed", label: "مؤكد" },
  { id: "completed", label: "مكتمل" },
  { id: "cancelled", label: "ملغي" },
];

const STATUS_STYLE: Record<BookingRecord["status"], string> = {
  abandoned: "bg-orange-50 text-orange-800 border-orange-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-sky-50 text-sky-700 border-sky-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

function normalizePhone(phone?: string | null): string {
  let digits = (phone || "").replace(/\D+/g, "");
  if (!digits) return "";
  if (digits.startsWith("00966") && digits.length >= 14) {
    digits = digits.slice(5);
  } else if (digits.startsWith("966") && digits.length >= 12) {
    digits = digits.slice(3);
  } else if (digits.startsWith("05") && digits.length === 10) {
    digits = digits.slice(1);
  }
  return digits;
}

function isoOffsetDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function BookingsPanel({
  bookings,
  onUpdated,
  onDeleted,
  onGrantCoupon,
  onNotify,
}: BookingsPanelProps) {
  const [statusFilter, setStatusFilter] = useState<
    BookingRecord["status"] | "all"
  >("all");
  const [query, setQuery] = useState("");
  const [dateBy, setDateBy] = useState<"pickup_date" | "created_at">("pickup_date");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [exporting, setExporting] = useState<"xls" | "csv" | null>(null);

  const [selected, setSelected] = useState<BookingRecord | null>(null);
  const [modalTab, setModalTab] = useState<"summary" | "invoice">("summary");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const repeatMap = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of bookings) {
      const key =
        normalizePhone(b.customerPhone) ||
        (b.customerEmail || "").trim().toLowerCase() ||
        b.customerName;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [bookings]);

  const getCustomerCount = (b: BookingRecord) => {
    const key =
      normalizePhone(b.customerPhone) ||
      (b.customerEmail || "").trim().toLowerCase() ||
      b.customerName;
    return repeatMap.get(key) ?? 1;
  };

  const applyPreset = (preset: "all" | "today" | "week" | "thisMonth" | "lastMonth") => {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    if (preset === "all") {
      setFromDate("");
      setToDate("");
    } else if (preset === "today") {
      setFromDate(today);
      setToDate(today);
    } else if (preset === "week") {
      setFromDate(isoOffsetDays(-7));
      setToDate(today);
    } else if (preset === "thisMonth") {
      const start = new Date(now.getFullYear(), now.getMonth(), 1)
        .toISOString()
        .slice(0, 10);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        .toISOString()
        .slice(0, 10);
      setFromDate(start);
      setToDate(end);
    } else if (preset === "lastMonth") {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
        .toISOString()
        .slice(0, 10);
      const end = new Date(now.getFullYear(), now.getMonth(), 0)
        .toISOString()
        .slice(0, 10);
      setFromDate(start);
      setToDate(end);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;

      const targetDate =
        dateBy === "created_at"
          ? (b.createdAt ?? "").slice(0, 10)
          : (b.pickupDate ?? "").slice(0, 10);

      if (fromDate && (!targetDate || targetDate < fromDate)) return false;
      if (toDate && (!targetDate || targetDate > toDate)) return false;

      if (q) {
        const hay =
          `${b.reference} ${b.customerName} ${b.customerPhone} ${b.vehicleName} ${b.city} ${b.couponCode ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, query, dateBy, fromDate, toDate]);

  const filteredTotal = useMemo(
    () =>
      filtered
        .filter((b) => b.status !== "cancelled")
        .reduce((sum, b) => sum + b.total, 0),
    [filtered]
  );

  const handleExport = async (format: "xls" | "csv") => {
    setExporting(format);
    try {
      const { blob, filename } = await adminApi.exportBookings({
        from: fromDate || undefined,
        to: toDate || undefined,
        date_by: dateBy,
        status: statusFilter,
        format,
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      onNotify(
        format === "xls"
          ? `تم تصدير شيت الإكسيل (${filtered.length} حجز) بنجاح.`
          : `تم تصدير ملف CSV بنجاح.`
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر تصدير ملف الحجوزات.",
        true
      );
    } finally {
      setExporting(null);
    }
  };

  const handleStatusChange = async (
    bk: BookingRecord,
    nextStatus: BookingRecord["status"],
    notes?: string
  ) => {
    setBusyId(bk.id);
    try {
      const updated = await adminApi.updateBooking(bk.id, {
        status: nextStatus,
        admin_notes: notes ?? bk.adminNotes ?? undefined,
      });
      onUpdated(updated);
      if (selected?.id === bk.id) setSelected(updated);
      onNotify(
        nextStatus === "confirmed" && bk.status !== "confirmed"
          ? `تم تأكيد الحجز ${bk.reference} وإرسال إشعار واتساب والبريد للعميل.`
          : `تم تحديث حالة الحجز ${bk.reference}.`
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر تحديث الحجز.",
        true
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleResendNotifications = async (bk: BookingRecord) => {
    setBusyId(bk.id);
    try {
      const res = await adminApi.resendBookingNotifications(bk.id);
      onUpdated(res.item);
      if (selected?.id === bk.id) setSelected(res.item);
      onNotify(
        `تم إرسال تأكيد واتساب والإيميل للعميل ${bk.customerName} (${res.notificationResults?.whatsapp?.status || "ok"}).`
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر إرسال الإشعار.",
        true
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (bk: BookingRecord) => {
    setBusyId(bk.id);
    try {
      await adminApi.deleteBooking(bk.id);
      onDeleted(bk.id);
      setConfirmDeleteId(null);
      if (selected?.id === bk.id) setSelected(null);
      onNotify("تم حذف الحجز.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر حذف الحجز.", true);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Status Tabs + Search */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((t) => {
            const count =
              t.id === "all"
                ? bookings.length
                : bookings.filter((b) => b.status === t.id).length;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setStatusFilter(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  statusFilter === t.id
                    ? "bg-[#321537] text-[#f9cc10]"
                    : t.id === "abandoned" && count > 0
                    ? "bg-orange-50 text-orange-800 border border-orange-200 hover:bg-orange-100"
                    : "bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee]"
                }`}
              >
                <span>{t.label}</span>
                {count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      statusFilter === t.id
                        ? "bg-[#f9cc10] text-[#321537]"
                        : "bg-white/80 text-[#321537]"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[240px] flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#6c5c71] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث بالرقم المرجعي أو اسم العميل أو السيارة..."
            className="w-full rounded-xl border border-[#321537]/15 bg-[#faf8fc] ps-10 pe-3.5 py-2 text-sm"
          />
        </div>
      </div>

      {/* Date Range Filter & Excel Export Bar */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#321537]">
              <Calendar className="w-4 h-4 text-[#823690]" />
              <span>تصفية وتصدير الإكسيل حسب التاريخ:</span>
            </span>

            {[
              { id: "all", label: "كل الأوقات" },
              { id: "today", label: "اليوم" },
              { id: "week", label: "آخر 7 أيام" },
              { id: "thisMonth", label: "هذا الشهر" },
              { id: "lastMonth", label: "الشهر الماضي" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  applyPreset(
                    p.id as "all" | "today" | "week" | "thisMonth" | "lastMonth"
                  )
                }
                className="px-2.5 py-1.5 rounded-lg bg-[#f6f3f7] hover:bg-[#ebe4ee] text-[#321537] text-[11px] font-bold cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => void handleExport("xls")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs disabled:opacity-60 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>
                {exporting === "xls"
                  ? "جاري تجهيز الشيت..."
                  : "تصدير شيت إكسيل (.xls)"}
              </span>
            </button>
            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => void handleExport("csv")}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f6f3f7] hover:bg-[#ebe4ee] text-[#321537] text-xs font-bold disabled:opacity-60 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-[#321537]/8 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
              نوع التاريخ
            </label>
            <select
              value={dateBy}
              onChange={(e) =>
                setDateBy(e.target.value as "pickup_date" | "created_at")
              }
              className="rounded-xl border border-[#321537]/15 bg-[#faf8fc] px-3 py-1.5 font-semibold"
            >
              <option value="pickup_date">تاريخ الاستلام</option>
              <option value="created_at">تاريخ إنشاء الطلب</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
              من تاريخ
            </label>
            <input
              type="date"
              dir="ltr"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="rounded-xl border border-[#321537]/15 bg-[#faf8fc] px-3 py-1.5"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
              إلى تاريخ
            </label>
            <input
              type="date"
              dir="ltr"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="rounded-xl border border-[#321537]/15 bg-[#faf8fc] px-3 py-1.5"
            />
          </div>

          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => applyPreset("all")}
              className="px-3 py-1.5 rounded-xl bg-red-50 text-red-700 font-bold cursor-pointer"
            >
              مسح التواريخ
            </button>
          )}

          <div className="ms-auto flex items-center gap-3 text-[11px] text-[#6c5c71]">
            <span>
              النتائج المطابقة:{" "}
              <strong className="text-[#321537]">{filtered.length}</strong> حجز
            </span>
            <span>
              الإجمالي النشط:{" "}
              <strong className="text-[#823690]">
                {formatCurrency(filteredTotal, "ar")}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-sm border-collapse">
            <thead>
              <tr className="bg-[#faf8fc] border-b border-[#321537]/10 text-[#321537] text-xs font-bold">
                <th className="text-start py-3.5 px-4">المرجع</th>
                <th className="text-start py-3.5 px-4">العميل</th>
                <th className="text-start py-3.5 px-4">السيارة</th>
                <th className="text-start py-3.5 px-4">المدينة والتواريخ</th>
                <th className="text-start py-3.5 px-4">الإجمالي</th>
                <th className="text-start py-3.5 px-4">الحالة</th>
                <th className="text-start py-3.5 px-4">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#321537]/8">
              {filtered.map((bk) => {
                const repeatCount = getCustomerCount(bk);
                const isRepeat = repeatCount >= 2;
                const isOverdueReturn =
                  bk.status === "confirmed" &&
                  bk.handoverStatus !== "returned" &&
                  Boolean(bk.dropoffDate) &&
                  bk.dropoffDate < todayISO();
                const waUrl = buildWhatsAppUrl(
                  bk.status === "abandoned"
                    ? [
                        `مرحبًا ${bk.customerName}، معك فريق لوا لتأجير السيارات.`,
                        `لاحظنا أنك بدأت حجز سيارة ${bk.vehicleName} (${bk.pickupDate} ← ${bk.dropoffDate}) وتوقفت عند خطوة الدفع — يسعدنا مساعدتك لإتمامه الآن!`,
                      ]
                    : [
                        `مرحبًا ${bk.customerName}، معك فريق لوا لتأجير السيارات.`,
                        `يسعدنا تأكيد حجزكم رقم ${bk.reference} لسيارة ${bk.vehicleName} في ${bk.city} من ${bk.pickupDate} إلى ${bk.dropoffDate}.`,
                      ],
                  bk.customerPhone
                );
                return (
                  <tr key={bk.id} className="hover:bg-[#faf8fc]/70">
                    <td className="py-3.5 px-4 font-bold text-[#321537]" dir="ltr">
                      {bk.reference}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-bold text-[#231327]">{bk.customerName}</p>
                        {isRepeat && (
                          <span
                            title="عميل مكرر للحجوزات"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#321537] text-[#f9cc10] text-[10px] font-bold"
                          >
                            <Repeat className="w-2.5 h-2.5" />
                            <span>متكرر ×{repeatCount}</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6c5c71]" dir="ltr">
                        {bk.customerPhone}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#321537]">{bk.vehicleName}</p>
                      <p className="text-xs text-[#6c5c71]">
                        {bk.withChauffeur ? "مع سائق" : "قيادة ذاتية"} •{" "}
                        {bk.paymentMethod.toUpperCase()}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6c5c71]">
                      <p className="font-semibold text-[#231327]">{bk.city}</p>
                      <p dir="ltr">
                        {bk.pickupDate} → {bk.dropoffDate} ({bk.days}d)
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-extrabold text-[#823690]">
                        {formatCurrency(bk.total, "ar")}
                      </p>
                      {bk.paymentStatus === "paid" && (
                        <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                          مدفوع ✅
                        </span>
                      )}
                      {isOverdueReturn && (
                        <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                          انتهى الموعد — بانتظار الإرجاع
                        </span>
                      )}
                      {bk.couponCode && (
                        <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                          <TicketPercent className="w-2.5 h-2.5" />
                          <span dir="ltr">{bk.couponCode}</span>
                          {bk.discountAmount ? ` (-${bk.discountAmount})` : ""}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        disabled={busyId === bk.id}
                        value={bk.status}
                        onChange={(e) =>
                          void handleStatusChange(
                            bk,
                            e.target.value as BookingRecord["status"]
                          )
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[bk.status]}`}
                      >
                        <option value="abandoned">غير مكتمل (توقف عند الدفع)</option>
                        <option value="pending">قيد المراجعة</option>
                        <option value="confirmed">مؤكد</option>
                        <option value="completed">مكتمل</option>
                        <option value="cancelled">ملغي</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(bk);
                            setModalTab("summary");
                          }}
                          title="تفاصيل الحجز"
                          className="p-2 rounded-lg bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(bk);
                            setModalTab("invoice");
                          }}
                          title="معاينة / طباعة الفاتورة"
                          className="p-2 rounded-lg bg-[#823690]/10 text-[#823690] hover:bg-[#823690] hover:text-white transition-colors cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        {onGrantCoupon && (
                          <button
                            type="button"
                            onClick={() =>
                              onGrantCoupon({
                                name: bk.customerName,
                                phone: bk.customerPhone,
                                email: bk.customerEmail,
                              })
                            }
                            title="منح كوبون خصم لهذا العميل"
                            className="p-2 rounded-lg bg-[#f9cc10]/25 text-[#321537] hover:bg-[#f9cc10]/50 cursor-pointer"
                          >
                            <TicketPercent className="w-4 h-4" />
                          </button>
                        )}
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="مراسلة واتساب"
                          className="p-2 rounded-lg bg-[#128c4a]/10 text-[#128c4a] hover:bg-[#128c4a] hover:text-white transition-colors"
                        >
                          <WhatsAppIcon className="w-4 h-4" />
                        </a>
                        {confirmDeleteId === bk.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={busyId === bk.id}
                              onClick={() => void handleDelete(bk)}
                              className="px-2 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                            >
                              تأكيد
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === bk.id}
                            onClick={() => setConfirmDeleteId(bk.id)}
                            title="حذف الحجز"
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#6c5c71]">
                    لا توجد حجوزات مطابقة.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Redesigned Booking Details & Branded Invoice Modal */}
      {selected && (
        <BookingDetailModal
          booking={selected}
          initialTab={modalTab}
          busy={busyId === selected.id}
          onClose={() => setSelected(null)}
          onSaveNotes={(bk, nextNotes) =>
            handleStatusChange(bk, bk.status, nextNotes)
          }
          onResendNotifications={handleResendNotifications}
          onGrantCoupon={onGrantCoupon}
        />
      )}
    </div>
  );
}
