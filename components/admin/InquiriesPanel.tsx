"use client";

import { useMemo, useState } from "react";
import { Info, Mail, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/api";
import { buildWhatsAppUrl } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/BrandIcons";
import type { InquiryRecord } from "@/types";

interface InquiriesPanelProps {
  inquiries: InquiryRecord[];
  onUpdated: (item: InquiryRecord) => void;
  onDeleted: (id: number) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const STATUS_BADGE: Record<InquiryRecord["status"], string> = {
  new: "bg-[#f9cc10] text-[#321537]",
  read: "bg-slate-100 text-slate-700",
  replied: "bg-emerald-50 text-emerald-700",
  archived: "bg-slate-50 text-slate-400",
};

export function InquiriesPanel({
  inquiries,
  onUpdated,
  onDeleted,
  onNotify,
}: InquiriesPanelProps) {
  const [filter, setFilter] = useState<InquiryRecord["status"] | "all">("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const filtered = useMemo(
    () =>
      filter === "all"
        ? inquiries
        : inquiries.filter((i) => i.status === filter),
    [inquiries, filter]
  );

  const handleStatus = async (
    inq: InquiryRecord,
    status: InquiryRecord["status"]
  ) => {
    setBusyId(inq.id);
    try {
      const updated = await adminApi.updateInquiry(inq.id, status);
      onUpdated(updated);
      onNotify("تم تحديث حالة الرسالة.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر تحديث الرسالة.",
        true
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (inq: InquiryRecord) => {
    setBusyId(inq.id);
    try {
      await adminApi.deleteInquiry(inq.id);
      onDeleted(inq.id);
      setConfirmDeleteId(null);
      onNotify("تم حذف الرسالة.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حذف الرسالة.",
        true
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Info Banner explaining Contact Inbox source & reply channels */}
      <div className="rounded-2xl bg-gradient-to-l from-[#321537] to-[#471c4f] text-white p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#f9cc10] shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed text-white/90">
          <strong className="text-[#f9cc10]">مصدر هذه الرسائل:</strong> تصل هنا
          تلقائيًا جميع الرسائل التي يرسلها العملاء من{" "}
          <strong>نموذج التواصل في الموقع (/contact)</strong> وتُحفظ في قاعدة
          بيانات Laravel — ويمكنك الرد على أي عميل بضغطة واحدة عبر{" "}
          <strong>الواتساب</strong> أو <strong>البريد الإلكتروني</strong>.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 flex flex-wrap gap-2">
        {[
          { id: "all", label: "الكل" },
          { id: "new", label: "جديدة" },
          { id: "read", label: "مقروءة" },
          { id: "replied", label: "تم الرد" },
          { id: "archived", label: "مؤرشفة" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id as InquiryRecord["status"] | "all")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              filter === t.id
                ? "bg-[#321537] text-[#f9cc10]"
                : "bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((inq) => {
          const waUrl = buildWhatsAppUrl([
            `مرحبًا ${inq.name}، شكرًا لتواصلك مع لوا لتأجير السيارات.`,
            inq.subject ? `بخصوص: ${inq.subject}` : "",
          ]);
          const confirming = confirmDeleteId === inq.id;

          return (
            <article
              key={inq.id}
              className="rounded-2xl bg-white border border-[#321537]/10 p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-[#321537] text-base">
                      {inq.name}
                    </h3>
                    <p className="text-xs text-[#6c5c71]" dir="ltr">
                      {inq.phone} {inq.email ? `• ${inq.email}` : ""}
                    </p>
                  </div>

                  <select
                    disabled={busyId === inq.id}
                    value={inq.status}
                    onChange={(e) =>
                      void handleStatus(
                        inq,
                        e.target.value as InquiryRecord["status"]
                      )
                    }
                    className={`px-3 py-1 rounded-full text-xs font-bold border border-[#321537]/10 ${STATUS_BADGE[inq.status]}`}
                  >
                    <option value="new">جديدة</option>
                    <option value="read">مقروءة</option>
                    <option value="replied">تم الرد</option>
                    <option value="archived">مؤرشفة</option>
                  </select>
                </div>

                {inq.subject && (
                  <p className="text-xs font-bold text-[#823690]">
                    {inq.subject}
                  </p>
                )}

                <p className="text-sm text-[#231327] leading-relaxed bg-[#faf8fc] p-3.5 rounded-xl border border-[#321537]/6 whitespace-pre-line">
                  {inq.message}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#321537]/8">
                <div className="flex items-center gap-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#128c4a] text-white text-xs font-bold hover:bg-[#0f7a40]"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                    <span>رد عبر واتساب</span>
                  </a>
                  {inq.email && (
                    <a
                      href={`mailto:${inq.email}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f6f3f7] text-[#321537] text-xs font-bold hover:bg-[#ebe4ee]"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>بريد</span>
                    </a>
                  )}
                </div>

                {confirming ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={busyId === inq.id}
                      onClick={() => void handleDelete(inq)}
                      className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                    >
                      تأكيد الحذف
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === inq.id}
                    onClick={() => setConfirmDeleteId(inq.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="lg:col-span-2 rounded-2xl bg-white border border-[#321537]/10 py-14 text-center text-[#6c5c71]">
            لا توجد رسائل في هذا التصنيف.
          </div>
        )}
      </div>
    </div>
  );
}
