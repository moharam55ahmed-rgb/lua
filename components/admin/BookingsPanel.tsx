"use client";

import { useMemo, useState } from "react";
import { Eye, Search, Trash2, X } from "lucide-react";
import { adminApi } from "@/lib/api";
import { buildWhatsAppUrl, formatCurrency } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/BrandIcons";
import type { BookingRecord } from "@/types";

interface BookingsPanelProps {
  bookings: BookingRecord[];
  onUpdated: (booking: BookingRecord) => void;
  onDeleted: (id: number) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const STATUS_TABS: Array<{ id: BookingRecord["status"] | "all"; label: string }> = [
  { id: "all", label: "الكل" },
  { id: "pending", label: "قيد المراجعة" },
  { id: "confirmed", label: "مؤكد" },
  { id: "completed", label: "مكتمل" },
  { id: "cancelled", label: "ملغي" },
];

const STATUS_STYLE: Record<BookingRecord["status"], string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-sky-50 text-sky-700 border-sky-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export function BookingsPanel({
  bookings,
  onUpdated,
  onDeleted,
  onNotify,
}: BookingsPanelProps) {
  const [statusFilter, setStatusFilter] = useState<
    BookingRecord["status"] | "all"
  >("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<BookingRecord | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (q) {
        const hay = `${b.reference} ${b.customerName} ${b.customerPhone} ${b.vehicleName} ${b.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, query]);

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
      onNotify(`تم تحديث حالة الحجز ${bk.reference}.`);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر تحديث الحجز.",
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
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStatusFilter(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === t.id
                  ? "bg-[#321537] text-[#f9cc10]"
                  : "bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee]"
              }`}
            >
              {t.label}
            </button>
          ))}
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

      <div className="rounded-2xl bg-white border border-[#321537]/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm border-collapse">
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
                const waUrl = buildWhatsAppUrl([
                  `مرحبًا ${bk.customerName}، معك فريق لوا لتأجير السيارات.`,
                  `يسعدنا تأكيد حجزكم رقم ${bk.reference} لسيارة ${bk.vehicleName} في ${bk.city} من ${bk.pickupDate} إلى ${bk.dropoffDate}.`,
                ]);
                return (
                  <tr key={bk.id} className="hover:bg-[#faf8fc]/70">
                    <td className="py-3.5 px-4 font-bold text-[#321537]" dir="ltr">
                      {bk.reference}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-[#231327]">{bk.customerName}</p>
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
                    <td className="py-3.5 px-4 font-extrabold text-[#823690]">
                      {formatCurrency(bk.total, "ar")}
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
                            setAdminNotes(bk.adminNotes ?? "");
                          }}
                          title="تفاصيل الفاتورة"
                          className="p-2 rounded-lg bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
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

      {/* Receipt & Notes Modal */}
      {selected && (
        <div className="fixed inset-0 z-[300] bg-[#140818]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#321537]/10 pb-3">
              <div>
                <p className="text-xs font-bold text-[#823690]" dir="ltr">
                  {selected.reference}
                </p>
                <h3 className="text-lg font-bold text-[#321537]">
                  تفاصيل الحجز — {selected.customerName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="w-9 h-9 rounded-full bg-[#f6f3f7] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs bg-[#faf8fc] p-4 rounded-2xl">
              <div>
                <dt className="text-[#6c5c71]">السيارة</dt>
                <dd className="font-bold text-[#321537]">{selected.vehicleName}</dd>
              </div>
              <div>
                <dt className="text-[#6c5c71]">المدينة ونقطة الاستلام</dt>
                <dd className="font-bold text-[#321537]">
                  {selected.city} — {selected.pickupLocation || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[#6c5c71]">الفترة</dt>
                <dd className="font-bold text-[#321537]" dir="ltr">
                  {selected.pickupDate} → {selected.dropoffDate} ({selected.days} أيام)
                </dd>
              </div>
              <div>
                <dt className="text-[#6c5c71]">الإجمالي + الضريبة</dt>
                <dd className="font-extrabold text-[#823690]">
                  {formatCurrency(selected.total, "ar")} (شامل الضريبة{" "}
                  {formatCurrency(selected.vat, "ar")})
                </dd>
              </div>
              <div>
                <dt className="text-[#6c5c71]">الجوال</dt>
                <dd className="font-bold text-[#321537]" dir="ltr">
                  {selected.customerPhone}
                </dd>
              </div>
              <div>
                <dt className="text-[#6c5c71]">البريد</dt>
                <dd className="font-bold text-[#321537]" dir="ltr">
                  {selected.customerEmail || "—"}
                </dd>
              </div>
            </dl>

            {selected.notes && (
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-[#321537] whitespace-pre-line">
                <strong>ملاحظات العميل:</strong> {selected.notes}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#321537] mb-1">
                ملاحظات الإدارة / السائق
              </label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="مثال: تم تعيين السائق محمد وإرسال رابط الدفع..."
                className="w-full rounded-xl border border-[#321537]/15 p-3 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-xl border border-[#321537]/15 text-xs font-semibold cursor-pointer"
              >
                إغلاق
              </button>
              <button
                type="button"
                onClick={() =>
                  void handleStatusChange(selected, selected.status, adminNotes)
                }
                className="px-5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
              >
                حفظ الملاحظات
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
