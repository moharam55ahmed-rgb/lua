"use client";

import { useEffect, useState } from "react";
import { Bell, FileText, Globe, KeyRound, Languages, Loader2, Save } from "lucide-react";
import { adminApi } from "@/lib/api";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type {
  AdminUser,
  LegalCmsData,
  NotificationChannelSettings,
  SiteAssets,
} from "@/types";

interface SiteSettingsPanelProps {
  user: AdminUser;
  onUserUpdated: (user: AdminUser) => void;
  onSavedSettings: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

type SettingsTab = "identity" | "notifications" | "legal" | "account";

const DEFAULT_NOTIFICATIONS: NotificationChannelSettings = {
  whatsappEnabled: true,
  whatsappFromNumber: "966920019209",
  whatsappProvider: "log",
  whatsappApiUrl: "",
  whatsappPhoneNumberId: "",
  whatsappToken: "",
  whatsappTemplateAr:
    "مرحبًا {customer_name} 🌟\nتم تأكيد حجزكم في لوا لتأجير السيارات بنجاح!\n• المرجع: {reference}\n• السيارة: {vehicle_name}\n• الاستلام: {city} — {pickup_location} ({pickup_date})\n• الإجمالي: {total} ر.س\nواتساب خدمة العملاء: +966 9200 19209",
  emailEnabled: true,
  emailFromName: "لوا لتأجير السيارات | LUA",
  emailFromAddress: "info@lua.sa",
  smtpHost: "",
  smtpPort: 587,
  smtpEncryption: "tls",
  smtpUsername: "",
  smtpPassword: "",
  emailSubjectAr: "تأكيد حجزك رقم {reference} — لوا لتأجير السيارات",
};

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
  const [notifications, setNotifications] =
    useState<NotificationChannelSettings>(DEFAULT_NOTIFICATIONS);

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
        if (s.notifications) {
          setNotifications({
            ...DEFAULT_NOTIFICATIONS,
            ...(s.notifications as Partial<NotificationChannelSettings>),
          });
        }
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
        notifications,
        ...(legal ? { legal } : {}),
      });
      onSavedSettings();
      onNotify("تم حفظ الهوية وإعدادات واتساب والإيميل والسياسات بنجاح.");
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
          { id: "notifications", label: "إشعارات واتساب والإيميل", icon: Bell },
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
                  label="صورة بانر الواجهة الرئيسية 1 (الأساسية)"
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
                  label="صورة بانر الواجهة الرئيسية 2 (اختياري)"
                  value={identity.assets.heroSlides?.[0] ?? ""}
                  onChange={(url) => {
                    const next = [...(identity.assets.heroSlides ?? ["", "", ""])];
                    next[0] = url;
                    setIdentity({
                      ...identity,
                      assets: { ...identity.assets, heroSlides: next },
                    });
                  }}
                  folder="site"
                />
                <ImageUploadField
                  label="صورة بانر الواجهة الرئيسية 3 (اختياري)"
                  value={identity.assets.heroSlides?.[1] ?? ""}
                  onChange={(url) => {
                    const next = [...(identity.assets.heroSlides ?? ["", "", ""])];
                    next[1] = url;
                    setIdentity({
                      ...identity,
                      assets: { ...identity.assets, heroSlides: next },
                    });
                  }}
                  folder="site"
                />
                <ImageUploadField
                  label="صورة بانر الواجهة الرئيسية 4 (اختياري)"
                  value={identity.assets.heroSlides?.[2] ?? ""}
                  onChange={(url) => {
                    const next = [...(identity.assets.heroSlides ?? ["", "", ""])];
                    next[2] = url;
                    setIdentity({
                      ...identity,
                      assets: { ...identity.assets, heroSlides: next },
                    });
                  }}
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

          {tab === "notifications" && (
            <div className="rounded-2xl bg-white border border-[#321537]/10 p-6 space-y-6">
              <div>
                <h3 className="font-bold text-[#321537] text-base">
                  إشعارات التأكيد التلقائية للعملاء (واتساب +966 9200 19209 والبريد الإلكتروني)
                </h3>
                <p className="text-xs text-[#6c5c71] mt-1 leading-relaxed">
                  عند تأكيد أي حجز من الإدارة أو عبر الدفع الإلكتروني، يرسل النظام تلقائياً رسالة تأكيد عبر واتساب الرقم الموحد (<span dir="ltr">+966 9200 19209</span>) وبريداً إلكترونياً إلى العميل بالتفاصيل الكاملة.
                </p>
              </div>

              {/* Respond.io Read-Only Integration Status Note */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                <p className="font-bold">
                  إشعارات الدفع المؤكد عبر Respond.io (قناة لوا الرسمية)
                </p>
                <p className="leading-relaxed">
                  يُرسل القالب الرسمي (<span dir="ltr" className="font-mono font-bold">lua_booking_confirmed_ar</span> — Channel ID: <span dir="ltr" className="font-mono font-bold">573190</span>) تلقائياً عند أول انتقال مؤكد لحالة الدفع إلى مدفوع عبر بوابات الدفع الفعلية فقط (بدون وضع التجربة أو التأكيد اليدوي). تتم إدارة المفتاح السري بأمان عبر متغير البيئة <span dir="ltr" className="font-mono font-bold">RESPOND_IO_TOKEN</span> على الخادم ولا يُحفظ أو يُعرض في الواجهة.
                </p>
              </div>

              {/* WhatsApp Config */}
              <div className="p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-sm text-[#321537]">
                    إعدادات إرسال واتساب الأعمال (<span dir="ltr">+966 9200 19209</span>)
                  </p>
                  <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.whatsappEnabled}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          whatsappEnabled: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#823690]"
                    />
                    <span>تفعيل الإرسال التلقائي عبر واتساب</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-[#321537] mb-1">
                      الرقم المرسل (WhatsApp Number)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={notifications.whatsappFromNumber}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          whatsappFromNumber: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#321537] mb-1">
                      قناة الإرسال المعتمدة
                    </label>
                    <select
                      value={notifications.whatsappProvider}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          whatsappProvider: e.target
                            .value as NotificationChannelSettings["whatsappProvider"],
                        })
                      }
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-semibold"
                    >
                      <option value="log">تسجيل الإشعارات في السجل الداخلي (تجهيز الرسالة)</option>
                      <option value="meta_cloud">ربط واتساب الأعمال الرسمي (Meta Cloud)</option>
                      <option value="webhook">شركة إرسال رسائل خارجية (Unifonic / Ultramsg / Wati)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#321537] mb-1">
                      معرّف رقم واتساب (Phone Number ID)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={notifications.whatsappPhoneNumberId}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          whatsappPhoneNumberId: e.target.value,
                        })
                      }
                      placeholder="e.g. 123456789012345"
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-mono"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-[#321537] mb-1">
                      رابط الإرسال لشركة الرسائل (إن وجد)
                    </label>
                    <input
                      type="url"
                      dir="ltr"
                      value={notifications.whatsappApiUrl}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          whatsappApiUrl: e.target.value,
                        })
                      }
                      placeholder="https://api.provider.com/whatsapp/send"
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#321537] mb-1">
                      رمز الربط السري للواتساب
                    </label>
                    <input
                      type="password"
                      dir="ltr"
                      value={notifications.whatsappToken}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          whatsappToken: e.target.value,
                        })
                      }
                      placeholder="EAAG..."
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    قالب رسالة تأكيد الطلب للعميل (المتغيرات المتاحة: {"{customer_name}"}، {"{reference}"}، {"{vehicle_name}"}، {"{city}"}، {"{pickup_location}"}، {"{pickup_date}"}، {"{total}"})
                  </label>
                  <textarea
                    rows={4}
                    value={notifications.whatsappTemplateAr}
                    onChange={(e) =>
                      setNotifications({
                        ...notifications,
                        whatsappTemplateAr: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#321537]/15 bg-white p-3 text-xs leading-relaxed"
                  />
                </div>
              </div>

              {/* Email / SMTP Config */}
              <div className="p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-sm text-[#321537]">
                    إعدادات إرسال البريد الإلكتروني التلقائي (SMTP)
                  </p>
                  <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.emailEnabled}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          emailEnabled: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#823690]"
                    />
                    <span>تفعيل إرسال إيميل التأكيد تلقائياً</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-[#321537] mb-1">
                      اسم المرسل
                    </label>
                    <input
                      type="text"
                      value={notifications.emailFromName}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          emailFromName: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#321537] mb-1">
                      بريد المرسل
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={notifications.emailFromAddress}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          emailFromAddress: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#321537] mb-1">
                      عنوان الإيميل (Subject)
                    </label>
                    <input
                      type="text"
                      value={notifications.emailSubjectAr}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          emailSubjectAr: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#321537] mb-1">
                      SMTP Host (اختياري)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={notifications.smtpHost}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          smtpHost: e.target.value,
                        })
                      }
                      placeholder="smtp.gmail.com"
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#321537] mb-1">
                      SMTP Port & Encryption
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        dir="ltr"
                        value={notifications.smtpPort}
                        onChange={(e) =>
                          setNotifications({
                            ...notifications,
                            smtpPort: Number(e.target.value) || 587,
                          })
                        }
                        className="w-24 rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-mono"
                      />
                      <select
                        value={notifications.smtpEncryption}
                        onChange={(e) =>
                          setNotifications({
                            ...notifications,
                            smtpEncryption: e.target
                              .value as NotificationChannelSettings["smtpEncryption"],
                          })
                        }
                        className="flex-1 rounded-xl border border-[#321537]/15 bg-white px-2.5 py-2"
                      >
                        <option value="tls">TLS</option>
                        <option value="ssl">SSL</option>
                        <option value="none">None</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-[#321537] mb-1">
                      SMTP Username
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={notifications.smtpUsername}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          smtpUsername: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-mono"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block font-bold text-[#321537] mb-1">
                      SMTP Password (يُحفظ في قاعدة البيانات ولا يظهر للعامة)
                    </label>
                    <input
                      type="password"
                      dir="ltr"
                      value={notifications.smtpPassword}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          smtpPassword: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 font-mono"
                    />
                  </div>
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
