"use client";

import { useEffect, useState } from "react";
import {
  FileText,
  Home,
  Languages,
  Loader2,
  Phone,
  Save,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type {
  AboutCmsData,
  AboutPageCmsData,
  ContactPageCmsData,
  CoreValueItem,
  FooterCmsData,
  HeroCmsData,
  SiteContact,
  SiteSocialLink,
} from "@/types";

interface PagesCmsPanelProps {
  onSaved: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

type PageTab = "about" | "contact" | "home";

export function PagesCmsPanel({ onSaved, onNotify }: PagesCmsPanelProps) {
  const [subTab, setSubTab] = useState<PageTab>("about");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);

  const [aboutPage, setAboutPage] = useState<AboutPageCmsData | null>(null);
  const [about, setAbout] = useState<AboutCmsData | null>(null);
  const [values, setValues] = useState<CoreValueItem[]>([]);
  const [contactPage, setContactPage] = useState<ContactPageCmsData | null>(null);
  const [contact, setContact] = useState<SiteContact | null>(null);
  const [social, setSocial] = useState<SiteSocialLink[]>([]);
  const [hero, setHero] = useState<HeroCmsData | null>(null);
  const [footer, setFooter] = useState<FooterCmsData | null>(null);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((s) => {
        if (s.about_page) setAboutPage(s.about_page as AboutPageCmsData);
        if (s.about) setAbout(s.about as AboutCmsData);
        if (Array.isArray(s.values)) setValues(s.values as CoreValueItem[]);
        if (s.contact_page) setContactPage(s.contact_page as ContactPageCmsData);
        if (s.contact) setContact(s.contact as SiteContact);
        if (Array.isArray(s.social)) setSocial(s.social as SiteSocialLink[]);
        if (s.hero) setHero(s.hero as HeroCmsData);
        if (s.footer) setFooter(s.footer as FooterCmsData);
      })
      .catch(() => {
        onNotify("تعذر تحميل محتوى الصفحات.", true);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAutoTranslateTab = async (targetTab: PageTab) => {
    setTranslating(true);
    try {
      if (targetTab === "about" && aboutPage && about) {
        const inputs = [
          aboutPage.heroEyebrow,
          aboutPage.heroTitle,
          aboutPage.heroDescription,
          aboutPage.citiesEyebrow,
          aboutPage.citiesTitle,
          about.eyebrow,
          about.titleLine1,
          about.titleLine2,
          about.text,
          about.visionTitle,
          about.visionText,
          about.missionTitle,
          about.missionText,
          ...values.flatMap((v) => [v.title, v.text]),
          ...aboutPage.highlights.flatMap((h) => [h.suffix, h.label]),
          ...aboutPage.pillars.flatMap((p) => [p.title, p.text]),
        ];
        const tr = await adminApi.translateTexts(inputs, "ar", "en");
        let idx = 0;
        const nextAboutPage: AboutPageCmsData = {
          ...aboutPage,
          heroEyebrowEn: tr[idx++] || aboutPage.heroEyebrowEn,
          heroTitleEn: tr[idx++] || aboutPage.heroTitleEn,
          heroDescriptionEn: tr[idx++] || aboutPage.heroDescriptionEn,
          citiesEyebrowEn: tr[idx++] || aboutPage.citiesEyebrowEn,
          citiesTitleEn: tr[idx++] || aboutPage.citiesTitleEn,
          highlights: aboutPage.highlights.map((h) => ({ ...h })),
          pillars: aboutPage.pillars.map((p) => ({ ...p })),
        };
        const nextAbout: AboutCmsData = {
          ...about,
          eyebrowEn: tr[idx++] || about.eyebrowEn,
          titleLine1En: tr[idx++] || about.titleLine1En,
          titleLine2En: tr[idx++] || about.titleLine2En,
          textEn: tr[idx++] || about.textEn,
          visionTitleEn: tr[idx++] || about.visionTitleEn,
          visionTextEn: tr[idx++] || about.visionTextEn,
          missionTitleEn: tr[idx++] || about.missionTitleEn,
          missionTextEn: tr[idx++] || about.missionTextEn,
        };
        const nextValues = values.map((v) => ({
          ...v,
          titleEn: tr[idx++] || v.titleEn,
          textEn: tr[idx++] || v.textEn,
        }));
        nextAboutPage.highlights = nextAboutPage.highlights.map((h) => ({
          ...h,
          suffixEn: tr[idx++] || h.suffixEn,
          labelEn: tr[idx++] || h.labelEn,
        }));
        nextAboutPage.pillars = nextAboutPage.pillars.map((p) => ({
          ...p,
          titleEn: tr[idx++] || p.titleEn,
          textEn: tr[idx++] || p.textEn,
        }));
        setAboutPage(nextAboutPage);
        setAbout(nextAbout);
        setValues(nextValues);
      } else if (targetTab === "contact" && contactPage && contact) {
        const tr = await adminApi.translateTexts(
          [
            contactPage.heroEyebrow,
            contactPage.heroTitle,
            contactPage.heroDescription,
            contactPage.channelsEyebrow,
            contactPage.channelsTitle,
            contactPage.formTitle,
            contactPage.formSubtitle,
            contact.hours,
            contact.hq,
          ],
          "ar",
          "en"
        );
        setContactPage({
          ...contactPage,
          heroEyebrowEn: tr[0] || contactPage.heroEyebrowEn,
          heroTitleEn: tr[1] || contactPage.heroTitleEn,
          heroDescriptionEn: tr[2] || contactPage.heroDescriptionEn,
          channelsEyebrowEn: tr[3] || contactPage.channelsEyebrowEn,
          channelsTitleEn: tr[4] || contactPage.channelsTitleEn,
          formTitleEn: tr[5] || contactPage.formTitleEn,
          formSubtitleEn: tr[6] || contactPage.formSubtitleEn,
        });
        setContact({
          ...contact,
          hoursEn: tr[7] || contact.hoursEn,
          hqEn: tr[8] || contact.hqEn,
        });
      } else if (targetTab === "home" && hero && footer) {
        const inputs = [
          hero.eyebrow,
          hero.titleLine1,
          hero.titleLine2,
          hero.subtitle,
          ...hero.pills,
          footer.aboutText,
          footer.ctaBadge,
          footer.ctaTitle,
          footer.ctaSubtitle,
        ];
        const tr = await adminApi.translateTexts(inputs, "ar", "en");
        let idx = 0;
        const hEyebrow = tr[idx++] || hero.eyebrowEn;
        const hT1 = tr[idx++] || hero.titleLine1En;
        const hT2 = tr[idx++] || hero.titleLine2En;
        const hSub = tr[idx++] || hero.subtitleEn;
        const hPills = hero.pills.map((p, i) => tr[idx++] || hero.pillsEn[i] || p);
        setHero({
          ...hero,
          eyebrowEn: hEyebrow,
          titleLine1En: hT1,
          titleLine2En: hT2,
          subtitleEn: hSub,
          pillsEn: hPills,
        });
        setFooter({
          ...footer,
          aboutTextEn: tr[idx++] || footer.aboutTextEn,
          ctaBadgeEn: tr[idx++] || footer.ctaBadgeEn,
          ctaTitleEn: tr[idx++] || footer.ctaTitleEn,
          ctaSubtitleEn: tr[idx++] || footer.ctaSubtitleEn,
        });
      }
      onNotify("تمت الترجمة التلقائية إلى الإنجليزية بنجاح.");
    } catch {
      onNotify("تعذر إتمام الترجمة التلقائية حاليًا.", true);
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings({
        ...(aboutPage ? { about_page: aboutPage } : {}),
        ...(about ? { about } : {}),
        ...(values.length ? { values } : {}),
        ...(contactPage ? { contact_page: contactPage } : {}),
        ...(contact ? { contact } : {}),
        ...(social.length ? { social } : {}),
        ...(hero ? { hero } : {}),
        ...(footer ? { footer } : {}),
      });
      onSaved();
      onNotify("تم حفظ محتوى الصفحات بالعربية والإنجليزية ونشره على الموقع.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حفظ محتوى الصفحات.",
        true
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-12 text-center text-sm text-[#6c5c71]">
        جاري تحميل محتوى الصفحات...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {/* Top Sub-Tabs + Auto-Translate */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "about", label: "صفحة من نحن (AR / EN)", icon: FileText },
            { id: "contact", label: "صفحة تواصل معنا (AR / EN)", icon: Phone },
            { id: "home", label: "الواجهة الرئيسية والفوتر (AR / EN)", icon: Home },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id as PageTab)}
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

        <button
          type="button"
          disabled={translating}
          onClick={() => void handleAutoTranslateTab(subTab)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#823690] text-white text-xs font-bold hover:bg-[#6d2b79] transition-colors disabled:opacity-60 cursor-pointer"
        >
          {translating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Languages className="w-4 h-4 text-[#f9cc10]" />
          )}
          <span>
            {translating ? "جاري الترجمة..." : "ترجمة تلقائية للإنجليزي"}
          </span>
        </button>
      </div>

      {/* ABOUT PAGE TAB */}
      {subTab === "about" && aboutPage && about && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
            <h3 className="font-bold text-[#321537] text-base">
              بانر ومقدمة صفحة &ldquo;من نحن&rdquo; (عربي + إنجليزي)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="العنوان العلوي (عربي)"
                value={aboutPage.heroEyebrow}
                onChange={(e) =>
                  setAboutPage({ ...aboutPage, heroEyebrow: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Eyebrow (EN)"
                value={aboutPage.heroEyebrowEn}
                onChange={(e) =>
                  setAboutPage({ ...aboutPage, heroEyebrowEn: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="العنوان الرئيسي (عربي)"
                value={aboutPage.heroTitle}
                onChange={(e) =>
                  setAboutPage({ ...aboutPage, heroTitle: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Hero Title (EN)"
                value={aboutPage.heroTitleEn}
                onChange={(e) =>
                  setAboutPage({ ...aboutPage, heroTitleEn: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="الوصف (عربي)"
                value={aboutPage.heroDescription}
                onChange={(e) =>
                  setAboutPage({
                    ...aboutPage,
                    heroDescription: e.target.value,
                  })
                }
                className="rounded-xl border border-[#321537]/15 p-3 text-xs"
              />
              <textarea
                rows={2}
                dir="ltr"
                placeholder="Description (EN)"
                value={aboutPage.heroDescriptionEn}
                onChange={(e) =>
                  setAboutPage({
                    ...aboutPage,
                    heroDescriptionEn: e.target.value,
                  })
                }
                className="rounded-xl border border-[#321537]/15 p-3 text-xs"
              />
            </div>

            <ImageUploadField
              label="صورة خلفية صفحة من نحن"
              value={aboutPage.heroImage}
              onChange={(url) => setAboutPage({ ...aboutPage, heroImage: url })}
              folder="site"
              compact
            />
          </div>

          <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
            <h3 className="font-bold text-[#321537] text-base">
              القصة، الرؤية، الرسالة، والقيم الجوهرية (عربي + إنجليزي)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="عنوان القسم سطر 1 (عربي)"
                value={about.titleLine1}
                onChange={(e) =>
                  setAbout({ ...about, titleLine1: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Section Title Line 1 (EN)"
                value={about.titleLine1En}
                onChange={(e) =>
                  setAbout({ ...about, titleLine1En: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="عنوان القسم سطر 2 (عربي)"
                value={about.titleLine2}
                onChange={(e) =>
                  setAbout({ ...about, titleLine2: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Section Title Line 2 (EN)"
                value={about.titleLine2En}
                onChange={(e) =>
                  setAbout({ ...about, titleLine2En: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="نص من نحن (عربي)"
                value={about.text}
                onChange={(e) => setAbout({ ...about, text: e.target.value })}
                className="rounded-xl border border-[#321537]/15 p-3 text-xs"
              />
              <textarea
                rows={3}
                dir="ltr"
                placeholder="About Text (EN)"
                value={about.textEn}
                onChange={(e) => setAbout({ ...about, textEn: e.target.value })}
                className="rounded-xl border border-[#321537]/15 p-3 text-xs"
              />
              <textarea
                rows={2}
                placeholder="رؤيتنا (عربي)"
                value={about.visionText}
                onChange={(e) =>
                  setAbout({ ...about, visionText: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 p-3 text-xs"
              />
              <textarea
                rows={2}
                dir="ltr"
                placeholder="Our Vision (EN)"
                value={about.visionTextEn}
                onChange={(e) =>
                  setAbout({ ...about, visionTextEn: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 p-3 text-xs"
              />
              <textarea
                rows={2}
                placeholder="رسالتنا (عربي)"
                value={about.missionText}
                onChange={(e) =>
                  setAbout({ ...about, missionText: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 p-3 text-xs"
              />
              <textarea
                rows={2}
                dir="ltr"
                placeholder="Our Mission (EN)"
                value={about.missionTextEn}
                onChange={(e) =>
                  setAbout({ ...about, missionTextEn: e.target.value })
                }
                className="rounded-xl border border-[#321537]/15 p-3 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              {values.map((val, idx) => (
                <div
                  key={val.id}
                  className="p-3 rounded-xl bg-[#faf8fc] border border-[#321537]/10 space-y-2"
                >
                  <input
                    type="text"
                    placeholder="القيمة (عربي)"
                    value={val.title}
                    onChange={(e) =>
                      setValues((p) =>
                        p.map((v, i) =>
                          i === idx ? { ...v, title: e.target.value } : v
                        )
                      )
                    }
                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs font-bold"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Value Title (EN)"
                    value={val.titleEn}
                    onChange={(e) =>
                      setValues((p) =>
                        p.map((v, i) =>
                          i === idx ? { ...v, titleEn: e.target.value } : v
                        )
                      )
                    }
                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    placeholder="الوصف (عربي)"
                    value={val.text}
                    onChange={(e) =>
                      setValues((p) =>
                        p.map((v, i) =>
                          i === idx ? { ...v, text: e.target.value } : v
                        )
                      )
                    }
                    className="w-full rounded-lg border p-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    dir="ltr"
                    placeholder="Description (EN)"
                    value={val.textEn}
                    onChange={(e) =>
                      setValues((p) =>
                        p.map((v, i) =>
                          i === idx ? { ...v, textEn: e.target.value } : v
                        )
                      )
                    }
                    className="w-full rounded-lg border p-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
            <h3 className="font-bold text-[#321537] text-base">
              أرقام الإحصائيات وبطاقات المزايا الثلاث
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {aboutPage.highlights.map((h, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#faf8fc] border border-[#321537]/10 space-y-2"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={h.target}
                      onChange={(e) =>
                        setAboutPage({
                          ...aboutPage,
                          highlights: aboutPage.highlights.map((row, i) =>
                            i === idx
                              ? { ...row, target: Number(e.target.value) }
                              : row
                          ),
                        })
                      }
                      className="rounded-lg border px-2 py-1 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={h.suffix}
                      onChange={(e) =>
                        setAboutPage({
                          ...aboutPage,
                          highlights: aboutPage.highlights.map((row, i) =>
                            i === idx ? { ...row, suffix: e.target.value } : row
                          ),
                        })
                      }
                      placeholder="لاحقة عربي"
                      className="rounded-lg border px-2 py-1 text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    value={h.label}
                    onChange={(e) =>
                      setAboutPage({
                        ...aboutPage,
                        highlights: aboutPage.highlights.map((row, i) =>
                          i === idx ? { ...row, label: e.target.value } : row
                        ),
                      })
                    }
                    placeholder="النص (عربي)"
                    className="w-full rounded-lg border px-2 py-1 text-xs"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={h.labelEn}
                    onChange={(e) =>
                      setAboutPage({
                        ...aboutPage,
                        highlights: aboutPage.highlights.map((row, i) =>
                          i === idx ? { ...row, labelEn: e.target.value } : row
                        ),
                      })
                    }
                    placeholder="Label (EN)"
                    className="w-full rounded-lg border px-2 py-1 text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {aboutPage.pillars.map((p, idx) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-[#faf8fc] border border-[#321537]/10 space-y-2"
                >
                  <input
                    type="text"
                    value={p.title}
                    onChange={(e) =>
                      setAboutPage({
                        ...aboutPage,
                        pillars: aboutPage.pillars.map((row, i) =>
                          i === idx ? { ...row, title: e.target.value } : row
                        ),
                      })
                    }
                    placeholder="عنوان الميزة (عربي)"
                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs font-bold"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={p.titleEn}
                    onChange={(e) =>
                      setAboutPage({
                        ...aboutPage,
                        pillars: aboutPage.pillars.map((row, i) =>
                          i === idx ? { ...row, titleEn: e.target.value } : row
                        ),
                      })
                    }
                    placeholder="Pillar Title (EN)"
                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={p.text}
                    onChange={(e) =>
                      setAboutPage({
                        ...aboutPage,
                        pillars: aboutPage.pillars.map((row, i) =>
                          i === idx ? { ...row, text: e.target.value } : row
                        ),
                      })
                    }
                    placeholder="التفاصيل (عربي)"
                    className="w-full rounded-lg border p-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    dir="ltr"
                    value={p.textEn}
                    onChange={(e) =>
                      setAboutPage({
                        ...aboutPage,
                        pillars: aboutPage.pillars.map((row, i) =>
                          i === idx ? { ...row, textEn: e.target.value } : row
                        ),
                      })
                    }
                    placeholder="Details (EN)"
                    className="w-full rounded-lg border p-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CONTACT PAGE TAB */}
      {subTab === "contact" && contactPage && contact && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
            <h3 className="font-bold text-[#321537] text-base">
              نصوص صفحة &ldquo;تواصل معنا&rdquo; (عربي + إنجليزي)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="العنوان الرئيسي (عربي)"
                value={contactPage.heroTitle}
                onChange={(e) =>
                  setContactPage({ ...contactPage, heroTitle: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Hero Title (EN)"
                value={contactPage.heroTitleEn}
                onChange={(e) =>
                  setContactPage({
                    ...contactPage,
                    heroTitleEn: e.target.value,
                  })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="وصف الصفحة (عربي)"
                value={contactPage.heroDescription}
                onChange={(e) =>
                  setContactPage({
                    ...contactPage,
                    heroDescription: e.target.value,
                  })
                }
                className="rounded-xl border p-3 text-xs"
              />
              <textarea
                rows={2}
                dir="ltr"
                placeholder="Page Description (EN)"
                value={contactPage.heroDescriptionEn}
                onChange={(e) =>
                  setContactPage({
                    ...contactPage,
                    heroDescriptionEn: e.target.value,
                  })
                }
                className="rounded-xl border p-3 text-xs"
              />
              <input
                type="text"
                placeholder="عنوان بطاقة القنوات (عربي)"
                value={contactPage.channelsTitle}
                onChange={(e) =>
                  setContactPage({
                    ...contactPage,
                    channelsTitle: e.target.value,
                  })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Channels Card Title (EN)"
                value={contactPage.channelsTitleEn}
                onChange={(e) =>
                  setContactPage({
                    ...contactPage,
                    channelsTitleEn: e.target.value,
                  })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="عنوان نموذج الرسالة (عربي)"
                value={contactPage.formTitle}
                onChange={(e) =>
                  setContactPage({ ...contactPage, formTitle: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Form Title (EN)"
                value={contactPage.formTitleEn}
                onChange={(e) =>
                  setContactPage({
                    ...contactPage,
                    formTitleEn: e.target.value,
                  })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="وصف نموذج الرسالة (عربي)"
                value={contactPage.formSubtitle}
                onChange={(e) =>
                  setContactPage({
                    ...contactPage,
                    formSubtitle: e.target.value,
                  })
                }
                className="rounded-xl border px-3 py-2 text-xs"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Form Subtitle (EN)"
                value={contactPage.formSubtitleEn}
                onChange={(e) =>
                  setContactPage({
                    ...contactPage,
                    formSubtitleEn: e.target.value,
                  })
                }
                className="rounded-xl border px-3 py-2 text-xs"
              />
            </div>

            <ImageUploadField
              label="صورة خلفية صفحة تواصل معنا"
              value={contactPage.heroImage}
              onChange={(url) =>
                setContactPage({ ...contactPage, heroImage: url })
              }
              folder="site"
              compact
            />
          </div>

          <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
            <h3 className="font-bold text-[#321537] text-base">
              أرقام التواصل وساعات العمل وحسابات السوشيال
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                dir="ltr"
                placeholder="WhatsApp (966582925555)"
                value={contact.whatsapp}
                onChange={(e) =>
                  setContact({ ...contact, whatsapp: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Phone Display (+966 58 292 5555)"
                value={contact.phoneDisplay}
                onChange={(e) =>
                  setContact({ ...contact, phoneDisplay: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="email"
                dir="ltr"
                placeholder="Email"
                value={contact.email}
                onChange={(e) =>
                  setContact({ ...contact, email: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="tel:+966..."
                value={contact.phoneHref}
                onChange={(e) =>
                  setContact({ ...contact, phoneHref: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="ساعات العمل (عربي)"
                value={contact.hours}
                onChange={(e) =>
                  setContact({ ...contact, hours: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-xs"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Working Hours (EN)"
                value={contact.hoursEn}
                onChange={(e) =>
                  setContact({ ...contact, hoursEn: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {social.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-[#faf8fc] border space-y-1.5"
                >
                  <span className="text-xs font-bold text-[#823690]">
                    {item.name} ({item.nameEn})
                  </span>
                  <input
                    type="url"
                    dir="ltr"
                    value={item.href}
                    onChange={(e) =>
                      setSocial((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, href: e.target.value } : s
                        )
                      )
                    }
                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* HOME HERO & FOOTER TAB */}
      {subTab === "home" && hero && footer && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
            <h3 className="font-bold text-[#321537] text-base">
              نصوص الواجهة الرئيسية (Hero) — عربي وإنجليزي
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="السطر 1 (عربي)"
                value={hero.titleLine1}
                onChange={(e) =>
                  setHero({ ...hero, titleLine1: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Headline 1 (EN)"
                value={hero.titleLine1En}
                onChange={(e) =>
                  setHero({ ...hero, titleLine1En: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="السطر 2 (عربي)"
                value={hero.titleLine2}
                onChange={(e) =>
                  setHero({ ...hero, titleLine2: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Headline 2 (EN)"
                value={hero.titleLine2En}
                onChange={(e) =>
                  setHero({ ...hero, titleLine2En: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="النص الترحيبي (عربي)"
                value={hero.subtitle}
                onChange={(e) =>
                  setHero({ ...hero, subtitle: e.target.value })
                }
                className="rounded-xl border p-3 text-xs"
              />
              <textarea
                rows={2}
                dir="ltr"
                placeholder="Subtitle (EN)"
                value={hero.subtitleEn}
                onChange={(e) =>
                  setHero({ ...hero, subtitleEn: e.target.value })
                }
                className="rounded-xl border p-3 text-xs"
              />
              <textarea
                rows={3}
                placeholder="شرائح المميزات (عربي - سطر لكل شريحة)"
                value={hero.pills.join("\n")}
                onChange={(e) =>
                  setHero({ ...hero, pills: e.target.value.split("\n") })
                }
                className="rounded-xl border p-3 text-xs"
              />
              <textarea
                rows={3}
                dir="ltr"
                placeholder="Feature Pills (EN)"
                value={hero.pillsEn.join("\n")}
                onChange={(e) =>
                  setHero({ ...hero, pillsEn: e.target.value.split("\n") })
                }
                className="rounded-xl border p-3 text-xs"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
            <h3 className="font-bold text-[#321537] text-base">
              نصوص الفوتر وبطاقة الحجز — عربي وإنجليزي
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="عنوان بطاقة الحجز بالفوتر (عربي)"
                value={footer.ctaTitle}
                onChange={(e) =>
                  setFooter({ ...footer, ctaTitle: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Footer CTA Title (EN)"
                value={footer.ctaTitleEn}
                onChange={(e) =>
                  setFooter({ ...footer, ctaTitleEn: e.target.value })
                }
                className="rounded-xl border px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="وصف الشركة بالفوتر (عربي)"
                value={footer.aboutText}
                onChange={(e) =>
                  setFooter({ ...footer, aboutText: e.target.value })
                }
                className="rounded-xl border p-3 text-xs"
              />
              <textarea
                rows={2}
                dir="ltr"
                placeholder="Footer About Text (EN)"
                value={footer.aboutTextEn}
                onChange={(e) =>
                  setFooter({ ...footer, aboutTextEn: e.target.value })
                }
                className="rounded-xl border p-3 text-xs"
              />
            </div>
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
          <span>{saving ? "جاري الحفظ..." : "حفظ محتوى الصفحات ونشره"}</span>
        </button>
      </div>
    </form>
  );
}
