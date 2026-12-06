"use client";

import { useEffect, useState } from "react";
import { FileText, Globe, KeyRound, Languages, Loader2, Save } from "lucide-react";
import { adminApi } from "@/lib/api";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type { AdminUser, LegalCmsData, SiteAssets } from "@/types";

interface SiteSettingsPanelProps {
  user: AdminUser;
  onUserUpdated: (user: AdminUser) => void;
  onSavedSettings: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

type SettingsTab = "identity" | "legal" | "account";

export function SiteSettingsPanel({
  user,
  onUserUpdated,
  onSavedSettings,
  onNotify,
}: SiteSettingsPanelProps) {
  const [tab, setTab] = useState<SettingsTab>("identity");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);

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
        if (s.legal) setLegal(s.legal as LegalCmsData);
      })
      .catch(() => {
        onNotify("تعذر تحميل إعدادات الموقع.", true);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTranslateIdentity = async () => {
    setTranslating(true);
    try {
      const tr = await adminApi.translateTexts(
        [identity.name, identity.tagline, identity.description],
        "ar",
        "en"
      );
      setIdentity({
        ...identity,
        englishName: tr[0] || identity.englishName,
        taglineEn: tr[1] || identity.taglineEn,
        descriptionEn: tr[2] || identity.descriptionEn,
      });
      onNotify("تمت ترجمة الهوية إلى الإنجليزية.");
    } catch {
      onNotify("تعذر إتمام الترجمة التلقائية.", true);
    } finally {
      setTranslating(false);
    }
  };

  const handleSaveAllSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings({
        identity,
        ...(legal ? { legal } : {}),
      });
      onSavedSettings();
      onNotify("تم حفظ الهوية والسياسات وتحديث الموقع فورًا.");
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
      onNotify("تم تحديث بيانات حسابك بنجاح.");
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
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-3 flex flex-wrap gap-2">
        {[
          { id: "identity", label: "الهوية والشعارات والصور", icon: Globe },
          { id: "legal", label: "الشروط والأحكام والخصوصية", icon: FileText },
          { id: "account", label: "إعدادات حسابي", icon: KeyRound },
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-[#321537] text-base">
                  هوية الموقع والشعارات والصور الأساسية
                </h3>
                <button
                  type="button"
                  disabled={translating}
                  onClick={() => void handleTranslateIdentity()}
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
              <span>{saving ? "جاري الحفظ..." : "حفظ الإعدادات ونشرها"}</span>
            </button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleSaveAccount}
          className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-4 max-w-xl"
        >
          <h3 className="font-bold text-[#321537] text-base">
            تحديث بيانات حسابك الشخصي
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
