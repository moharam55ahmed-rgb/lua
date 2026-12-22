"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  Calendar,
  Car,
  CheckCircle2,
  IdCard,
  MapPin,
  Printer,
  RefreshCw,
  ShieldCheck,
  User,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { useSiteData } from "@/components/SiteDataProvider";
import { printBookingInvoice } from "@/lib/bookingInvoice";
import { getIdTypeLabel } from "@/lib/identity";
import { buildWhatsAppUrl, formatCurrency, todayISO } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/BrandIcons";
import type { BookingRecord } from "@/types";

interface BranchTasksPanelProps {
  onBookingUpdated: (booking: BookingRecord) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const HANDOVER_LABELS: Record<
  NonNullable<BookingRecord["handoverStatus"]>,
  { label: string; cls: string }
> = {
  pending: {
    label: "بانتظار التجهيز",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  preparing: {
    label: "جاري تجهيز السيارة",
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  ready: {
    label: "جاهزة بالفرع للاستلام",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  handed_over: {
    label: "تم التسليم للعميل",
    cls: "bg-sky-50 text-sky-700 border-sky-200",
  },
  returned: {
    label: "تم استلام السيارة بعد الإيجار",
    cls: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export function BranchTasksPanel({
  onBookingUpdated,
  onNotify,
}: BranchTasksPanelProps) {
  const { site } = useSiteData();
  const [items, setItems] = useState<BookingRecord[]>([]);
  const [branches, setBranches] = useState<
    Array<{ city: string; locations: string[] }>
  >([]);
  const [lockedBranch, setLockedBranch] = useState<{
    city: string;
    location: string | null;
  } | null>(null);
  const [cityFilter, setCityFilter] = useState("all");
  const [handoverFilter, setHandoverFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getBranchTasks({
        city: cityFilter,
        handover: handoverFilter,
      });
      setItems(res.items);
      setBranches(res.branches);
      setLockedBranch(res.lockedBranch);
      const nextNotes: Record<number, string> = {};
      for (const b of res.items) {
        nextNotes[b.id] = b.adminNotes ?? "";
      }
      setNoteDrafts(nextNotes);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر تحميل مهام الفرع.",
        true
      );
    } finally {
      setLoading(false);
    }
  }, [cityFilter, handoverFilter, onNotify]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const handleUpdateTask = async (
    bk: BookingRecord,
    nextHandover: NonNullable<BookingRecord["handoverStatus"]>,
    nextStatus?: BookingRecord["status"]
  ) => {
    setBusyId(bk.id);
    try {
      const updated = await adminApi.updateBooking(bk.id, {
        status: nextStatus ?? bk.status,
        handover_status: nextHandover,
        admin_notes: noteDrafts[bk.id] ?? bk.adminNotes ?? undefined,
      });
      setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      onBookingUpdated(updated);
      onNotify(`تم تحديث مهمة الفرع للحجز ${bk.reference}.`);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر تحديث حالة التسليم.",
        true
      );
    } finally {
      setBusyId(null);
    }
  };

  const counts = {
    total: items.length,
    preparing: items.filter((b) => (b.handoverStatus ?? "pending") === "preparing")
      .length,
    ready: items.filter((b) => (b.handoverStatus ?? "pending") === "ready")
      .length,
    handedOver: items.filter(
      (b) => (b.handoverStatus ?? "pending") === "handed_over"
    ).length,
  };

  return (
    <div className="space-y-5">
      {/* Header & Branch Filter */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-sm text-[#321537] flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#823690]" />
            <span>
              بوابة الفروع والوكالات — مهام التسليم والتحقق من بيانات العملاء
            </span>
          </h2>
          <p className="text-xs text-[#6c5c71] mt-0.5">
            {lockedBranch
              ? `مقيد بصلاحية الفرع: ${lockedBranch.city}${
                  lockedBranch.location ? ` — ${lockedBranch.location}` : ""
                }`
              : "عرض كامل المهام المجدولة وبيانات الهوية والرخصة لكل فرع استلام."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!lockedBranch && (
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="rounded-xl border border-[#321537]/15 bg-[#faf8fc] px-3 py-2 text-xs font-bold"
            >
              <option value="all">جميع الفروع والمدن</option>
              {branches.map((br) => (
                <option key={br.city} value={br.city}>
                  فروع {br.city}
                </option>
              ))}
            </select>
          )}

          <select
            value={handoverFilter}
            onChange={(e) => setHandoverFilter(e.target.value)}
            className="rounded-xl border border-[#321537]/15 bg-[#faf8fc] px-3 py-2 text-xs font-bold"
          >
            <option value="all">كل حالات التسليم</option>
            <option value="pending">بانتظار التجهيز</option>
            <option value="preparing">جاري تجهيز السيارة</option>
            <option value="ready">جاهزة بالفرع</option>
            <option value="handed_over">تم التسليم للعميل</option>
            <option value="returned">تم الإرجاع</option>
          </select>

          <button
            type="button"
            onClick={() => void loadTasks()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>تحديث</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "إجمالي المهام", val: counts.total, cls: "text-[#321537]" },
          { label: "جاري التجهيز", val: counts.preparing, cls: "text-indigo-700" },
          { label: "جاهزة بالفرع", val: counts.ready, cls: "text-emerald-700" },
          { label: "تم التسليم", val: counts.handedOver, cls: "text-sky-700" },
        ].map((k) => (
          <div
            key={k.label}
            className="rounded-2xl bg-white border border-[#321537]/10 p-4"
          >
            <p className="text-xs text-[#6c5c71] font-semibold">{k.label}</p>
            <p className={`text-2xl font-extrabold mt-1 ${k.cls}`}>{k.val}</p>
          </div>
        ))}
      </div>

      {/* Branch Tasks Cards */}
      <div className="space-y-4">
        {items.map((bk) => {
          const ho = (bk.handoverStatus ?? "pending") as NonNullable<
            BookingRecord["handoverStatus"]
          >;
          const meta = HANDOVER_LABELS[ho] ?? HANDOVER_LABELS.pending;
          const isOverdueReturn =
            bk.status === "confirmed" &&
            ho !== "returned" &&
            Boolean(bk.dropoffDate) &&
            bk.dropoffDate < todayISO();
          const waUrl = buildWhatsAppUrl(
            [
              `مرحبًا ${bk.customerName}، معك فريق فرع ${bk.assignedBranch || bk.city} في لوا لتأجير السيارات.`,
              `بخصوص استلام سيارة ${bk.vehicleName} (مرجع ${bk.reference}) بتاريخ ${bk.pickupDate}.`,
            ],
            bk.customerPhone
          );

          return (
            <div
              key={bk.id}
              className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-4 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#321537]/10">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      dir="ltr"
                      className="px-2.5 py-1 rounded-lg bg-[#321537] text-[#f9cc10] text-xs font-extrabold"
                    >
                      {bk.reference}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full border text-xs font-bold ${meta.cls}`}
                    >
                      {meta.label}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#f6f3f7] text-[#321537] text-xs font-bold">
                      {bk.status === "confirmed"
                        ? "مؤكد"
                        : bk.status === "completed"
                        ? "مكتمل"
                        : "بانتظار التأكيد"}
                    </span>
                    {bk.paymentStatus === "paid" && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                        مدفوع ✅
                      </span>
                    )}
                    {isOverdueReturn && (
                      <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                        انتهى موعد الإيجار — تأكيد الإرجاع
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-extrabold text-[#321537] mt-2 flex items-center gap-2">
                    <Car className="w-4 h-4 text-[#823690]" />
                    <span dir="ltr">{bk.vehicleName}</span>
                    <span className="text-xs font-normal text-[#6c5c71]">
                      • {bk.withChauffeur ? "مع سائق محترف" : "قيادة ذاتية"}
                    </span>
                  </h3>
                </div>

                <div className="text-end text-xs">
                  <p className="font-extrabold text-base text-[#823690]">
                    {formatCurrency(bk.total, "ar")}
                  </p>
                  <p className="text-[#6c5c71]">
                    الضمان: {formatCurrency(bk.deposit, "ar")}
                  </p>
                </div>
              </div>

              {/* Customer Verification + Branch Pickup Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl bg-[#faf8fc] border border-[#321537]/10 p-4 space-y-2">
                  <p className="font-bold text-[#321537] flex items-center gap-1.5">
                    <User className="w-4 h-4 text-[#823690]" />
                    <span>بيانات العميل والتحقق للفرع</span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[#6c5c71]">الاسم:</span>{" "}
                      <strong className="text-[#231327]">{bk.customerName}</strong>
                    </div>
                    <div>
                      <span className="text-[#6c5c71]">الجوال:</span>{" "}
                      <strong className="text-[#231327]" dir="ltr">
                        {bk.customerPhone}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#6c5c71]">نوع الهوية:</span>{" "}
                      <strong className="text-[#231327]">
                        {getIdTypeLabel(bk.idType, false)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#6c5c71]">رقم الهوية:</span>{" "}
                      <strong className="text-[#823690]" dir="ltr">
                        {bk.idNumber || "—"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#6c5c71]">تاريخ الميلاد:</span>{" "}
                      <strong className="text-[#231327]" dir="ltr">
                        {bk.dateOfBirth || "—"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#6c5c71]">رخصة القيادة:</span>{" "}
                      <strong className="text-[#823690]" dir="ltr">
                        {bk.licenseNumber || "—"}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#faf8fc] border border-[#321537]/10 p-4 space-y-2">
                  <p className="font-bold text-[#321537] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#823690]" />
                    <span>تفاصيل الاستلام والمهمة بالفرع</span>
                  </p>
                  <p>
                    <span className="text-[#6c5c71]">الفرع / نقطة التسليم:</span>{" "}
                    <strong className="text-[#321537]">
                      {bk.assignedBranch || `${bk.city} — ${bk.pickupLocation || ""}`}
                    </strong>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#823690]" />
                    <span dir="ltr">
                      {bk.pickupDate} → {bk.dropoffDate} ({bk.days} أيام)
                    </span>
                  </p>
                  {bk.notes && (
                    <p className="text-amber-800 bg-amber-50/70 rounded-lg p-2">
                      <strong>ملاحظات العميل:</strong> {bk.notes}
                    </p>
                  )}
                </div>
              </div>

              {/* Notes & Handover Action Controls */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <input
                  type="text"
                  value={noteDrafts[bk.id] ?? ""}
                  onChange={(e) =>
                    setNoteDrafts((p) => ({ ...p, [bk.id]: e.target.value }))
                  }
                  placeholder="ملاحظات الفرع (مثل رقم اللوحة أو اسم الموظف المسلّم)..."
                  className="flex-1 min-w-[220px] rounded-xl border border-[#321537]/15 px-3 py-2 text-xs"
                />

                <select
                  disabled={busyId === bk.id}
                  value={ho}
                  onChange={(e) => {
                    const nextHo = e.target.value as NonNullable<
                      BookingRecord["handoverStatus"]
                    >;
                    const nextSt =
                      nextHo === "returned" ? "completed" : undefined;
                    void handleUpdateTask(bk, nextHo, nextSt);
                  }}
                  className="rounded-xl border border-[#321537]/20 bg-[#faf8fc] px-3 py-2 text-xs font-bold"
                >
                  <option value="pending">بانتظار التجهيز</option>
                  <option value="preparing">جاري تجهيز السيارة</option>
                  <option value="ready">جاهزة بالفرع</option>
                  <option value="handed_over">تم التسليم للعميل</option>
                  <option value="returned">تم الاستلام (مكتمل)</option>
                </select>

                <button
                  type="button"
                  disabled={busyId === bk.id}
                  onClick={() => void handleUpdateTask(bk, ho)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>حفظ</span>
                </button>

                {ho !== "returned" && bk.status !== "completed" && (
                  <button
                    type="button"
                    disabled={busyId === bk.id}
                    onClick={() => void handleUpdateTask(bk, "returned", "completed")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>إرجاع السيارة وإغلاق كمكتمل</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => printBookingInvoice(bk, site)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] text-xs font-bold cursor-pointer transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>طباعة الفاتورة</span>
                </button>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#128c4a]/10 text-[#128c4a] hover:bg-[#128c4a] hover:text-white text-xs font-bold transition-colors"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                  <span>تواصل مع العميل</span>
                </a>
              </div>
            </div>
          );
        })}

        {!loading && items.length === 0 && (
          <div className="rounded-2xl bg-white border border-[#321537]/10 p-12 text-center space-y-2 text-sm text-[#6c5c71]">
            <IdCard className="w-9 h-9 mx-auto opacity-40" />
            <p className="font-bold text-[#321537]">
              لا توجد مهام تسليم مطابقة لهذا الفرع حالياً.
            </p>
            <CheckCircle2 className="w-4 h-4 inline text-emerald-600" />
          </div>
        )}
      </div>
    </div>
  );
}
