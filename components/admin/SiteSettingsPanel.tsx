"use client";

import { useEffect, useState } from "react";
import {
  FileText,
  Globe,
  KeyRound,
  LayoutTemplate,
  Phone,
  Save,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type {
  AboutCmsData,
  AdminUser,
  CoreValueItem,
  FooterCmsData,
  HeroCmsData,
  LegalCmsData,
  SiteAssets,
  SiteContact,
  SiteSocialLink,
} from "@/types";

interface SiteSettingsPanelProps {
  user: AdminUser;
  onUserUpdated: (user: AdminUser) => void;
  onSavedSettings: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

type SettingsTab = "identity" | "sections" | "contact" | "legal" | "account";

export function SiteSettingsPanel({
  user,
  onUserUpdated,
  onSavedSettings,
  onNotify,
}: SiteSettingsPanelProps) {
  const [tab, setTab] = useState<SettingsTab>("identity");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Settings groups state
  const [identity, setIdentity] = useState<{
    name: string;
    englishName: string;
    tagline: string;
    taglineEn: string;
    description: string;
    descriptionEn: string;
    url: string;
    linktree: string;
    assets: SiteAssets;
  }>({
    name: "",
    englishName: "",
    tagline: "",
    taglineEn: "",
    description: "",
    descriptionEn: "",
    url: "",
    linktree: "",
    assets: {
      logoHorizontal: "",
      logoSymbol: "",
      hero: "",
      about: "",
      mapDark: "",
      corporate: "",
    },
  });

  const [hero, setHero] = useState<HeroCmsData>({
    eyebrow: "",
    eyebrowEn: "",
    titleLine1: "",
    titleLine2: "",
    titleLine1En: "",
    titleLine2En: "",
    subtitle: "",
    subtitleEn: "",
    pills: [],
    pillsEn: [],
  });

  const [about, setAbout] = useState<AboutCmsData>({
    eyebrow: "",
    eyebrowEn: "",
    titleLine1: "",
    titleLine2: "",
    titleLine1En: "",
    titleLine2En: "",
    text: "",
    textEn: "",
    visionTitle: "",
    visionTitleEn: "",
    visionText: "",
    visionTextEn: "",
    missionTitle: "",
    missionTitleEn: "",
    missionText: "",
    missionTextEn: "",
  });

  const [values, setValues] = useState<CoreValueItem[]>([]);
  const [footer, setFooter] = useState<FooterCmsData>({
    aboutText: "",
    aboutTextEn: "",
    ctaBadge: "",
    ctaBadgeEn: "",
    ctaTitle: "",
    ctaTitleEn: "",
    ctaSubtitle: "",
    ctaSubtitleEn: "",
  });

  const [contact, setContact] = useState<SiteContact>({
    whatsapp: "",
    phoneDisplay: "",
    phoneHref: "",
    email: "",
    hours: "",
    hoursEn: "",
    hq: "",
    hqEn: "",
  });

  const [social, setSocial] = useState<SiteSocialLink[]>([]);
  const [legal, setLegal] = useState<LegalCmsData | null>(null);

  // Account State
  const [adminName, setAdminName] = useState(user.name);
  const [adminEmail, setAdminEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    adminApi
      .getSettings()
      .then((s) => {
        if (s.identity) setIdentity(s.identity as typeof identity);
        if (s.hero) setHero(s.hero as HeroCmsData);
        if (s.about) setAbout(s.about as AboutCmsData);
        if (Array.isArray(s.values)) setValues(s.values as CoreValueItem[]);
        if (s.footer) setFooter(s.footer as FooterCmsData);
        if (s.contact) setContact(s.contact as SiteContact);
        if (Array.isArray(s.social)) setSocial(s.social as SiteSocialLink[]);
        if (s.legal) setLegal(s.legal as LegalCmsData);
      })
      .catch(() => {
        onNotify("تعذر تحميل إعدادات الموقع.", true);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveAllSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings({
        identity,
        hero,
        about,
        values,
        footer,
        contact,
        social,
        ...(legal ? { legal } : {}),
      });
      onSavedSettings();
      onNotify("تم حفظ إعدادات ومحتوى الموقع وتحديثه مباشرة.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حفظ الإعدادات.",
        true
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminApi.updateProfile({
        name: adminName.trim(),
        email: adminEmail.trim(),
        ...(newPassword
          ? {
              current_password: currentPassword,
              new_password: newPassword,
              new_password_confirmation: confirmPassword,
            }
          : {}),
      });
      onUserUpdated(res.user);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onNotify("تم تحديث بيانات حساب المدير بنجاح.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر تحديث الحساب.",
        true
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-12 text-center text-sm text-[#6c5c71]">
        جاري تحميل إعدادات الموقع...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Sub-Tabs */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-3 flex flex-wrap gap-2">
        {[
          { id: "identity", label: "الهوية والصور الرئيسية", icon: Globe },
          { id: "sections", label: "الرئيسية ومن نحن والفوتر", icon: LayoutTemplate },
          { id: "contact", label: "التواصل والسوشيال", icon: Phone },
          { id: "legal", label: "الشروط والخصوصية", icon: FileText },
          { id: "account", label: "حساب المدير", icon: KeyRound },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as SettingsTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                tab === t.id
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

      {tab !== "account" ? (
        <form onSubmit={handleSaveAllSettings} className="space-y-5">
          {tab === "identity" && (
            <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-5">
              <h3 className="font-bold text-[#321537] text-base">
                هوية الموقع والصور الرئيسية
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    اسم الموقع (عربي)
                  </label>
                  <input
                    type="text"
                    value={identity.name}
                    onChange={(e) =>
                      setIdentity({ ...identity, name: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    Site Name (EN)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={identity.englishName}
                    onChange={(e) =>
                      setIdentity({ ...identity, englishName: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    الشعار النصي (عربي)
                  </label>
                  <input
                    type="text"
                    value={identity.tagline}
                    onChange={(e) =>
                      setIdentity({ ...identity, tagline: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    Tagline (EN)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={identity.taglineEn}
                    onChange={(e) =>
                      setIdentity({ ...identity, taglineEn: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#321537]/10">
                <ImageUploadField
                  label="الشعار الأفقي (الهيدر والفوتر)"
                  value={identity.assets.logoHorizontal}
                  onChange={(url) =>
                    setIdentity({
                      ...identity,
                      assets: { ...identity.assets, logoHorizontal: url },
                    })
                  }
                  folder="site"
                />
                <ImageUploadField
                  label="أيقونة الشعار (الرمز)"
                  value={identity.assets.logoSymbol}
                  onChange={(url) =>
                    setIdentity({
                      ...identity,
                      assets: { ...identity.assets, logoSymbol: url },
                    })
                  }
                  folder="site"
                />
                <ImageUploadField
                  label="خلفية الواجهة الرئيسية (Hero)"
                  value={identity.assets.hero}
                  onChange={(url) =>
                    setIdentity({
                      ...identity,
                      assets: { ...identity.assets, hero: url },
                    })
                  }
                  folder="site"
                />
                <ImageUploadField
                  label="صورة قسم من نحن (About)"
                  value={identity.assets.about}
                  onChange={(url) =>
                    setIdentity({
                      ...identity,
                      assets: { ...identity.assets, about: url },
                    })
                  }
                  folder="site"
                />
                <ImageUploadField
                  label="صورة قسم الشركات والحكومة (Corporate)"
                  value={identity.assets.corporate}
                  onChange={(url) =>
                    setIdentity({
                      ...identity,
                      assets: { ...identity.assets, corporate: url },
                    })
                  }
                  folder="site"
                />
                <ImageUploadField
                  label="صورة خريطة مدن الخدمة (Map Dark)"
                  value={identity.assets.mapDark}
                  onChange={(url) =>
                    setIdentity({
                      ...identity,
                      assets: { ...identity.assets, mapDark: url },
                    })
                  }
                  folder="site"
                />
              </div>
            </div>
          )}

          {tab === "sections" && (
            <div className="space-y-5">
              {/* HERO TEXTS */}
              <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
                <h3 className="font-bold text-[#321537] text-base">
                  نصوص الواجهة الرئيسية (Hero)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="العنوان الفرعي (عربي)"
                    value={hero.eyebrow}
                    onChange={(e) =>
                      setHero({ ...hero, eyebrow: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Eyebrow (EN)"
                    value={hero.eyebrowEn}
                    onChange={(e) =>
                      setHero({ ...hero, eyebrowEn: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="السطر الأول من العنوان (عربي)"
                    value={hero.titleLine1}
                    onChange={(e) =>
                      setHero({ ...hero, titleLine1: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Headline Line 1 (EN)"
                    value={hero.titleLine1En}
                    onChange={(e) =>
                      setHero({ ...hero, titleLine1En: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="السطر الثاني من العنوان (عربي)"
                    value={hero.titleLine2}
                    onChange={(e) =>
                      setHero({ ...hero, titleLine2: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Headline Line 2 (EN)"
                    value={hero.titleLine2En}
                    onChange={(e) =>
                      setHero({ ...hero, titleLine2En: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="الوصف الترحيبي (عربي)"
                    value={hero.subtitle}
                    onChange={(e) =>
                      setHero({ ...hero, subtitle: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 p-3 text-sm"
                  />
                  <textarea
                    rows={2}
                    dir="ltr"
                    placeholder="Subtitle (EN)"
                    value={hero.subtitleEn}
                    onChange={(e) =>
                      setHero({ ...hero, subtitleEn: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 p-3 text-sm"
                  />
                  <textarea
                    rows={3}
                    placeholder="شرائح المميزات (سطر لكل شريحة)"
                    value={hero.pills.join("\n")}
                    onChange={(e) =>
                      setHero({
                        ...hero,
                        pills: e.target.value.split("\n"),
                      })
                    }
                    className="rounded-xl border border-[#321537]/15 p-3 text-xs"
                  />
                  <textarea
                    rows={3}
                    dir="ltr"
                    placeholder="Feature Pills EN (one per line)"
                    value={hero.pillsEn.join("\n")}
                    onChange={(e) =>
                      setHero({
                        ...hero,
                        pillsEn: e.target.value.split("\n"),
                      })
                    }
                    className="rounded-xl border border-[#321537]/15 p-3 text-xs"
                  />
                </div>
              </div>

              {/* ABOUT & VALUES */}
              <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
                <h3 className="font-bold text-[#321537] text-base">
                  نصوص قسم من نحن، الرؤية، والرسالة
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="العنوان السطر 1 (عربي)"
                    value={about.titleLine1}
                    onChange={(e) =>
                      setAbout({ ...about, titleLine1: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="العنوان السطر 2 (عربي)"
                    value={about.titleLine2}
                    onChange={(e) =>
                      setAbout({ ...about, titleLine2: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={3}
                    placeholder="نص من نحن (عربي)"
                    value={about.text}
                    onChange={(e) =>
                      setAbout({ ...about, text: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 p-3 text-sm"
                  />
                  <textarea
                    rows={3}
                    dir="ltr"
                    placeholder="About Text (EN)"
                    value={about.textEn}
                    onChange={(e) =>
                      setAbout({ ...about, textEn: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 p-3 text-sm"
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
                    placeholder="رسالتنا (عربي)"
                    value={about.missionText}
                    onChange={(e) =>
                      setAbout({ ...about, missionText: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 p-3 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {values.map((val, idx) => (
                    <div
                      key={val.id}
                      className="p-3 rounded-xl bg-[#faf8fc] border border-[#321537]/10 space-y-2"
                    >
                      <input
                        type="text"
                        value={val.title}
                        onChange={(e) =>
                          setValues((prev) =>
                            prev.map((v, i) =>
                              i === idx ? { ...v, title: e.target.value } : v
                            )
                          )
                        }
                        className="w-full rounded-lg border border-[#321537]/15 bg-white px-2.5 py-1.5 text-xs font-bold"
                      />
                      <textarea
                        rows={2}
                        value={val.text}
                        onChange={(e) =>
                          setValues((prev) =>
                            prev.map((v, i) =>
                              i === idx ? { ...v, text: e.target.value } : v
                            )
                          )
                        }
                        className="w-full rounded-lg border border-[#321537]/15 bg-white p-2 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* FOOTER CTA */}
              <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4">
                <h3 className="font-bold text-[#321537] text-base">
                  نصوص الفوتر وبطاقة الدعوة للحجز
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="عنوان بطاقة الحجز بالفوتر (عربي)"
                    value={footer.ctaTitle}
                    onChange={(e) =>
                      setFooter({ ...footer, ctaTitle: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Footer CTA Title (EN)"
                    value={footer.ctaTitleEn}
                    onChange={(e) =>
                      setFooter({ ...footer, ctaTitleEn: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="وصف الفوتر المختصر (عربي)"
                    value={footer.aboutText}
                    onChange={(e) =>
                      setFooter({ ...footer, aboutText: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 p-3 text-xs"
                  />
                  <textarea
                    rows={2}
                    placeholder="نص بطاقة الحجز بالفوتر (عربي)"
                    value={footer.ctaSubtitle}
                    onChange={(e) =>
                      setFooter({ ...footer, ctaSubtitle: e.target.value })
                    }
                    className="rounded-xl border border-[#321537]/15 p-3 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === "contact" && (
            <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-5">
              <h3 className="font-bold text-[#321537] text-base">
                بيانات التواصل وروابط السوشيال ميديا
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    رقم الواتساب الدولي (بدون +)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={contact.whatsapp}
                    onChange={(e) =>
                      setContact({ ...contact, whatsapp: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    الرقم الظاهر للعملاء
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={contact.phoneDisplay}
                    onChange={(e) =>
                      setContact({ ...contact, phoneDisplay: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    البريد الإلكتروني الرسمي
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    value={contact.email}
                    onChange={(e) =>
                      setContact({ ...contact, email: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    رابط الاتصال (tel:)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={contact.phoneHref}
                    onChange={(e) =>
                      setContact({ ...contact, phoneHref: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    ساعات العمل (عربي)
                  </label>
                  <input
                    type="text"
                    value={contact.hours}
                    onChange={(e) =>
                      setContact({ ...contact, hours: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    Working Hours (EN)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={contact.hoursEn}
                    onChange={(e) =>
                      setContact({ ...contact, hoursEn: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#321537]/10 space-y-3">
                <h4 className="text-xs font-bold text-[#321537]">
                  روابط منصات التواصل الاجتماعي
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {social.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#faf8fc] border border-[#321537]/10 space-y-1.5"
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
                        className="w-full rounded-lg border border-[#321537]/15 bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "legal" && legal && (
            <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    تاريخ تحديث الشروط والأحكام (عربي)
                  </label>
                  <input
                    type="text"
                    value={legal.termsUpdated}
                    onChange={(e) =>
                      setLegal({ ...legal, termsUpdated: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    تاريخ تحديث سياسة الخصوصية (عربي)
                  </label>
                  <input
                    type="text"
                    value={legal.privacyUpdated}
                    onChange={(e) =>
                      setLegal({ ...legal, privacyUpdated: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-bold text-[#321537]">
                  بنود الشروط والأحكام (عربي)
                </h4>
                {legal.terms.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="p-4 rounded-xl bg-[#faf8fc] border border-[#321537]/10 space-y-2"
                  >
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) =>
                        setLegal({
                          ...legal,
                          terms: legal.terms.map((s, i) =>
                            i === idx ? { ...s, title: e.target.value } : s
                          ),
                        })
                      }
                      className="w-full rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-xs font-bold"
                    />
                    <textarea
                      rows={3}
                      value={(sec.paragraphs ?? []).join("\n")}
                      onChange={(e) =>
                        setLegal({
                          ...legal,
                          terms: legal.terms.map((s, i) =>
                            i === idx
                              ? {
                                  ...s,
                                  paragraphs: e.target.value
                                    .split("\n")
                                    .filter(Boolean),
                                }
                              : s
                          ),
                        })
                      }
                      className="w-full rounded-lg border border-[#321537]/15 bg-white p-2.5 text-xs"
                    />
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
              <span>{saving ? "جاري الحفظ..." : "حفظ جميع التعديلات ونشرها"}</span>
            </button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleSaveAccount}
          className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4 max-w-xl"
        >
          <h3 className="font-bold text-[#321537] text-base">
            تحديث بيانات حساب المدير
          </h3>
          <div>
            <label className="block text-xs font-bold text-[#321537] mb-1">
              الاسم
            </label>
            <input
              type="text"
              required
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#321537] mb-1">
              البريد الإلكتروني
            </label>
            <input
              type="email"
              dir="ltr"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="pt-3 border-t border-[#321537]/10 space-y-3">
            <p className="text-xs font-bold text-[#823690]">
              تغيير كلمة المرور (اختياري)
            </p>
            <input
              type="password"
              dir="ltr"
              placeholder="كلمة المرور الحالية"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              dir="ltr"
              placeholder="كلمة المرور الجديدة"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              dir="ltr"
              placeholder="تأكيد كلمة المرور الجديدة"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-sm font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "جاري التحديث..." : "تحديث بيانات الحساب"}</span>
          </button>
        </form>
      )}
    </div>
  );
}
