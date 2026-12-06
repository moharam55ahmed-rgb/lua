"use client";

import { useState } from "react";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { adminApi } from "@/lib/api";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type { AdminServiceRecord } from "@/types";

interface ServicesPanelProps {
  services: AdminServiceRecord[];
  onSaved: (item: AdminServiceRecord, isNew: boolean) => void;
  onDeleted: (id: number) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function ServicesPanel({
  services,
  onSaved,
  onDeleted,
  onNotify,
}: ServicesPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminServiceRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [image, setImage] = useState("");
  const [detailsText, setDetailsText] = useState("");
  const [includesText, setIncludesText] = useState("");
  const [isActive, setIsActive] = useState(true);

  const openModal = (rec: AdminServiceRecord | null) => {
    setEditing(rec);
    if (rec) {
      setTitle(rec.ar.title);
      setTitleEn(rec.en.title);
      setSummary(rec.ar.summary);
      setSummaryEn(rec.en.summary);
      setImage(rec.ar.image);
      setDetailsText(rec.ar.details.join("\n"));
      setIncludesText(rec.ar.includes.join("\n"));
      setIsActive(rec.ar.isActive ?? true);
    } else {
      setTitle("");
      setTitleEn("");
      setSummary("");
      setSummaryEn("");
      setImage("/images/site/service-airport.webp");
      setDetailsText("");
      setIncludesText("");
      setIsActive(true);
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !image.trim()) {
      onNotify("يرجى تعبئة العنوان والملخص والصورة.", true);
      return;
    }

    const details = detailsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const includes = includesText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      title_en: titleEn.trim() || title.trim(),
      summary: summary.trim(),
      summary_en: summaryEn.trim() || summary.trim(),
      details: details.length ? details : [summary.trim()],
      details_en: editing?.en.details ?? (details.length ? details : [summary.trim()]),
      includes,
      includes_en: editing?.en.includes ?? includes,
      steps: editing?.ar.steps ?? [],
      steps_en: editing?.en.steps ?? [],
      image: image.trim(),
      alt: title.trim(),
      is_active: isActive,
    };

    setSaving(true);
    try {
      const dbId = editing?.ar.dbId;
      const saved = dbId
        ? await adminApi.updateService(dbId, payload)
        : await adminApi.createService(payload);
      onSaved(saved, !dbId);
      setModalOpen(false);
      onNotify(dbId ? "تم تحديث الخدمة بنجاح." : "تمت إضافة الخدمة الجديدة.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر حفظ الخدمة.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (rec: AdminServiceRecord) => {
    if (!rec.ar.dbId) return;
    if (!window.confirm(`حذف خدمة "${rec.ar.title}"؟`)) return;
    try {
      await adminApi.deleteService(rec.ar.dbId);
      onDeleted(rec.ar.dbId);
      onNotify("تم حذف الخدمة.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر حذف الخدمة.", true);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#321537] text-sm">
            خدمات لوا ({services.length})
          </h3>
          <p className="text-xs text-[#6c5c71]">
            تظهر في الصفحة الرئيسية وصفحة الخدمات والفوتر.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal(null)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة خدمة جديدة</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {services.map((srv) => (
          <article
            key={srv.ar.id}
            className="rounded-2xl bg-white border border-[#321537]/10 overflow-hidden shadow-xs flex flex-col sm:flex-row"
          >
            <div className="sm:w-44 h-44 sm:h-auto bg-[#321537] shrink-0 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={srv.ar.image}
                alt={srv.ar.alt}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-[#321537] text-base">
                    {srv.ar.title}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      srv.ar.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {srv.ar.isActive ? "مفعلة" : "مخفية"}
                  </span>
                </div>
                <p className="text-xs text-[#6c5c71] mt-1">{srv.ar.summary}</p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#321537]/8">
                <button
                  type="button"
                  onClick={() => openModal(srv)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#321537] text-white text-xs font-bold cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#f9cc10]" />
                  <span>تعديل الخدمة</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(srv)}
                  className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[300] bg-[#140818]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl rounded-3xl bg-white p-6 space-y-4 shadow-2xl max-h-[calc(100dvh-28px)] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#321537]/10 pb-3">
              <h3 className="text-lg font-bold text-[#321537]">
                {editing ? `تعديل: ${editing.ar.title}` : "إضافة خدمة جديدة"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#f6f3f7] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  عنوان الخدمة (عربي) *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  Title (EN)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  ملخص قصير (عربي) *
                </label>
                <input
                  type="text"
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  Summary (EN)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={summaryEn}
                  onChange={(e) => setSummaryEn(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <ImageUploadField
              label="صورة الخدمة *"
              value={image}
              onChange={setImage}
              folder="services"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  التفاصيل (فقرة في كل سطر)
                </label>
                <textarea
                  rows={4}
                  value={detailsText}
                  onChange={(e) => setDetailsText(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 p-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  تشمل الخدمة (نقطة في كل سطر)
                </label>
                <textarea
                  rows={4}
                  value={includesText}
                  onChange={(e) => setIncludesText(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 p-3 text-xs"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#321537] cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-[#823690]"
              />
              <span>إظهار الخدمة في الموقع</span>
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#321537]/10">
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
                className="px-5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
              >
                {saving ? "جاري الحفظ..." : "حفظ الخدمة"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
