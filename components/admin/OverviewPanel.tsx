"use client";

import {
  Box,
  CalendarCheck,
  Car,
  CheckCircle2,
  CreditCard,
  Inbox,
  Plus,
  Settings,
  Star,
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

interface OverviewPanelProps {
  stats: DashboardStats;
  recentBookings: BookingRecord[];
  recentInquiries: InquiryRecord[];
  onNavigate: (tab: AdminTabId) => void;
  onAddVehicle: () => void;
  onQuickConfirmBooking: (booking: BookingRecord) => Promise<void>;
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
}: OverviewPanelProps) {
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
          <button
            type="button"
            onClick={onAddVehicle}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#f9cc10] text-[#321537] text-sm font-bold hover:bg-[#ffd83d] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة سيارة جديدة</span>
          </button>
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
    </div>
  );
}
