"use client";

import { useEffect, useState } from "react";
import {
  Edit3,
  Languages,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type { AdminServiceRecord, ServicesPageCmsData } from "@/types";

interface ServicesPanelProps {
  services: AdminServiceRecord[];
  onSaved: (item: AdminServiceRecord, isNew: boolean) => void;
  onDeleted: (id: number) => void;
  onPageSaved: () => void;
  onOpenPricingSettings?: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

interface StepDraft {
  titleAr: string;
  textAr: string;
  titleEn: string;
  textEn: string;
}

export function ServicesPanel({
  services,
  onSaved,
  onDeleted,
  onPageSaved,
  onOpenPricingSettings,
  onNotify,
}: ServicesPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminServiceRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);

  // Service Form State (AR + EN)
  const [title, setTitle] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [image, setImage] = useState("");
  const [detailsText, setDetailsText] = useState("");
  const [detailsEnText, setDetailsEnText] = useState("");
  const [includesText, setIncludesText] = useState("");
  const [includesEnText, setIncludesEnText] = useState("");
  const [steps, setSteps] = useState<StepDraft[]>([]);
  const [isActive, setIsActive] = useState(true);

  // Services Page Header (AR + EN)
  const [pageCfg, setPageCfg] = useState<ServicesPageCmsData | null>(null);
  const [savingPage, setSavingPage] = useState(false);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((s) => {
        if (s.services_page) {
          setPageCfg(s.services_page as ServicesPageCmsData);
        }
      })
      .catch(() => {});
  }, []);

  const openModal = (rec: AdminServiceRecord | null) => {
    setEditing(rec);
    if (rec) {
      setTitle(rec.ar.title);
      setTitleEn(rec.en.title);
      setSummary(rec.ar.summary);
      setSummaryEn(rec.en.summary);
      setImage(rec.ar.image);
      setDetailsText(rec.ar.details.join("\n"));
      setDetailsEnText(rec.en.details.join("\n"));
      setIncludesText(rec.ar.includes.join("\n"));
      setIncludesEnText(rec.en.includes.join("\n"));
      setSteps(
        rec.ar.steps.map((st, idx) => ({
          titleAr: st.title,
          textAr: st.text,
          titleEn: rec.en.steps[idx]?.title ?? "",
          textEn: rec.en.steps[idx]?.text ?? "",
        }))
      );
      setIsActive(rec.ar.isActive ?? true);
    } else {
      setTitle("");
      setTitleEn("");
      setSummary("");
      setSummaryEn("");
      setImage("/images/site/service-airport.webp");
      setDetailsText("");
      setDetailsEnText("");
      setIncludesText("");
      setIncludesEnText("");
      setSteps([
        { titleAr: "احجز بسهولة", textAr: "", titleEn: "", textEn: "" },
      ]);
      setIsActive(true);
    }
    setModalOpen(true);
  };

  const handleAutoTranslateService = async () => {
    setTranslating(true);
    try {
      const arDetails = detailsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const arIncludes = includesText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const all = [
        title,
        summary,
        ...arDetails,
        ...arIncludes,
        ...steps.flatMap((s) => [s.titleAr, s.textAr]),
      ];
      const tr = await adminApi.translateTexts(all, "ar", "en");
      let i = 0;
      setTitleEn(tr[i++] || titleEn);
      setSummaryEn(tr[i++] || summaryEn);
      setDetailsEnText(arDetails.map(() => tr[i++] || "").join("\n"));
      setIncludesEnText(arIncludes.map(() => tr[i++] || "").join("\n"));
      setSteps((prev) =>
        prev.map((st) => ({
          ...st,
          titleEn: tr[i++] || st.titleEn,
          textEn: tr[i++] || st.textEn,
        }))
      );
      onNotify("تمت ترجمة حقول الخدمة للإنجليزية بنجاح.");
    } catch {
      onNotify("تعذر إتمام الترجمة التلقائية.", true);
    } finally {
      setTranslating(false);
    }
  };

  const handleAutoTranslatePageHeader = async () => {
    if (!pageCfg) return;
    setTranslating(true);
    try {
      const tr = await adminApi.translateTexts(
        [
          pageCfg.heroEyebrow,
          pageCfg.heroTitle,
          pageCfg.heroDescription,
          pageCfg.citiesEyebrow,
          pageCfg.citiesTitle,
          pageCfg.citiesText,
          pageCfg.citiesHint,
        ],
        "ar",
        "en"
      );
      setPageCfg({
        ...pageCfg,
        heroEyebrowEn: tr[0] || pageCfg.heroEyebrowEn,
        heroTitleEn: tr[1] || pageCfg.heroTitleEn,
        heroDescriptionEn: tr[2] || pageCfg.heroDescriptionEn,
        citiesEyebrowEn: tr[3] || pageCfg.citiesEyebrowEn,
        citiesTitleEn: tr[4] || pageCfg.citiesTitleEn,
        citiesTextEn: tr[5] || pageCfg.citiesTextEn,
        citiesHintEn: tr[6] || pageCfg.citiesHintEn,
      });
      onNotify("تمت ترجمة نصوص صفحة الخدمات للإنجليزية.");
    } catch {
      onNotify("تعذر إتمام الترجمة التلقائية.", true);
    } finally {
      setTranslating(false);
    }
  };

  const handleSavePageHeader = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageCfg) return;
    setSavingPage(true);
    try {
      await adminApi.updateSettings({ services_page: pageCfg });
      onPageSaved();
      onNotify("تم حفظ نصوص صفحة الخدمات (عربي وإنجليزي).");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حفظ نصوص الصفحة.",
        true
      );
    } finally {
      setSavingPage(false);
    }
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

    let enTitle = titleEn.trim();
    let enSummary = summaryEn.trim();
    let detailsEn = detailsEnText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    let includesEn = includesEnText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const arSteps = steps
      .filter((s) => s.titleAr.trim() || s.textAr.trim())
      .map((s) => ({ title: s.titleAr.trim(), text: s.textAr.trim() }));
    let enSteps = steps
      .filter((s) => s.titleAr.trim() || s.textAr.trim())
      .map((s) => ({
        title: s.titleEn.trim() || s.titleAr.trim(),
        text: s.textEn.trim() || s.textAr.trim(),
      }));

    setSaving(true);
    try {
      // Auto-translate missing English fields transparently on Save
      if (!enTitle || !enSummary || detailsEn.length === 0) {
        const missingSrc = [
          !enTitle ? title : "",
          !enSummary ? summary : "",
          ...(detailsEn.length === 0 ? details : []),
          ...(includesEn.length === 0 ? includes : []),
        ];
        if (missingSrc.some(Boolean)) {
          try {
            const tr = await adminApi.translateTexts(missingSrc, "ar", "en");
            let idx = 0;
            const trTitle = tr[idx++];
            const trSummary = tr[idx++];
            if (!enTitle) enTitle = trTitle || title;
            if (!enSummary) enSummary = trSummary || summary;
            if (detailsEn.length === 0) {
              detailsEn = details.map((d) => tr[idx++] || d);
            }
            if (includesEn.length === 0) {
              includesEn = includes.map((inc) => tr[idx++] || inc);
            }
          } catch {
            // fallback gracefully
          }
        }
      }

      if (arSteps.length > 0 && steps.some((s) => s.titleAr && !s.titleEn)) {
        try {
          const stepSrc = steps.flatMap((s) => [s.titleAr, s.textAr]);
          const tr = await adminApi.translateTexts(stepSrc, "ar", "en");
          enSteps = steps
            .filter((s) => s.titleAr.trim() || s.textAr.trim())
            .map((s, idx) => ({
              title: s.titleEn.trim() || tr[idx * 2] || s.titleAr.trim(),
              text: s.textEn.trim() || tr[idx * 2 + 1] || s.textAr.trim(),
            }));
        } catch {
          // keep fallback
        }
      }

      const payload = {
        title: title.trim(),
        title_en: enTitle || title.trim(),
        summary: summary.trim(),
        summary_en: enSummary || summary.trim(),
        details: details.length ? details : [summary.trim()],
        details_en: detailsEn.length ? detailsEn : [enSummary || summary.trim()],
        includes,
        includes_en: includesEn.length ? includesEn : includes,
        steps: arSteps,
        steps_en: enSteps,
        image: image.trim(),
        alt: title.trim(),
        is_active: isActive,
      };

      const dbId = editing?.ar.dbId;
      const saved = dbId
        ? await adminApi.updateService(dbId, payload)
        : await adminApi.createService(payload);
      onSaved(saved, !dbId);
      setModalOpen(false);
      onNotify(dbId ? "تم تحديث الخدمة بالعربية والإنجليزية." : "تمت إضافة الخدمة الجديدة.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر حفظ الخدمة.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (rec: AdminServiceRecord) => {
    if (!rec.ar.dbId) return;
    try {
      await adminApi.deleteService(rec.ar.dbId);
      onDeleted(rec.ar.dbId);
      setConfirmDeleteId(null);
      onNotify("تم حذف الخدمة.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر حذف الخدمة.", true);
    }
  };

  return (
    <div className="space-y-5">
      {onOpenPricingSettings && (
        <div className="rounded-2xl bg-gradient-to-l from-[#321537] to-[#491e52] text-white p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs leading-relaxed">
            <p className="font-bold text-[#f9cc10] text-sm">
              تبحث عن «الخدمات الإضافية للحجز» أو «نسبة الضريبة VAT»؟
            </p>
            <p className="text-white/85">
              هذا القسم لإدارة البطاقات التعريفية في صفحة <bdi dir="ltr">/services</bdi>، أما الإضافات المدفوعة في صفحة الحجز (سائق، تأمين شامل، استقبال مطار...) والضريبة فتُدار من قسم «الدفع والضريبة والإضافات».
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPricingSettings}
            className="px-4 py-2 rounded-xl bg-[#f9cc10] text-[#321537] text-xs font-bold hover:bg-[#ffd83d] cursor-pointer shrink-0"
          >
            فتح إعدادات الضريبة والخدمات الإضافية
          </button>
        </div>
      )}

      {/* Services Page Header (AR + EN) */}
      {pageCfg && (
        <form
          onSubmit={handleSavePageHeader}
          className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-[#321537] text-sm">
                محتوى وبانر صفحة الخدمات (عربي + إنجليزي)
              </h3>
              <p className="text-xs text-[#6c5c71]">
                عدّل العنوان والوصف الظاهر أعلى صفحة /services باللغتين.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={translating}
                onClick={() => void handleAutoTranslatePageHeader()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#823690] text-white text-xs font-bold cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5 text-[#f9cc10]" />
                <span>ترجمة تلقائية</span>
              </button>
              <button
                type="submit"
                disabled={savingPage}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingPage ? "حفظ..." : "حفظ البانر"}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="عنوان الصفحة (عربي)"
              value={pageCfg.heroTitle}
              onChange={(e) =>
                setPageCfg({ ...pageCfg, heroTitle: e.target.value })
              }
              className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
            />
            <input
              type="text"
              dir="ltr"
              placeholder="Hero Title (EN)"
              value={pageCfg.heroTitleEn}
              onChange={(e) =>
                setPageCfg({ ...pageCfg, heroTitleEn: e.target.value })
              }
              className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="وصف الصفحة (عربي)"
              value={pageCfg.heroDescription}
              onChange={(e) =>
                setPageCfg({ ...pageCfg, heroDescription: e.target.value })
              }
              className="rounded-xl border border-[#321537]/15 p-2.5 text-xs"
            />
            <textarea
              rows={2}
              dir="ltr"
              placeholder="Hero Description (EN)"
              value={pageCfg.heroDescriptionEn}
              onChange={(e) =>
                setPageCfg({ ...pageCfg, heroDescriptionEn: e.target.value })
              }
              className="rounded-xl border border-[#321537]/15 p-2.5 text-xs"
            />
          </div>
        </form>
      )}

      {/* Services List Header */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#321537] text-sm">
            بطاقات خدمات لوا ({services.length})
          </h3>
          <p className="text-xs text-[#6c5c71]">
            تعديل شامل بالعربي والإنجليزي (المميزات، التفاصيل، خطوات الخدمة) مع ترجمة تلقائية.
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
        {services.map((srv) => {
          const dbId = srv.ar.dbId;
          const confirming = Boolean(dbId && confirmDeleteId === dbId);
          return (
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
                  <p className="text-xs text-[#823690] font-semibold mt-0.5" dir="ltr">
                    {srv.en.title}
                  </p>
                  <p className="text-xs text-[#6c5c71] mt-1">{srv.ar.summary}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#321537]/8">
                  <button
                    type="button"
                    onClick={() => openModal(srv)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#321537] text-white text-xs font-bold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#f9cc10]" />
                    <span>تعديل (AR / EN)</span>
                  </button>
                  {confirming ? (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => void handleDelete(srv)}
                        className="px-2.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                      >
                        تأكيد
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-2 rounded-xl bg-slate-100 text-xs cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => dbId && setConfirmDeleteId(dbId)}
                      className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                      title="حذف الخدمة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[300] bg-[#140818]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-3xl rounded-3xl bg-white p-6 space-y-4 shadow-2xl max-h-[calc(100dvh-28px)] overflow-y-auto"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#321537]/10 pb-3">
              <h3 className="text-lg font-bold text-[#321537]">
                {editing ? `تعديل خدمة: ${editing.ar.title}` : "إضافة خدمة جديدة"}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={translating}
                  onClick={() => void handleAutoTranslateService()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#823690] text-white text-xs font-bold cursor-pointer"
                >
                  {translating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Languages className="w-3.5 h-3.5 text-[#f9cc10]" />
                  )}
                  <span>ترجمة تلقائية للإنجليزي</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-9 h-9 rounded-full bg-[#f6f3f7] grid place-items-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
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
                  placeholder="تُترجم تلقائيًا لو تركتها فارغة"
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
              compact
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  التفاصيل (عربي — فقرة في كل سطر)
                </label>
                <textarea
                  rows={3}
                  value={detailsText}
                  onChange={(e) => setDetailsText(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  Details (EN — one paragraph per line)
                </label>
                <textarea
                  rows={3}
                  dir="ltr"
                  value={detailsEnText}
                  onChange={(e) => setDetailsEnText(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  تشمل الخدمة (عربي — نقطة في كل سطر)
                </label>
                <textarea
                  rows={3}
                  value={includesText}
                  onChange={(e) => setIncludesText(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  Includes (EN — one bullet per line)
                </label>
                <textarea
                  rows={3}
                  dir="ltr"
                  value={includesEnText}
                  onChange={(e) => setIncludesEnText(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 p-2.5 text-xs"
                />
              </div>
            </div>

            {/* Steps */}
            <div className="space-y-2.5 pt-2 border-t border-[#321537]/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#321537]">
                  خطوات الحصول على الخدمة ({steps.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSteps((p) => [
                      ...p,
                      { titleAr: "", textAr: "", titleEn: "", textEn: "" },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f6f3f7] text-[#321537] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة خطوة</span>
                </button>
              </div>
              {steps.map((st, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#faf8fc] border border-[#321537]/10 grid grid-cols-1 sm:grid-cols-2 gap-2"
                >
                  <input
                    type="text"
                    placeholder={`عنوان الخطوة ${idx + 1} (عربي)`}
                    value={st.titleAr}
                    onChange={(e) =>
                      setSteps((p) =>
                        p.map((row, i) =>
                          i === idx ? { ...row, titleAr: e.target.value } : row
                        )
                      )
                    }
                    className="rounded-lg border px-2.5 py-1.5 text-xs font-bold"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder={`Step ${idx + 1} Title (EN)`}
                    value={st.titleEn}
                    onChange={(e) =>
                      setSteps((p) =>
                        p.map((row, i) =>
                          i === idx ? { ...row, titleEn: e.target.value } : row
                        )
                      )
                    }
                    className="rounded-lg border px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="شرح الخطوة (عربي)"
                    value={st.textAr}
                    onChange={(e) =>
                      setSteps((p) =>
                        p.map((row, i) =>
                          i === idx ? { ...row, textAr: e.target.value } : row
                        )
                      )
                    }
                    className="rounded-lg border px-2.5 py-1.5 text-xs"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="Step Text (EN)"
                      value={st.textEn}
                      onChange={(e) =>
                        setSteps((p) =>
                          p.map((row, i) =>
                            i === idx ? { ...row, textEn: e.target.value } : row
                          )
                        )
                      }
                      className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSteps((p) => p.filter((_, i) => i !== idx))
                      }
                      className="px-2 rounded-lg bg-red-50 text-red-600 text-xs font-bold cursor-pointer"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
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
                {saving ? "جاري الحفظ والترجمة..." : "حفظ الخدمة"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
