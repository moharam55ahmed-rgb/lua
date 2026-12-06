"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Calendar,
  Car,
  CreditCard,
  MapPin,
  RefreshCw,
  Repeat,
  TicketPercent,
  TrendingUp,
  Users,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { AnalyticsPayload } from "@/types";

interface AnalyticsPanelProps {
  onCreateCouponForCustomer: (customer: {
    name: string;
    phone: string;
    email?: string | null;
  }) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

function isoOffsetDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function AnalyticsPanel({
  onCreateCouponForCustomer,
  onNotify,
}: AnalyticsPanelProps) {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [dateBy, setDateBy] = useState<"pickup_date" | "created_at">("pickup_date");
  const [onlyRepeat, setOnlyRepeat] = useState(false);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsPayload | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAnalytics({
        from: fromDate || undefined,
        to: toDate || undefined,
        date_by: dateBy,
      });
      setData(res);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر تحميل بيانات التحليلات.",
        true
      );
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, dateBy, onNotify]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const applyPreset = (preset: "all" | "7d" | "30d" | "thisMonth" | "thisYear") => {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    if (preset === "all") {
      setFromDate("");
      setToDate("");
    } else if (preset === "7d") {
      setFromDate(isoOffsetDays(-7));
      setToDate(today);
    } else if (preset === "30d") {
      setFromDate(isoOffsetDays(-30));
      setToDate(today);
    } else if (preset === "thisMonth") {
      setFromDate(
        new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
      );
      setToDate(
        new Date(now.getFullYear(), now.getMonth() + 1, 0)
          .toISOString()
          .slice(0, 10)
      );
    } else if (preset === "thisYear") {
      setFromDate(`${now.getFullYear()}-01-01`);
      setToDate(`${now.getFullYear()}-12-31`);
    }
  };

  if (loading && !data) {
    return (
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-12 text-center text-sm text-[#6c5c71]">
        جاري تحليل بيانات الحجوزات والسيارات والعملاء...
      </div>
    );
  }

  const summary = data?.summary;
  const maxVehicleBookings = Math.max(
    1,
    ...(data?.topVehicles.map((v) => v.bookingsCount) ?? [1])
  );
  const maxMonthlyRev = Math.max(
    1,
    ...(data?.monthlyTrend.map((m) => m.revenue) ?? [1])
  );
  const visibleCustomers = (data?.customers ?? []).filter((c) =>
    onlyRepeat ? c.isRepeat : true
  );

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#321537]">
              <Calendar className="w-4 h-4 text-[#823690]" />
              <span>نطاق التحليل الزمني:</span>
            </span>
            {[
              { id: "all", label: "الكل" },
              { id: "7d", label: "آخر 7 أيام" },
              { id: "30d", label: "آخر 30 يوم" },
              { id: "thisMonth", label: "هذا الشهر" },
              { id: "thisYear", label: "هذه السنة" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  applyPreset(p.id as "all" | "7d" | "30d" | "thisMonth" | "thisYear")
                }
                className="px-2.5 py-1.5 rounded-lg bg-[#f6f3f7] hover:bg-[#ebe4ee] text-[#321537] text-[11px] font-bold cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => void loadAnalytics()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>تحديث التحليلات</span>
          </button>
        </div>

        <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-[#321537]/8 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
              اعتماد التاريخ على
            </label>
            <select
              value={dateBy}
              onChange={(e) =>
                setDateBy(e.target.value as "pickup_date" | "created_at")
              }
              className="rounded-xl border border-[#321537]/15 bg-[#faf8fc] px-3 py-1.5 font-semibold"
            >
              <option value="pickup_date">تاريخ الاستلام</option>
              <option value="created_at">تاريخ الطلب</option>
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
              إعادة ضبط
            </button>
          )}
        </div>
      </div>

      {/* KPI Grid */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {[
            {
              label: "الإيرادات المؤكدة",
              value: formatCurrency(summary.confirmedRevenue, "ar"),
              sub: `المتوقع بالإجمالي: ${formatCurrency(summary.pipelineRevenue, "ar")}`,
              icon: TrendingUp,
              accent: "bg-emerald-600 text-white",
            },
            {
              label: "إجمالي الحجوزات",
              value: String(summary.totalBookings),
              sub: `نسبة التأكيد: ${summary.conversionRate}% • ${summary.totalDaysBooked} يوم`,
              icon: BarChart3,
              accent: "bg-[#321537] text-[#f9cc10]",
            },
            {
              label: "متوسط قيمة الحجز",
              value: formatCurrency(summary.avgBookingValue, "ar"),
              sub: `${summary.activeBookings} حجز مؤكد/مكتمل`,
              icon: CreditCard,
              accent: "bg-[#823690] text-white",
            },
            {
              label: "العملاء المتكررين",
              value: `${summary.repeatCustomersCount} / ${summary.totalUniqueCustomers}`,
              sub: "عملاء قاموا بحجزين فأكثر",
              icon: Repeat,
              accent: "bg-[#f9cc10] text-[#321537]",
            },
            {
              label: "الخصومات والكوبونات",
              value: formatCurrency(summary.totalDiscountGiven, "ar"),
              sub: `استُخدم في ${summary.couponsUsedCount} حجوزات`,
              icon: TicketPercent,
              accent: "bg-sky-600 text-white",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-2xl bg-white border border-[#321537]/10 p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold text-[#6c5c71]">
                      {card.label}
                    </p>
                    <p className="text-xl font-extrabold text-[#321537] mt-1">
                      {card.value}
                    </p>
                  </div>
                  <div
                    className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${card.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-[11px] text-[#6c5c71] mt-2.5 pt-2.5 border-t border-[#321537]/8">
                  {card.sub}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Top Vehicles + Monthly Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Vehicles */}
        <div className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-[#321537] flex items-center gap-2">
              <Car className="w-5 h-5 text-[#823690]" />
              <span>أكثر السيارات طلباً وإيراداً</span>
            </h3>
            <span className="text-xs text-[#6c5c71]">
              {data?.topVehicles.length ?? 0} موديلات
            </span>
          </div>

          <div className="space-y-3">
            {(data?.topVehicles ?? []).map((v, idx) => {
              const pct = Math.round((v.bookingsCount / maxVehicleBookings) * 100);
              return (
                <div key={v.vehicleSlug} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg text-[11px] font-extrabold grid place-items-center shrink-0 ${
                          idx === 0
                            ? "bg-[#f9cc10] text-[#321537]"
                            : "bg-[#f6f3f7] text-[#321537]"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="font-bold text-[#321537] truncate" dir="ltr">
                        {v.vehicleName}
                      </span>
                      {idx === 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          الأكثر طلباً
                        </span>
                      )}
                    </div>
                    <div className="text-end shrink-0">
                      <span className="font-extrabold text-[#823690]">
                        {v.bookingsCount} طلب
                      </span>
                      <span className="text-[#6c5c71] ms-2">
                        ({v.sharePercent}% • {formatCurrency(v.totalRevenue, "ar")})
                      </span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-[#f3eef6] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-[#321537] to-[#823690]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {(!data || data.topVehicles.length === 0) && (
              <p className="text-xs text-center text-[#6c5c71] py-8">
                لا توجد بيانات سيارات في الفترة المحددة.
              </p>
            )}
          </div>
        </div>

        {/* Monthly Trend + Cities/Payments */}
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-4">
            <h3 className="font-bold text-base text-[#321537] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#823690]" />
              <span>اتجاه الإيرادات والحجوزات الشهري</span>
            </h3>
            <div className="space-y-2.5">
              {(data?.monthlyTrend ?? []).map((m) => {
                const w = Math.max(8, Math.round((m.revenue / maxMonthlyRev) * 100));
                return (
                  <div key={m.month} className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold text-[#321537]" dir="ltr">
                        {m.month}
                      </span>
                      <span className="text-[#6c5c71]">
                        {m.bookingsCount} حجوزات •{" "}
                        <strong className="text-[#823690]">
                          {formatCurrency(m.revenue, "ar")}
                        </strong>
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#f3eef6] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#f9cc10]"
                        style={{ width: `${w}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {(!data || data.monthlyTrend.length === 0) && (
                <p className="text-xs text-center text-[#6c5c71] py-4">
                  لا توجد بيانات شهرية بعد.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Cities */}
            <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 space-y-2.5">
              <h4 className="font-bold text-xs text-[#321537] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#823690]" />
                <span>المدن الأكثر طلباً</span>
              </h4>
              {(data?.byCity ?? []).map((c) => (
                <div
                  key={c.city}
                  className="flex items-center justify-between text-xs py-1 border-b border-[#321537]/6 last:border-0"
                >
                  <span className="font-semibold text-[#321537]">{c.city}</span>
                  <span className="text-[#6c5c71]">
                    <strong className="text-[#823690]">{c.bookingsCount}</strong> •{" "}
                    {formatCurrency(c.totalRevenue, "ar")}
                  </span>
                </div>
              ))}
            </div>

            {/* Payment Methods & Addons */}
            <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 space-y-2.5">
              <h4 className="font-bold text-xs text-[#321537] flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#823690]" />
                <span>وسائل الدفع والخدمات الإضافية</span>
              </h4>
              {(data?.byPaymentMethod ?? []).map((pm) => (
                <div
                  key={pm.method}
                  className="flex items-center justify-between text-xs py-1 border-b border-[#321537]/6"
                >
                  <span className="font-bold uppercase text-[#321537]" dir="ltr">
                    {pm.method}
                  </span>
                  <span className="text-[#6c5c71]">
                    <strong className="text-[#823690]">{pm.count}</strong> حجز
                  </span>
                </div>
              ))}
              {(data?.addonsPopularity ?? []).slice(0, 3).map((ad) => (
                <div
                  key={ad.id}
                  className="flex items-center justify-between text-[11px] text-[#6c5c71]"
                >
                  <span>+ {ad.title}</span>
                  <span className="font-bold text-[#321537]">{ad.count} مرة</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Repeat & Loyal Customers Section */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-[#321537] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#823690]" />
              <span>تحليل العملاء والعملاء المتكررين (نظام الولاء والخصومات)</span>
            </h3>
            <p className="text-xs text-[#6c5c71] mt-0.5">
              يتم توحيد أرقام الجوال تلقائياً لاكتشاف العميل المتكرر ومنحه كوبون خصم مخصص بضغطة واحدة.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyRepeat(false)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                !onlyRepeat
                  ? "bg-[#321537] text-[#f9cc10]"
                  : "bg-[#f6f3f7] text-[#321537]"
              }`}
            >
              جميع العملاء ({data?.customers.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setOnlyRepeat(true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                onlyRepeat
                  ? "bg-[#321537] text-[#f9cc10]"
                  : "bg-[#f6f3f7] text-[#321537]"
              }`}
            >
              العملاء المتكررين فقط ({summary?.repeatCustomersCount ?? 0})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm border-collapse">
            <thead>
              <tr className="bg-[#faf8fc] border-b border-[#321537]/10 text-[#321537] text-xs font-bold">
                <th className="text-start py-3 px-4">العميل</th>
                <th className="text-start py-3 px-4">الجوال والبريد</th>
                <th className="text-start py-3 px-4">عدد الحجوزات</th>
                <th className="text-start py-3 px-4">السيارة المفضلة</th>
                <th className="text-start py-3 px-4">إجمالي الإنفاق</th>
                <th className="text-start py-3 px-4">آخر حجز</th>
                <th className="text-start py-3 px-4">مكافأة ولاء / كوبون</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#321537]/8">
              {visibleCustomers.map((c) => (
                <tr key={c.key} className="hover:bg-[#faf8fc]/70">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#231327]">{c.name}</span>
                      {c.isRepeat && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#321537] text-[#f9cc10] text-[10px] font-bold">
                          <Repeat className="w-2.5 h-2.5" />
                          <span>عميل VIP متكرر</span>
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <p className="font-semibold text-[#321537]" dir="ltr">
                      {c.phone}
                    </p>
                    <p className="text-[#6c5c71]" dir="ltr">
                      {c.email || "—"}
                    </p>
                  </td>
                  <td className="py-3 px-4 font-bold text-[#321537]">
                    {c.bookingsCount} حجوزات{" "}
                    <span className="text-[11px] font-normal text-[#6c5c71]">
                      ({c.confirmedCount} مؤكد)
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-[#321537]" dir="ltr">
                    {c.favoriteVehicle}
                  </td>
                  <td className="py-3 px-4 font-extrabold text-[#823690]">
                    {formatCurrency(c.totalSpent, "ar")}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#6c5c71]" dir="ltr">
                    {c.lastBookingDate}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onCreateCouponForCustomer({
                            name: c.name,
                            phone: c.phone,
                            email: c.email,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f9cc10] text-[#321537] text-xs font-bold hover:bg-[#ffd83d] cursor-pointer"
                      >
                        <TicketPercent className="w-3.5 h-3.5" />
                        <span>إنشاء كوبون خصم</span>
                      </button>
                      {c.couponsCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                          {c.couponsCount} كوبون
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {visibleCustomers.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-[#6c5c71]">
                    لا يوجد عملاء مطابقون لهذا الفلتر.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
