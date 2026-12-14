"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  Eye,
  EyeOff,
  Info,
  Languages,
  Loader2,
  Percent,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { API_BASE_URL, adminApi } from "@/lib/api";
import { DEFAULT_BOOKING_PRICING } from "@/components/SiteDataProvider";
import type {
  BookingAddonConfig,
  BookingPricingConfig,
  PaymentGatewayConfig,
} from "@/types";

interface PaymentsPanelProps {
  initialSubTab?: "pricing" | "gateways";
  onSaved: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const DEFAULT_GATEWAYS: PaymentGatewayConfig[] = [
  {
    id: "tabby",
    enabled: true,
    mode: "sandbox",
    merchantCode: "",
    publicKey: "",
    secretKey: "",
    labelAr: "تقسيط عبر تابي (Tabby)",
    labelEn: "Installments via Tabby",
    subAr: "4 دفعات شهرية بدون فوائد",
    subEn: "4 interest-free monthly payments",
    badge: "tabby",
    installments: true,
  },
  {
    id: "tamara",
    enabled: true,
    mode: "sandbox",
    merchantCode: "",
    publicKey: "",
    secretKey: "",
    labelAr: "تقسيط عبر تمارا (Tamara)",
    labelEn: "Installments via Tamara",
    subAr: "قسّم المبلغ على 4 دفعات ميسّرة",
    subEn: "Split into 4 easy payments",
    badge: "tamara",
    installments: true,
  },
  {
    id: "tap",
    enabled: true,
    mode: "sandbox",
    merchantCode: "",
    publicKey: "",
    secretKey: "",
    labelAr: "الدفع الإلكتروني عبر تاب (Tap)",
    labelEn: "Online Payment via Tap",
    subAr: "مدى • فيزا • ماستركارد • Apple Pay",
    subEn: "Mada • Visa • Mastercard • Apple Pay",
    badge: "Tap",
    installments: false,
  },
  {
    id: "moyasar",
    enabled: true,
    mode: "sandbox",
    merchantCode: "",
    publicKey: "",
    secretKey: "",
    labelAr: "الدفع الإلكتروني عبر ميسر (Moyasar)",
    labelEn: "Online Payment via Moyasar",
    subAr: "مدى • فيزا • ماستركارد • Apple Pay",
    subEn: "Mada • Visa • Mastercard • Apple Pay",
    badge: "Moyasar",
    installments: false,
  },
];

export function PaymentsPanel({
  initialSubTab = "pricing",
  onSaved,
  onNotify,
}: PaymentsPanelProps) {
  const [subTab, setSubTab] = useState<"pricing" | "gateways">(initialSubTab);
  const [gateways, setGateways] =
    useState<PaymentGatewayConfig[]>(DEFAULT_GATEWAYS);
  const [pricing, setPricing] = useState<BookingPricingConfig>(
    DEFAULT_BOOKING_PRICING
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translatingIdx, setTranslatingIdx] = useState<number | null>(null);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((s) => {
        if (Array.isArray(s.payments) && s.payments.length > 0) {
          setGateways(s.payments as PaymentGatewayConfig[]);
        }
        if (s.booking_pricing && typeof s.booking_pricing === "object") {
          const bp = s.booking_pricing as Partial<BookingPricingConfig>;
          setPricing({
            ...DEFAULT_BOOKING_PRICING,
            ...bp,
            addons:
              Array.isArray(bp.addons) && bp.addons.length > 0
                ? bp.addons
                : DEFAULT_BOOKING_PRICING.addons,
          });
        }
      })
      .catch(() => {
        onNotify("تعذر تحميل إعدادات الدفع والضريبة.", true);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateGw = (
    idx: number,
    patch: Partial<PaymentGatewayConfig>
  ) => {
    setGateways((prev) =>
      prev.map((gw, i) => (i === idx ? { ...gw, ...patch } : gw))
    );
  };

  const updateAddon = (idx: number, patch: Partial<BookingAddonConfig>) => {
    setPricing((prev) => ({
      ...prev,
      addons: prev.addons.map((a, i) => (i === idx ? { ...a, ...patch } : a)),
    }));
  };

  const addAddon = () => {
    const newId = `addon_${Date.now().toString(36)}`;
    setPricing((prev) => ({
      ...prev,
      addons: [
        ...prev.addons,
        {
          id: newId,
          label: "خدمة إضافية جديدة",
          labelEn: "New Extra Service",
          desc: "وصف مختصر للخدمة",
          descEn: "Short description for this service",
          price: 100,
          flat: false,
          enabled: true,
        },
      ],
    }));
  };

  const removeAddon = (idx: number) => {
    setPricing((prev) => ({
      ...prev,
      addons: prev.addons.filter((_, i) => i !== idx),
    }));
  };

  const translateAddon = async (idx: number) => {
    const item = pricing.addons[idx];
    if (!item) return;
    setTranslatingIdx(idx);
    try {
      const [labelEn, descEn] = await adminApi.translateTexts(
        [item.label, item.desc],
        "ar",
        "en"
      );
      updateAddon(idx, {
        labelEn: labelEn || item.labelEn,
        descEn: descEn || item.descEn,
      });
      onNotify("تمت ترجمة بيانات الخدمة الإضافية تلقائياً.");
    } catch {
      onNotify("تعذر الترجمة التلقائية الآن.", true);
    } finally {
      setTranslatingIdx(null);
    }
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings({ booking_pricing: pricing });
      onSaved();
      onNotify("تم حفظ الضريبة والخدمات الإضافية وتطبيقها فوراً على صفحة الحجز.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حفظ إعدادات التسعير والضريبة.",
        true
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGateways = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings({ payments: gateways });
      onSaved();
      onNotify("تم حفظ إعدادات بوابات الدفع والتقسيط وتطبيقها على صفحة الحجز.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حفظ بوابات الدفع.",
        true
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-12 text-center text-sm text-[#6c5c71]">
        جاري تحميل إعدادات الدفع والضريبة والخدمات الإضافية...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab("pricing")}
          className={`flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            subTab === "pricing"
              ? "bg-[#321537] text-[#f9cc10]"
              : "bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee]"
          }`}
        >
          <Percent className="w-4 h-4" />
          <span>الخدمات الإضافية والضريبة (VAT) ورسوم المدن</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab("gateways")}
          className={`flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            subTab === "gateways"
              ? "bg-[#321537] text-[#f9cc10]"
              : "bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee]"
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>بوابات الدفع والتقسيط (Tabby / Tamara / Tap / Moyasar)</span>
        </button>
      </div>

      {subTab === "pricing" ? (
        <form onSubmit={handleSavePricing} className="space-y-5">
          {/* VAT & Intercity Settings */}
          <div className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#321537]/10">
              <div>
                <h3 className="font-bold text-sm text-[#321537] flex items-center gap-2">
                  <Percent className="w-4 h-4 text-[#823690]" />
                  <span>إعدادات ضريبة القيمة المضافة ورسوم التسليم بين المدن</span>
                </h3>
                <p className="text-xs text-[#6c5c71] mt-0.5">
                  تُحسب تلقائياً في ملخص الحجز والفاتورة وتُطبق على جميع الحجوزات الجديدة.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#faf8fc] border border-[#321537]/12 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={pricing.vatEnabled}
                  onChange={(e) =>
                    setPricing((p) => ({ ...p, vatEnabled: e.target.checked }))
                  }
                  className="w-4 h-4 accent-[#823690]"
                />
                <span>{pricing.vatEnabled ? "الضريبة مفعلة" : "بدون ضريبة"}</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  نسبة الضريبة (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={100}
                  disabled={!pricing.vatEnabled}
                  value={pricing.vatRate}
                  onChange={(e) =>
                    setPricing((p) => ({
                      ...p,
                      vatRate: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 font-bold disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  مسمى الضريبة (عربي)
                </label>
                <input
                  type="text"
                  value={pricing.vatLabelAr}
                  onChange={(e) =>
                    setPricing((p) => ({ ...p, vatLabelAr: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  Tax Label (EN)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={pricing.vatLabelEn}
                  onChange={(e) =>
                    setPricing((p) => ({ ...p, vatLabelEn: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  رسوم التسليم في مدينة أخرى (ر.س)
                </label>
                <input
                  type="number"
                  min={0}
                  value={pricing.differentCityFee}
                  onChange={(e) =>
                    setPricing((p) => ({
                      ...p,
                      differentCityFee: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 font-bold"
                />
              </div>
            </div>
          </div>

          {/* Booking Extra Add-ons */}
          <div className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#321537]/10">
              <div>
                <h3 className="font-bold text-sm text-[#321537] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#823690]" />
                  <span>الخدمات الإضافية الاختيارية في صفحة الحجز ({pricing.addons.length})</span>
                </h3>
                <p className="text-xs text-[#6c5c71] mt-0.5">
                  أضف أو عدّل الخدمات الإضافية المدفوعة (سائق، تأمين شامل، استقبال مطار، مقعد أطفال...) وسعر كل خدمة.
                </p>
              </div>

              <button
                type="button"
                onClick={addAddon}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f6f3f7] hover:bg-[#ebe4ee] text-[#321537] text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة خدمة إضافية جديدة</span>
              </button>
            </div>

            <div className="space-y-4">
              {pricing.addons.map((addon, idx) => (
                <div
                  key={addon.id}
                  className="rounded-2xl bg-[#faf8fc] border border-[#321537]/10 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#321537] text-[#f9cc10] font-mono text-[10px] font-bold">
                        {addon.id}
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#321537] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={addon.enabled}
                          onChange={(e) =>
                            updateAddon(idx, { enabled: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#823690]"
                        />
                        <span>{addon.enabled ? "ظاهرة للعملاء" : "مخفية"}</span>
                      </label>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={translatingIdx === idx}
                        onClick={() => void translateAddon(idx)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#321537]/15 text-[#321537] text-[11px] font-bold cursor-pointer"
                      >
                        {translatingIdx === idx ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Languages className="w-3.5 h-3.5 text-[#823690]" />
                        )}
                        <span>ترجمة تلقائية</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeAddon(idx)}
                        className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                        title="حذف الخدمة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
                        الاسم (عربي)
                      </label>
                      <input
                        type="text"
                        value={addon.label}
                        onChange={(e) =>
                          updateAddon(idx, { label: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
                        Name (EN)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={addon.labelEn}
                        onChange={(e) =>
                          updateAddon(idx, { labelEn: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
                        السعر (ر.س)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={addon.price}
                        onChange={(e) =>
                          updateAddon(idx, { price: Number(e.target.value) })
                        }
                        className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-bold text-[#823690]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
                        طريقة الاحتساب
                      </label>
                      <select
                        value={addon.flat ? "flat" : "daily"}
                        onChange={(e) =>
                          updateAddon(idx, {
                            flat: e.target.value === "flat",
                          })
                        }
                        className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-semibold"
                      >
                        <option value="daily">يُحسب عن كل يوم (/يوم)</option>
                        <option value="flat">مبلغ ثابت مرة واحدة للحجز</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
                        الوصف (عربي)
                      </label>
                      <input
                        type="text"
                        value={addon.desc}
                        onChange={(e) =>
                          updateAddon(idx, { desc: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
                        Description (EN)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={addon.descEn}
                        onChange={(e) =>
                          updateAddon(idx, { descEn: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#321537] text-[#f9cc10] text-sm font-bold hover:bg-[#491e52] shadow-md disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>
                {saving
                  ? "جاري الحفظ..."
                  : "حفظ الضريبة والخدمات الإضافية"}
              </span>
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSaveGateways} className="space-y-5">
          {/* Payments Overview */}
          <div className="rounded-2xl bg-gradient-to-l from-[#321537] to-[#471c4f] text-white p-5 flex items-start gap-3.5">
            <Info className="w-5 h-5 text-[#f9cc10] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs leading-relaxed">
              <p className="font-bold text-sm text-[#f9cc10]">
                إدارة بوابات الدفع والتقسيط المعتمدة في الموقع
              </p>
              <p className="text-white/85">
                أضف بيانات الربط الخاصة بحسابك في كل بوابة وحدد وضع التشغيل (تجربة أو تشغيل فعلي)، وتظهر البوابات المفعّلة للعملاء في صفحة الحجز فوراً.
              </p>
              <p className="text-[#f9cc10]/95 font-semibold pt-1">
                دورة الحالة التلقائية: عند نجاح الدفع يتحول الحجز تلقائيًا إلى «مؤكد + مدفوع ✅» مع إرسال رسالة واتساب 90200 والإيميل للعميل، ويُغلق كـ «مكتمل» عند استلام السيارة في الفرع.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {gateways.map((gw, idx) => {
              const reveal = Boolean(showSecrets[gw.id]);
              return (
                <div
                  key={gw.id}
                  className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#321537]/8">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-[#321537] text-[#f9cc10] grid place-items-center shrink-0">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-[#321537] text-sm">
                          {gw.labelAr}
                        </h3>
                        <p className="text-[11px] text-[#6c5c71]" dir="ltr">
                          {gw.badge} • {gw.installments ? "Installments" : "Card / Apple Pay"}
                        </p>
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#faf8fc] border border-[#321537]/12 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={gw.enabled}
                        onChange={(e) =>
                          updateGw(idx, { enabled: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#823690]"
                      />
                      <span>{gw.enabled ? "مفعلة للعملاء" : "معطلة"}</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#321537] mb-1">
                        بيئة التشغيل
                      </label>
                      <select
                        value={gw.mode}
                        onChange={(e) =>
                          updateGw(idx, {
                            mode: e.target.value as "sandbox" | "live",
                          })
                        }
                        className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-xs font-semibold bg-white"
                      >
                        <option value="sandbox">وضع التجربة (للاختبار)</option>
                        <option value="live">التشغيل الفعلي (مباشر)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#321537] mb-1">
                        معرّف التاجر (Merchant Code)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={gw.merchantCode}
                        onChange={(e) =>
                          updateGw(idx, { merchantCode: e.target.value })
                        }
                        placeholder="merchant_code"
                        className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#321537] mb-1">
                        المفتاح العام (Public / Publishable Key)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={gw.publicKey}
                        onChange={(e) =>
                          updateGw(idx, { publicKey: e.target.value })
                        }
                        placeholder="pk_test_... / pk_live_..."
                        className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#321537] mb-1">
                        المفتاح السري (Secret Key / API Token)
                      </label>
                      <div className="relative">
                        <input
                          type={reveal ? "text" : "password"}
                          dir="ltr"
                          value={gw.secretKey}
                          onChange={(e) =>
                            updateGw(idx, { secretKey: e.target.value })
                          }
                          placeholder="sk_test_... / sk_live_..."
                          className="w-full rounded-xl border border-[#321537]/15 ps-3 pe-9 py-2 text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowSecrets((p) => ({ ...p, [gw.id]: !p[gw.id] }))
                          }
                          className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[#6c5c71] cursor-pointer"
                        >
                          {reveal ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#321537] mb-1">
                        الاسم الظاهر (عربي)
                      </label>
                      <input
                        type="text"
                        value={gw.labelAr}
                        onChange={(e) => updateGw(idx, { labelAr: e.target.value })}
                        className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#321537] mb-1">
                        Display Name (EN)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={gw.labelEn}
                        onChange={(e) => updateGw(idx, { labelEn: e.target.value })}
                        className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#321537] mb-1">
                        الوصف المختصر (عربي)
                      </label>
                      <input
                        type="text"
                        value={gw.subAr}
                        onChange={(e) => updateGw(idx, { subAr: e.target.value })}
                        className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#321537] mb-1">
                        Subtitle (EN)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={gw.subEn}
                        onChange={(e) => updateGw(idx, { subEn: e.target.value })}
                        className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-[#321537] mb-1">
                        رابط إشعارات الدفع التلقائي (يُنسخ في حساب البوابة)
                      </label>
                      <input
                        type="text"
                        readOnly
                        dir="ltr"
                        value={`${API_BASE_URL}/payments/webhook/${gw.id}`}
                        onClick={(e) => e.currentTarget.select()}
                        className="w-full rounded-xl border border-[#321537]/15 bg-[#faf8fc] px-3 py-2 text-[11px] font-mono text-[#6c5c71]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#321537] text-[#f9cc10] text-sm font-bold hover:bg-[#491e52] shadow-md disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "جاري الحفظ..." : "حفظ إعدادات بوابات الدفع"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
