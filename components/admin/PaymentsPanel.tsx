"use client";

import { useEffect, useState } from "react";
import { CreditCard, Eye, EyeOff, Info, Save } from "lucide-react";
import { adminApi } from "@/lib/api";
import type { PaymentGatewayConfig } from "@/types";

interface PaymentsPanelProps {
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

export function PaymentsPanel({ onSaved, onNotify }: PaymentsPanelProps) {
  const [gateways, setGateways] =
    useState<PaymentGatewayConfig[]>(DEFAULT_GATEWAYS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});

  useEffect(() => {
    adminApi
      .getSettings()
      .then((s) => {
        if (Array.isArray(s.payments) && s.payments.length > 0) {
          setGateways(s.payments as PaymentGatewayConfig[]);
        }
      })
      .catch(() => {
        onNotify("تعذر تحميل إعدادات بوابات الدفع.", true);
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

  const handleSave = async (e: React.FormEvent) => {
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
        جاري تحميل إعدادات بوابات الدفع...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {/* Architecture Explainer */}
      <div className="rounded-2xl bg-gradient-to-l from-[#321537] to-[#471c4f] text-white p-5 flex items-start gap-3.5">
        <Info className="w-5 h-5 text-[#f9cc10] shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs leading-relaxed">
          <p className="font-bold text-sm text-[#f9cc10]">
            ربط بوابات الدفع والتقسيط مباشرة من لوحة التحكم (في قاعدة البيانات — وليس ملف JSON)
          </p>
          <p className="text-white/85">
            تُحفظ مفاتيح الربط (Public Key / Secret Key / Merchant Code) وإعدادات
            التفعيل ووضع التشغيل (تجريبي Sandbox أو فعلي Live) في قاعدة بيانات
            Laravel، وتُخفى المفاتيح السرية تلقائيًا عن واجهة العميل، بينما ينعكس
            التفعيل/الإيقاف والنصوص فورًا على صفحة الحجز.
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
                    <option value="sandbox">وضع الاختبار (Sandbox)</option>
                    <option value="live">تشغيل فعلي (Live Production)</option>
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
  );
}
