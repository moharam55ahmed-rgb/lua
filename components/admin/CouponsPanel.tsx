"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Edit3,
  Plus,
  Sparkles,
  TicketPercent,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { buildWhatsAppUrl } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/BrandIcons";
import type { CouponRecord } from "@/types";

interface CouponsPanelProps {
  coupons: CouponRecord[];
  prefillCustomer?: {
    name: string;
    phone: string;
    email?: string | null;
  } | null;
  onClearPrefill?: () => void;
  onSaved: (coupon: CouponRecord, isNew: boolean) => void;
  onDeleted: (id: number) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function CouponsPanel({
  coupons,
  prefillCustomer,
  onClearPrefill,
  onSaved,
  onDeleted,
  onNotify,
}: CouponsPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CouponRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [discountValue, setDiscountValue] = useState<number>(15);
  const [maxDiscountAmount, setMaxDiscountAmount] = useState<string>("500");
  const [minOrderAmount, setMinOrderAmount] = useState<number>(0);
  const [maxUses, setMaxUses] = useState<string>("1");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [notes, setNotes] = useState("");

  const generateCode = (prefix = "LUA") => {
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}-${rand}`;
  };

  useEffect(() => {
    if (!prefillCustomer) return;
    setEditing(null);
    setCode(generateCode("VIP"));
    setTitle(`خصم ولاء خاص للعميل ${prefillCustomer.name}`);
    setDiscountType("percentage");
    setDiscountValue(15);
    setMaxDiscountAmount("1000");
    setMinOrderAmount(0);
    setMaxUses("3");
    setCustomerName(prefillCustomer.name || "");
    setCustomerPhone(prefillCustomer.phone || "");
    setCustomerEmail(prefillCustomer.email || "");
    setStartsAt("");
    setExpiresAt("");
    setIsActive(true);
    setNotes("ممنوح لعميل متكرر من لوحة التحليلات");
    setModalOpen(true);
    onClearPrefill?.();
  }, [prefillCustomer, onClearPrefill]);

  const openModal = (rec: CouponRecord | null) => {
    setEditing(rec);
    if (rec) {
      setCode(rec.code);
      setTitle(rec.title ?? "");
      setDiscountType(rec.discountType);
      setDiscountValue(rec.discountValue);
      setMaxDiscountAmount(
        rec.maxDiscountAmount != null ? String(rec.maxDiscountAmount) : ""
      );
      setMinOrderAmount(rec.minOrderAmount ?? 0);
      setMaxUses(rec.maxUses != null ? String(rec.maxUses) : "");
      setCustomerName(rec.customerName ?? "");
      setCustomerPhone(rec.customerPhone ?? "");
      setCustomerEmail(rec.customerEmail ?? "");
      setStartsAt(rec.startsAt ?? "");
      setExpiresAt(rec.expiresAt ?? "");
      setIsActive(rec.isActive);
      setNotes(rec.notes ?? "");
    } else {
      setCode(generateCode("LUA"));
      setTitle("");
      setDiscountType("percentage");
      setDiscountValue(10);
      setMaxDiscountAmount("500");
      setMinOrderAmount(0);
      setMaxUses("50");
      setCustomerName("");
      setCustomerPhone("");
      setCustomerEmail("");
      setStartsAt("");
      setExpiresAt("");
      setIsActive(true);
      setNotes("");
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      onNotify("يرجى إدخال كود الكوبون.", true);
      return;
    }
    setSaving(true);
    try {
      const payload = {
        code: code.trim().toUpperCase(),
        title: title.trim() || null,
        discount_type: discountType,
        discount_value: Number(discountValue) || 10,
        max_discount_amount:
          discountType === "percentage" && maxDiscountAmount.trim() !== ""
            ? Number(maxDiscountAmount)
            : null,
        min_order_amount: Number(minOrderAmount) || 0,
        max_uses: maxUses.trim() !== "" ? Number(maxUses) : null,
        customer_name: customerName.trim() || null,
        customer_phone: customerPhone.trim() || null,
        customer_email: customerEmail.trim() || null,
        starts_at: startsAt || null,
        expires_at: expiresAt || null,
        is_active: isActive,
        notes: notes.trim() || null,
      };

      const saved = editing
        ? await adminApi.updateCoupon(editing.id, payload)
        : await adminApi.createCoupon(payload);
      onSaved(saved, !editing);
      setModalOpen(false);
      onNotify(editing ? "تم تحديث الكوبون بنجاح." : "تم إنشاء كوبون الخصم بنجاح.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حفظ الكوبون.",
        true
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (c: CouponRecord) => {
    try {
      const updated = await adminApi.updateCoupon(c.id, {
        code: c.code,
        title: c.title,
        discount_type: c.discountType,
        discount_value: c.discountValue,
        max_discount_amount: c.maxDiscountAmount,
        min_order_amount: c.minOrderAmount,
        max_uses: c.maxUses,
        customer_name: c.customerName,
        customer_phone: c.customerPhone,
        customer_email: c.customerEmail,
        starts_at: c.startsAt,
        expires_at: c.expiresAt,
        is_active: !c.isActive,
        notes: c.notes,
      });
      onSaved(updated, false);
      onNotify(updated.isActive ? "تم تفعيل الكوبون." : "تم إيقاف الكوبون.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر تحديث حالة الكوبون.",
        true
      );
    }
  };

  const handleDelete = async (c: CouponRecord) => {
    try {
      await adminApi.deleteCoupon(c.id);
      onDeleted(c.id);
      setConfirmDeleteId(null);
      onNotify("تم حذف الكوبون.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر حذف الكوبون.", true);
    }
  };

  const copyCode = async (c: CouponRecord) => {
    try {
      await navigator.clipboard.writeText(c.code);
      setCopiedId(c.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-sm text-[#321537] flex items-center gap-2">
            <TicketPercent className="w-4 h-4 text-[#823690]" />
            <span>كوبونات الخصم ومكافآت العملاء المتكررين ({coupons.length})</span>
          </h2>
          <p className="text-xs text-[#6c5c71] mt-0.5">
            يمكنك إنشاء كوبون عام لجميع العملاء أو تخصيص كوبون برقم جوال عميل متكرر ليُطبق في صفحة الحجز.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal(null)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold hover:bg-[#491e52] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء كوبون خصم جديد</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-[#321537]/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm border-collapse">
            <thead>
              <tr className="bg-[#faf8fc] border-b border-[#321537]/10 text-[#321537] text-xs font-bold">
                <th className="text-start py-3.5 px-4">الكود</th>
                <th className="text-start py-3.5 px-4">قيمة الخصم</th>
                <th className="text-start py-3.5 px-4">العميل المستهدف</th>
                <th className="text-start py-3.5 px-4">الاستخدامات</th>
                <th className="text-start py-3.5 px-4">الصلاحية والحالة</th>
                <th className="text-start py-3.5 px-4">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#321537]/8">
              {coupons.map((c) => {
                const today = new Date().toISOString().slice(0, 10);
                const expired = Boolean(c.expiresAt && today > c.expiresAt);
                const exhausted = Boolean(
                  c.maxUses !== null && c.maxUses !== undefined && c.usedCount >= c.maxUses
                );

                const discountText =
                  c.discountType === "percentage"
                    ? `${c.discountValue}%${
                        c.maxDiscountAmount ? ` (حد أقصى ${c.maxDiscountAmount} ر.س)` : ""
                      }`
                    : `${c.discountValue} ر.س`;

                const waUrl = c.customerPhone
                  ? buildWhatsAppUrl(
                      [
                        `مرحبًا ${c.customerName || "عميلنا العزيز"}، تقديراً لثقتكم وولائكم مع لوا لتأجير السيارات 🚘`,
                        `يسعدنا إهدائكم كود خصم خاص: ${c.code}`,
                        `قيمة الخصم: ${discountText}`,
                        `استخدم الكود مباشرة في صفحة الحجز أو عند التواصل معنا.`,
                      ],
                      c.customerPhone
                    )
                  : null;

                return (
                  <tr key={c.id} className="hover:bg-[#faf8fc]/70">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          dir="ltr"
                          className="px-2.5 py-1 rounded-lg bg-[#321537] text-[#f9cc10] font-mono text-xs font-bold"
                        >
                          {c.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => void copyCode(c)}
                          title="نسخ الكود"
                          className="p-1.5 rounded-lg bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] cursor-pointer"
                        >
                          {copiedId === c.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      {c.title && (
                        <p className="text-[11px] text-[#6c5c71] mt-1">{c.title}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-extrabold text-[#823690] text-xs">
                        {discountText}
                      </p>
                      {c.minOrderAmount > 0 && (
                        <p className="text-[11px] text-[#6c5c71]">
                          أدنى طلب: {c.minOrderAmount} ر.س
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {c.customerPhone || c.customerName ? (
                        <div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-bold text-[10px]">
                            <UserCheck className="w-3 h-3" />
                            <span>{c.customerName || "عميل محدد"}</span>
                          </span>
                          <p className="text-[11px] text-[#6c5c71] mt-0.5" dir="ltr">
                            {c.customerPhone || c.customerEmail}
                          </p>
                        </div>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-bold">
                          كوبون عام للجميع
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-bold text-[#321537]" dir="ltr">
                      {c.usedCount} / {c.maxUses ?? "∞"}
                    </td>
                    <td className="py-3.5 px-4 text-xs space-y-1">
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(c)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                          !c.isActive
                            ? "bg-slate-100 text-slate-600"
                            : expired || exhausted
                            ? "bg-red-50 text-red-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {!c.isActive
                          ? "معطّل"
                          : expired
                          ? "منتهي الصلاحية"
                          : exhausted
                          ? "مستنفد"
                          : "فعّال"}
                      </button>
                      {(c.startsAt || c.expiresAt) && (
                        <p className="text-[10px] text-[#6c5c71]" dir="ltr">
                          {c.startsAt || "الآن"} → {c.expiresAt || "مفتوح"}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="إرسال الكوبون للعميل عبر واتساب"
                            className="p-2 rounded-lg bg-[#128c4a]/10 text-[#128c4a] hover:bg-[#128c4a] hover:text-white transition-colors"
                          >
                            <WhatsAppIcon className="w-4 h-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => openModal(c)}
                          title="تعديل"
                          className="p-2 rounded-lg bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === c.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void handleDelete(c)}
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
                            onClick={() => setConfirmDeleteId(c.id)}
                            title="حذف"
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

              {coupons.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#6c5c71]">
                    لا توجد كوبونات خصم حتى الآن.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Coupon Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[300] bg-[#140818]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl rounded-3xl bg-white p-6 space-y-4 shadow-2xl my-8"
          >
            <div className="flex items-center justify-between border-b border-[#321537]/10 pb-3">
              <h3 className="text-lg font-bold text-[#321537]">
                {editing ? `تعديل الكوبون ${editing.code}` : "إنشاء كوبون خصم جديد"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#f6f3f7] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  كود الخصم *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="LUA15"
                    className="flex-1 rounded-xl border border-[#321537]/15 px-3 py-2 font-mono uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => setCode(generateCode(customerPhone ? "VIP" : "LUA"))}
                    className="px-2.5 py-2 rounded-xl bg-[#f6f3f7] text-[#321537] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#823690]" />
                    <span>توليد</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  عنوان / وصف الكوبون
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: خصم ولاء العملاء المتكررين"
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  نوع الخصم
                </label>
                <select
                  value={discountType}
                  onChange={(e) =>
                    setDiscountType(e.target.value as "percentage" | "fixed")
                  }
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 bg-white"
                >
                  <option value="percentage">نسبة مئوية (%)</option>
                  <option value="fixed">مبلغ ثابت (ر.س)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  قيمة الخصم ({discountType === "percentage" ? "%" : "ر.س"}) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={discountType === "percentage" ? 100 : undefined}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2"
                />
              </div>

              {discountType === "percentage" && (
                <div>
                  <label className="block font-bold text-[#321537] mb-1">
                    الحد الأقصى للخصم (ر.س — اختياري)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={maxDiscountAmount}
                    onChange={(e) => setMaxDiscountAmount(e.target.value)}
                    placeholder="مثال: 500"
                    className="w-full rounded-xl border border-[#321537]/15 px-3 py-2"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  الحد الأدنى لقيمة الحجز (ر.س)
                </label>
                <input
                  type="number"
                  min={0}
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  أقصى عدد استخدامات (فارغ = مفتوح)
                </label>
                <input
                  type="number"
                  min={1}
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.target.value)}
                  placeholder="مثال: 3"
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  تاريخ البداية
                </label>
                <input
                  type="date"
                  dir="ltr"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  تاريخ الانتهاء
                </label>
                <input
                  type="date"
                  dir="ltr"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2"
                />
              </div>
            </div>

            {/* Customer Specific Targeting */}
            <div className="p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/10 space-y-3 text-xs">
              <p className="font-bold text-[#321537]">
                تخصيص لعميل متكرر (اختياري — اتركه فارغاً ليكون كوبوناً عاماً)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
                    اسم العميل
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="اسم العميل"
                    className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
                    رقم جوال العميل
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="05XXXXXXXX"
                    className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#6c5c71] mb-1">
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#321537] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-[#823690]"
                />
                <span>الكوبون مفعّل</span>
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#321537]/15 text-xs font-semibold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "جاري الحفظ..." : "حفظ الكوبون"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
