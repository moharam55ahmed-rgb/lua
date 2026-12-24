"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Box,
  CalendarCheck,
  Car,
  CheckCircle2,
  CreditCard,
  Inbox,
  Plus,
  RotateCcw,
  Settings,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { buildWhatsAppUrl, formatCurrency } from "@/lib/utils";
import type {
  BookingRecord,
  DashboardStats,
  InquiryRecord,
} from "@/types";

export type AdminTabId =
  | "overview"
  | "vehicles"
  | "bookings"
  | "branch_tasks"
  | "analytics"
  | "coupons"
  | "inquiries"
  | "reviews"
  | "services"
  | "catalog"
  | "pages"
  | "payments"
  | "seo"
  | "users"
  | "settings";

interface ResetDashboardPayload {
  bookings_mode: "none" | "non_active" | "all";
  clear_inquiries: boolean;
  reset_coupon_usage: boolean;
  confirm_phrase: string;
}

interface OverviewPanelProps {
  stats: DashboardStats;
  recentBookings: BookingRecord[];
  recentInquiries: InquiryRecord[];
  onNavigate: (tab: AdminTabId) => void;
  onAddVehicle: () => void;
  onQuickConfirmBooking: (booking: BookingRecord) => Promise<void>;
  canResetDashboard?: boolean;
  onResetDashboard?: (payload: ResetDashboardPayload) => Promise<{
    message: string;
    summary: {
      deletedBookings: number;
      deletedInquiries: number;
      resetCoupons: number;
    };
  }>;
}

const BOOKING_STATUS_META: Record<
  BookingRecord["status"],
  { label: string; cls: string }
> = {
  abandoned: {
    label: "غير مكتمل",
    cls: "bg-orange-50 text-orange-800 border-orange-200",
  },
  pending: {
    label: "قيد المراجعة",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  confirmed: {
    label: "مؤكد",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  completed: {
    label: "مكتمل",
    cls: "bg-sky-50 text-sky-700 border-sky-200",
  },
  cancelled: {
    label: "ملغي",
    cls: "bg-red-50 text-red-700 border-red-200",
  },
};

export function OverviewPanel({
  stats,
  recentBookings,
  recentInquiries,
  onNavigate,
  onAddVehicle,
  onQuickConfirmBooking,
  canResetDashboard = false,
  onResetDashboard,
}: OverviewPanelProps) {
  const [resetOpen, setResetOpen] = useState(false);
  const [bookingsMode, setBookingsMode] = useState<"none" | "non_active" | "all">("non_active");
  const [clearInquiries, setClearInquiries] = useState(false);
  const [resetCouponUsage, setResetCouponUsage] = useState(false);
  const [confirmPhrase, setConfirmPhrase] = useState("");
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const hasSelectedResetOption =
    bookingsMode !== "none" || clearInquiries || resetCouponUsage;
  const trimmedPhrase = confirmPhrase.trim();
  const isPhraseValid =
    trimmedPhrase === "تصفير" || trimmedPhrase.toUpperCase() === "RESET";
  const canSubmitReset = !resetting && hasSelectedResetOption && isPhraseValid;

  const closeResetModal = () => {
    if (resetting) return;
    setResetOpen(false);
    setBookingsMode("non_active");
    setClearInquiries(false);
    setResetCouponUsage(false);
    setConfirmPhrase("");
    setResetError(null);
  };

  const handleConfirmReset = async () => {
    if (!onResetDashboard || !canSubmitReset) return;
    setResetting(true);
    setResetError(null);
    try {
      await onResetDashboard({
        bookings_mode: bookingsMode,
        clear_inquiries: clearInquiries,
        reset_coupon_usage: resetCouponUsage,
        confirm_phrase: trimmedPhrase,
      });
      setResetOpen(false);
      setBookingsMode("non_active");
      setClearInquiries(false);
      setResetCouponUsage(false);
      setConfirmPhrase("");
      setResetError(null);
    } catch (err) {
      setResetError(
        err instanceof Error
          ? err.message
          : "تعذر تنفيذ إعادة تعيين لوحة التحكم."
      );
    } finally {
      setResetting(false);
    }
  };
  const cards = [
    {
      label: "السيارات بالأسطول",
      value: String(stats.vehiclesCount),
      sub: `${stats.availableVehiclesCount} سيارة متاحة الآن`,
      icon: Car,
      accent: "bg-[#321537] text-[#f9cc10]",
    },
    {
      label: "إجمالي الحجوزات",
      value: String(stats.bookingsCount),
      sub: `${stats.pendingBookingsCount} بانتظار التأكيد • ${stats.confirmedBookingsCount} مؤكد`,
      icon: CalendarCheck,
      accent: "bg-[#823690] text-white",
    },
    {
      label: "الإيرادات التقديرية",
      value: formatCurrency(stats.estimatedRevenue, "ar"),
      sub: "من الحجوزات النشطة والمكتملة",
      icon: CreditCard,
      accent: "bg-emerald-600 text-white",
    },
    {
      label: "الرسائل والتقييمات",
      value: `${stats.unreadInquiriesCount} جديدة`,
      sub: `${stats.reviewsCount} تقييم منشور للعملاء`,
      icon: Inbox,
      accent: "bg-[#f9cc10] text-[#321537]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl bg-white border border-[#321537]/10 p-5 shadow-xs hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#6c5c71] mb-1">
                    {c.label}
                  </p>
                  <p className="text-2xl font-extrabold text-[#321537]">
                    {c.value}
                  </p>
                </div>
                <div
                  className={`w-11 h-11 rounded-xl grid place-items-center shrink-0 ${c.accent}`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
              </div>
              <p className="text-xs text-[#6c5c71] mt-3 pt-3 border-t border-[#321537]/8">
                {c.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions Banner */}
      <div className="rounded-2xl bg-gradient-to-l from-[#321537] via-[#411b47] to-[#230c28] text-white p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-bold text-[#f9cc10] mb-1">
              اختصارات سريعة
            </p>
            <h2 className="text-lg sm:text-xl font-bold">
              أدر موقع لوا بالكامل من مكان واحد وببساطة
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {canResetDashboard && onResetDashboard && (
              <button
                type="button"
                onClick={() => {
                  setResetError(null);
                  setResetOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-300/35 text-red-100 text-sm font-bold hover:bg-red-500/25 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>تصفير الداشبورد</span>
              </button>
            )}
            <button
              type="button"
              onClick={onAddVehicle}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#f9cc10] text-[#321537] text-sm font-bold hover:bg-[#ffd83d] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة سيارة جديدة</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              title: "الأسطول والعرض التفاعلي",
              desc: "إضافة وتعديل السيارات وإدارة الصور والفيديو والـ 3D",
              icon: Box,
              action: () => onNavigate("vehicles"),
            },
            {
              title: "طلبات الحجز",
              desc: "مراجعة الحجوزات وتأكيدها والتواصل عبر واتساب",
              icon: CalendarCheck,
              action: () => onNavigate("bookings"),
            },
            {
              title: "تقييمات العملاء",
              desc: "اعتماد وإضافة وتعديل آراء العملاء على السيارات",
              icon: Star,
              action: () => onNavigate("reviews"),
            },
            {
              title: "تعديل نصوص وصور الموقع",
              desc: "تغيير الشعار، النصوص، الأرقام، والسياسات",
              icon: Settings,
              action: () => onNavigate("settings"),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={item.action}
                className="text-start p-4 rounded-xl bg-white/8 border border-white/12 hover:bg-white/14 hover:border-[#f9cc10]/40 transition-all cursor-pointer"
              >
                <Icon className="w-5 h-5 text-[#f9cc10] mb-2" />
                <p className="font-bold text-sm text-white">{item.title}</p>
                <p className="text-xs text-white/70 mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Latest Bookings + Latest Inquiries */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.45fr_1fr] gap-5">
        <div className="rounded-2xl bg-white border border-[#321537]/10 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-base font-bold text-[#321537]">أحدث الحجوزات</h3>
            <button
              type="button"
              onClick={() => onNavigate("bookings")}
              className="text-xs font-bold text-[#823690] hover:underline cursor-pointer"
            >
              عرض جميع الحجوزات
            </button>
          </div>

          {recentBookings.length === 0 ? (
            <p className="text-sm text-[#6c5c71] py-8 text-center">
              لا توجد حجوزات حتى الآن.
            </p>
          ) : (
            <div className="space-y-3">
              {recentBookings.slice(0, 5).map((bk) => {
                const st = BOOKING_STATUS_META[bk.status];
                const waUrl = buildWhatsAppUrl(
                  [
                    `مرحبًا ${bk.customerName}، معك فريق لوا لتأجير السيارات.`,
                    `بخصوص حجزكم رقم ${bk.reference} لسيارة ${bk.vehicleName} (${bk.pickupDate} إلى ${bk.dropoffDate}).`,
                  ],
                  bk.customerPhone
                );
                return (
                  <div
                    key={bk.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#faf8fc] border border-[#321537]/8"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          dir="ltr"
                          className="text-xs font-extrabold text-[#321537] bg-[#f9cc10]/30 px-2 py-0.5 rounded-md"
                        >
                          {bk.reference}
                        </span>
                        <span className="font-bold text-sm text-[#231327]">
                          {bk.customerName}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${st.cls}`}
                        >
                          {st.label}
                        </span>
                      </div>
                      <p className="text-xs text-[#6c5c71] mt-1">
                        {bk.vehicleName} • {bk.city} • {bk.days} أيام •{" "}
                        <strong className="text-[#823690]">
                          {formatCurrency(bk.total, "ar")}
                        </strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {bk.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => onQuickConfirmBooking(bk)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>تأكيد</span>
                        </button>
                      )}
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#128c4a] text-white text-xs font-semibold hover:bg-[#0f7a40]"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5" />
                        <span>واتساب</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white border border-[#321537]/10 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-base font-bold text-[#321537]">أحدث رسائل التواصل</h3>
            <button
              type="button"
              onClick={() => onNavigate("inquiries")}
              className="text-xs font-bold text-[#823690] hover:underline cursor-pointer"
            >
              فتح الصندوق
            </button>
          </div>

          {recentInquiries.length === 0 ? (
            <p className="text-sm text-[#6c5c71] py-8 text-center">
              لا توجد رسائل تواصل جديدة.
            </p>
          ) : (
            <div className="space-y-3">
              {recentInquiries.slice(0, 4).map((inq) => (
                <div
                  key={inq.id}
                  className="p-3.5 rounded-xl bg-[#faf8fc] border border-[#321537]/8 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#321537]">
                      {inq.name}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        inq.status === "new"
                          ? "bg-[#f9cc10] text-[#321537]"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {inq.status === "new" ? "جديدة" : "مقروءة"}
                    </span>
                  </div>
                  {inq.subject && (
                    <p className="text-xs font-semibold text-[#823690]">
                      {inq.subject}
                    </p>
                  )}
                  <p className="text-xs text-[#6c5c71] line-clamp-2">
                    {inq.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Super-Admin Dashboard Reset Modal */}
      {resetOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lua-reset-modal-title"
          onClick={closeResetModal}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-[#321537]/15 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#321537]/10 bg-[#faf8fc]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 grid place-items-center shrink-0">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3
                  id="lua-reset-modal-title"
                  className="text-base font-extrabold text-[#321537]"
                >
                  إعادة تعيين / تصفير بيانات الداشبورد
                </h3>
              </div>
              <button
                type="button"
                disabled={resetting}
                onClick={closeResetModal}
                aria-label="إغلاق"
                className="w-8 h-8 rounded-lg hover:bg-[#321537]/10 grid place-items-center text-[#6c5c71] cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs leading-relaxed text-emerald-900">
                <ShieldCheck
                  className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p>
                  آمن: لن يتم المساس بالسيارات (الأسطول)، الإعدادات، بوابات
                  الدفع، التقييمات، الكوبونات، أو حسابات المستخدمين.
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-sm font-bold text-[#321537]">
                  الحجوزات والإيرادات
                </p>
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-[#321537]/12 hover:bg-[#faf8fc] cursor-pointer text-sm text-[#231327]">
                  <input
                    type="radio"
                    name="lua-reset-bookings-mode"
                    checked={bookingsMode === "non_active"}
                    onChange={() => setBookingsMode("non_active")}
                    className="mt-1 accent-[#823690]"
                  />
                  <span>
                    <strong className="block font-bold">
                      مسح الحجوزات غير المكتملة والملغاة فقط
                    </strong>
                    <span className="text-xs text-[#6c5c71]">
                      يحتفظ بالحجوزات المؤكدة والمكتملة وقيد المراجعة.
                    </span>
                  </span>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-red-200/80 bg-red-50/40 hover:bg-red-50/70 cursor-pointer text-sm text-[#231327]">
                  <input
                    type="radio"
                    name="lua-reset-bookings-mode"
                    checked={bookingsMode === "all"}
                    onChange={() => setBookingsMode("all")}
                    className="mt-1 accent-red-600"
                  />
                  <span>
                    <strong className="block font-bold text-red-800">
                      مسح جميع الحجوزات ({stats.bookingsCount}) وتصفير الإيرادات
                    </strong>
                    <span className="text-xs text-red-700/80">
                      سيتم حذف جميع سجلات الحجوزات نهائياً ولا يمكن التراجع.
                    </span>
                  </span>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#321537]/12 hover:bg-[#faf8fc] cursor-pointer text-sm text-[#231327]">
                  <input
                    type="radio"
                    name="lua-reset-bookings-mode"
                    checked={bookingsMode === "none"}
                    onChange={() => setBookingsMode("none")}
                    className="accent-[#823690]"
                  />
                  <span className="font-semibold">عدم مسح أي حجوزات</span>
                </label>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#321537]/10">
                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#321537]/12 hover:bg-[#faf8fc] cursor-pointer text-sm text-[#231327]">
                  <input
                    type="checkbox"
                    checked={clearInquiries}
                    onChange={(e) => setClearInquiries(e.target.checked)}
                    className="w-4 h-4 accent-[#823690]"
                  />
                  <span className="font-semibold">
                    مسح جميع رسائل التواصل
                  </span>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#321537]/12 hover:bg-[#faf8fc] cursor-pointer text-sm text-[#231327]">
                  <input
                    type="checkbox"
                    checked={resetCouponUsage}
                    onChange={(e) => setResetCouponUsage(e.target.checked)}
                    className="w-4 h-4 accent-[#823690]"
                  />
                  <span className="font-semibold">
                    تصفير عدّاد استخدام الكوبونات إلى 0 (بدون حذف الكوبونات)
                  </span>
                </label>
              </div>

              <div className="pt-2 border-t border-[#321537]/10">
                <label
                  htmlFor="lua-reset-confirm-phrase"
                  className="block text-sm font-bold text-[#321537] mb-1.5"
                >
                  اكتب كلمة «تصفير» للتأكيد:
                </label>
                <input
                  id="lua-reset-confirm-phrase"
                  type="text"
                  value={confirmPhrase}
                  onChange={(e) => setConfirmPhrase(e.target.value)}
                  placeholder="تصفير"
                  disabled={resetting}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#321537]/20 text-sm text-[#231327] focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500"
                />
              </div>

              {resetError && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                  {resetError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={resetting}
                  onClick={closeResetModal}
                  className="px-4 py-2.5 rounded-xl border border-[#321537]/15 text-sm font-bold text-[#321537] hover:bg-[#f6f3f7] cursor-pointer disabled:opacity-50"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  disabled={!canSubmitReset}
                  onClick={() => void handleConfirmReset()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <RotateCcw
                    className={`w-4 h-4 ${resetting ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  <span>{resetting ? "جاري التصفير..." : "تأكيد التصفير"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
