"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  ExternalLink,
  FileSearch,
  Globe,
  Languages,
  Loader2,
  Save,
  Search,
  Sparkles,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { DEFAULT_SEO, mergeSeoSettings } from "@/lib/seo";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type { SeoPageKey, SeoSettingsData } from "@/types";

interface SeoPanelProps {
  onSaved: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

type SeoSubTab = "global" | "pages" | "technical";

const PAGE_LABELS: Array<{ key: SeoPageKey; label: string; path: string }> = [
  { key: "home", label: "الرئيسية (Home)", path: "/" },
  { key: "fleet", label: "أسطولنا (Fleet)", path: "/fleet" },
  { key: "about", label: "من نحن (About)", path: "/about" },
  { key: "services", label: "خدماتنا (Services)", path: "/services" },
  { key: "booking", label: "الحجز المباشر (Booking)", path: "/booking" },
  { key: "compare", label: "مقارنة السيارات (Compare)", path: "/compare" },
  { key: "faq", label: "الأسئلة الشائعة (FAQ)", path: "/faq" },
  { key: "contact", label: "تواصل معنا (Contact)", path: "/contact" },
  { key: "privacy", label: "سياسة الخصوصية (Privacy)", path: "/privacy" },
  { key: "terms", label: "الشروط والأحكام (Terms)", path: "/terms" },
];

export function SeoPanel({ onSaved, onNotify }: SeoPanelProps) {
  const [subTab, setSubTab] = useState<SeoSubTab>("global");
  const [selectedPage, setSelectedPage] = useState<SeoPageKey>("home");
  const [seo, setSeo] = useState<SeoSettingsData>(DEFAULT_SEO);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((s) => {
        if (s.seo) {
          setSeo(mergeSeoSettings(s.seo as Partial<SeoSettingsData>));
        }
      })
      .catch(() => {
        onNotify("تعذر تحميل إعدادات السيو.", true);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAutoTranslateGlobal = async () => {
    setTranslating(true);
    try {
      const tr = await adminApi.translateTexts(
        [seo.global.defaultTitle, seo.global.defaultDescription],
        "ar",
        "en"
      );
      setSeo((prev) => ({
        ...prev,
        global: {
          ...prev.global,
          defaultTitleEn: tr[0] || prev.global.defaultTitleEn,
          defaultDescriptionEn: tr[1] || prev.global.defaultDescriptionEn,
        },
      }));
      onNotify("تمت ترجمة إعدادات السيو العامة للإنجليزية.");
    } catch {
      onNotify("تعذر إتمام الترجمة التلقائية.", true);
    } finally {
      setTranslating(false);
    }
  };

  const handleAutoTranslatePage = async () => {
    const entry = seo.pages[selectedPage];
    if (!entry) return;
    setTranslating(true);
    try {
      const tr = await adminApi.translateTexts(
        [entry.titleAr, entry.descriptionAr],
        "ar",
        "en"
      );
      setSeo((prev) => ({
        ...prev,
        pages: {
          ...prev.pages,
          [selectedPage]: {
            ...prev.pages[selectedPage],
            titleEn: tr[0] || prev.pages[selectedPage].titleEn,
            descriptionEn: tr[1] || prev.pages[selectedPage].descriptionEn,
          },
        },
      }));
      onNotify("تمت ترجمة بيانات سيو الصفحة للإنجليزية.");
    } catch {
      onNotify("تعذر إتمام الترجمة التلقائية.", true);
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings({ seo });
      onSaved();
      onNotify("تم حفظ إعدادات السيو (SEO) وتحديث الميتا تاجز وخريطة الموقع.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حفظ إعدادات السيو.",
        true
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-12 text-center text-sm text-[#6c5c71]">
        جاري تحميل إعدادات السيو...
      </div>
    );
  }

  const activePageMeta =
    PAGE_LABELS.find((p) => p.key === selectedPage) ?? PAGE_LABELS[0];
  const pageEntry = seo.pages[selectedPage];
  const previewTitle =
    pageEntry.titleAr || seo.global.defaultTitle;
  const previewDesc =
    pageEntry.descriptionAr || seo.global.defaultDescription;
  const previewUrl = `${seo.global.siteUrl.replace(/\/$/, "")}${
    activePageMeta.path === "/" ? "" : activePageMeta.path
  }`;

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {/* Sub-Tabs */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-3 flex flex-wrap gap-2">
        {[
          {
            id: "global",
            label: "الإعدادات العامة وأكواد التتبع",
            icon: Globe,
          },
          {
            id: "pages",
            label: "سيو الصفحات (عربي + إنجليزي)",
            icon: FileSearch,
          },
          {
            id: "technical",
            label: "السيو التقني و Sitemap & Schema",
            icon: Activity,
          },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as SeoSubTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                subTab === t.id
                  ? "bg-[#321537] text-[#f9cc10]"
                  : "bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: GLOBAL SEO & ANALYTICS */}
      {subTab === "global" && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-[#321537] text-base">
                  الإعدادات العامة لمحركات البحث (Global SEO)
                </h3>
                <p className="text-xs text-[#6c5c71]">
                  الرابط الأساسي Canonical وقالب العنوان والوصف الافتراضي والكلمات المفتاحية.
                </p>
              </div>
              <button
                type="button"
                disabled={translating}
                onClick={() => void handleAutoTranslateGlobal()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#823690] text-white text-xs font-bold cursor-pointer"
              >
                {translating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Languages className="w-3.5 h-3.5 text-[#f9cc10]" />
                )}
                <span>ترجمة تلقائية للإنجليزي</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  الرابط الأساسي للموقع (Canonical Base URL)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={seo.global.siteUrl}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: { ...seo.global, siteUrl: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  قالب عنوان الصفحات (Title Template)
                </label>
                <input
                  type="text"
                  value={seo.global.titleTemplate}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: { ...seo.global, titleTemplate: e.target.value },
                    })
                  }
                  placeholder="%s | لوا لتأجير السيارات"
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  العنوان الافتراضي (عربي)
                </label>
                <input
                  type="text"
                  value={seo.global.defaultTitle}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: { ...seo.global, defaultTitle: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  Default Title (EN)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={seo.global.defaultTitleEn}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: { ...seo.global, defaultTitleEn: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  الوصف الافتراضي Meta Description (عربي)
                </label>
                <textarea
                  rows={2}
                  value={seo.global.defaultDescription}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: {
                        ...seo.global,
                        defaultDescription: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#321537]/15 p-2.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  Default Meta Description (EN)
                </label>
                <textarea
                  rows={2}
                  dir="ltr"
                  value={seo.global.defaultDescriptionEn}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: {
                        ...seo.global,
                        defaultDescriptionEn: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#321537]/15 p-2.5 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#321537] mb-1">
                الكلمات المفتاحية الافتراضية (سطر لكل كلمة/عبارة)
              </label>
              <textarea
                rows={3}
                value={seo.global.defaultKeywords.join("\n")}
                onChange={(e) =>
                  setSeo({
                    ...seo,
                    global: {
                      ...seo.global,
                      defaultKeywords: e.target.value
                        .split("\n")
                        .map((k) => k.trim())
                        .filter(Boolean),
                    },
                  })
                }
                className="w-full rounded-xl border border-[#321537]/15 p-2.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <ImageUploadField
                label="صورة المشاركة الافتراضية (OpenGraph 1200×630)"
                value={seo.global.ogImage}
                onChange={(url) =>
                  setSeo({
                    ...seo,
                    global: { ...seo.global, ogImage: url },
                  })
                }
                folder="site"
                compact
              />

              <label className="flex items-center gap-3 p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/12 cursor-pointer">
                <input
                  type="checkbox"
                  checked={seo.global.allowIndexing}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: { ...seo.global, allowIndexing: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-[#823690]"
                />
                <div>
                  <span className="block text-xs font-bold text-[#321537]">
                    السماح لجوجل ومحركات البحث بأرشفة الموقع (Index / Follow)
                  </span>
                  <span className="block text-[11px] text-[#6c5c71]">
                    إغلاقه يمنع الأرشفة مؤقتًا عبر robots.txt و meta robots.
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Analytics, Webmaster Verification & Schema Details */}
          <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
            <h3 className="font-bold text-[#321537] text-base">
              أكواد التحقق والتتبع وبيانات Schema.org
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  Google Search Console Verification
                </label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="google-site-verification token"
                  value={seo.global.googleVerification}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: {
                        ...seo.global,
                        googleVerification: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  Google Analytics 4 (GA4 ID)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="G-XXXXXXXXXX"
                  value={seo.global.ga4Id}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: { ...seo.global, ga4Id: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  Google Tag Manager (GTM ID)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="GTM-XXXXXXX"
                  value={seo.global.gtmId}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: { ...seo.global, gtmId: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  Meta / Facebook Pixel ID
                </label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="123456789012345"
                  value={seo.global.metaPixelId}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: { ...seo.global, metaPixelId: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  نطاق الأسعار في Schema.org
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={seo.global.priceRange}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: { ...seo.global, priceRange: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  ساعات العمل في Schema.org
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={seo.global.openingHours}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      global: { ...seo.global, openingHours: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PER-PAGE SEO + GOOGLE SERP PREVIEW */}
      {subTab === "pages" && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {PAGE_LABELS.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setSelectedPage(p.key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      selectedPage === p.key
                        ? "bg-[#321537] text-[#f9cc10]"
                        : "bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={translating}
                onClick={() => void handleAutoTranslatePage()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#823690] text-white text-xs font-bold cursor-pointer"
              >
                {translating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Languages className="w-3.5 h-3.5 text-[#f9cc10]" />
                )}
                <span>ترجمة تلقائية للإنجليزي</span>
              </button>
            </div>

            {/* Live Google SERP Preview Card */}
            <div className="p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/10 space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#823690]">
                <Search className="w-3.5 h-3.5" />
                <span>معاينة نتيجة البحث في جوجل (Google SERP Preview)</span>
              </p>
              <p className="text-xs text-emerald-700 font-mono truncate" dir="ltr">
                {previewUrl}
              </p>
              <p className="text-base sm:text-lg font-bold text-[#1a0dab] leading-snug">
                {previewTitle}
              </p>
              <p className="text-xs text-[#4d5156] leading-relaxed">
                {previewDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-[#321537] mb-1">
                  <span>عنوان الصفحة Meta Title (عربي)</span>
                  <span
                    className={
                      pageEntry.titleAr.length > 65
                        ? "text-amber-600"
                        : "text-emerald-600"
                    }
                  >
                    {pageEntry.titleAr.length} حرف
                  </span>
                </div>
                <input
                  type="text"
                  value={pageEntry.titleAr}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      pages: {
                        ...seo.pages,
                        [selectedPage]: {
                          ...pageEntry,
                          titleAr: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-[#321537] mb-1">
                  <span>Meta Title (EN)</span>
                  <span className="text-[#6c5c71]">
                    {pageEntry.titleEn.length} chars
                  </span>
                </div>
                <input
                  type="text"
                  dir="ltr"
                  value={pageEntry.titleEn}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      pages: {
                        ...seo.pages,
                        [selectedPage]: {
                          ...pageEntry,
                          titleEn: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-[#321537] mb-1">
                  <span>وصف الصفحة Meta Description (عربي)</span>
                  <span
                    className={
                      pageEntry.descriptionAr.length > 165
                        ? "text-amber-600"
                        : "text-emerald-600"
                    }
                  >
                    {pageEntry.descriptionAr.length} حرف
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={pageEntry.descriptionAr}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      pages: {
                        ...seo.pages,
                        [selectedPage]: {
                          ...pageEntry,
                          descriptionAr: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#321537]/15 p-2.5 text-xs"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-[#321537] mb-1">
                  <span>Meta Description (EN)</span>
                  <span className="text-[#6c5c71]">
                    {pageEntry.descriptionEn.length} chars
                  </span>
                </div>
                <textarea
                  rows={3}
                  dir="ltr"
                  value={pageEntry.descriptionEn}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      pages: {
                        ...seo.pages,
                        [selectedPage]: {
                          ...pageEntry,
                          descriptionEn: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#321537]/15 p-2.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  الكلمات المفتاحية (مفصولة بفاصلة)
                </label>
                <input
                  type="text"
                  value={pageEntry.keywords}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      pages: {
                        ...seo.pages,
                        [selectedPage]: {
                          ...pageEntry,
                          keywords: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-xs"
                />
              </div>

              <label className="flex items-center gap-3 p-3 rounded-xl bg-[#faf8fc] border border-[#321537]/10 cursor-pointer self-end">
                <input
                  type="checkbox"
                  checked={pageEntry.noIndex}
                  onChange={(e) =>
                    setSeo({
                      ...seo,
                      pages: {
                        ...seo.pages,
                        [selectedPage]: {
                          ...pageEntry,
                          noIndex: e.target.checked,
                        },
                      },
                    })
                  }
                  className="w-4 h-4 accent-[#823690]"
                />
                <span className="text-xs font-bold text-[#321537]">
                  استبعاد هذه الصفحة من الأرشفة (NoIndex)
                </span>
              </label>
            </div>

            <ImageUploadField
              label="صورة المشاركة المخصصة لهذه الصفحة (OG Image)"
              value={pageEntry.ogImage}
              onChange={(url) =>
                setSeo({
                  ...seo,
                  pages: {
                    ...seo.pages,
                    [selectedPage]: { ...pageEntry, ogImage: url },
                  },
                })
              }
              folder="site"
              compact
            />
          </div>
        </div>
      )}

      {/* TAB 3: TECHNICAL SEO STATUS */}
      {subTab === "technical" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-l from-[#321537] to-[#471c4f] text-white p-5 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#f9cc10] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs leading-relaxed">
              <p className="font-bold text-sm text-[#f9cc10]">
                منظومة السيو التقني (Technical SEO) مفعلة تلقائيًا بالكامل
              </p>
              <p className="text-white/85">
                أي سيارة أو صفحة تضيفها أو تعدلها من الداش بورد تُحدّث تلقائيًا
                في خريطة الموقع (sitemap.xml) وفي البيانات المهيكلة (JSON-LD
                Schema) لمحركات البحث.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: "خريطة الموقع الديناميكية (sitemap.xml)",
                desc: "تتضمن جميع الصفحات + جميع السيارات المضافة من الداش بورد تلقائيًا.",
                href: "/sitemap.xml",
              },
              {
                title: "ملف robots.txt",
                desc: "يسمح بأرشفة الصفحات العامة ويمنع أرشفة /admin و/api تلقائيًا.",
                href: "/robots.txt",
              },
              {
                title: "AutoRental Schema (JSON-LD)",
                desc: "يعرّف شركة لوا لتأجير السيارات والمدن والهاتف والحسابات الرسمية لجوجل.",
              },
              {
                title: "Car + AggregateRating Schema",
                desc: "يعرض السعر بالريال وتقييمات العملاء (النجوم) لكل سيارة في نتائج جوجل.",
              },
              {
                title: "FAQPage Schema (JSON-LD)",
                desc: "يجعل الأسئلة الشائعة تظهر كأسئلة منسدلة مباشرة في بحث جوجل.",
              },
              {
                title: "Canonical URLs + OpenGraph",
                desc: "روابط Canonical نظيفة لكل صفحة وسيارة مع صور معاينة احترافية للواتساب ومنصات التواصل.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white border border-[#321537]/10 p-5 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="font-bold text-sm text-[#321537] inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{item.title}</span>
                  </p>
                  <p className="text-xs text-[#6c5c71] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                {item.href && (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#f6f3f7] text-[#321537] text-xs font-bold shrink-0 hover:bg-[#ebe4ee]"
                  >
                    <span>فتح</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#321537] text-[#f9cc10] text-sm font-bold hover:bg-[#491e52] shadow-md disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "جاري الحفظ..." : "حفظ إعدادات السيو"}</span>
        </button>
      </div>
    </form>
  );
}
