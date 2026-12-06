"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { adminApi, checkApiHealth } from "@/lib/api";
import { useSiteData } from "@/components/SiteDataProvider";
import type { AdminUser } from "@/types";

interface AdminLoginProps {
  onSuccess: (user: AdminUser) => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const { site } = useSiteData();
  const [email, setEmail] = useState("admin@luacar.sa");
  const [password, setPassword] = useState("Lua@2026!");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    checkApiHealth().then(setApiOnline);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await adminApi.login(email.trim(), password);
      onSuccess(res.user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تسجيل الدخول. تأكد من تشغيل خادم Laravel على المنفذ 8000."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gradient-to-br from-[#19081d] via-[#2b1031] to-[#130516] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
    >
      {/* Subtle Luxury Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -start-40 w-[460px] h-[460px] rounded-full bg-[#823690]/25 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -end-40 w-[460px] h-[460px] rounded-full bg-[#f9cc10]/15 blur-[130px]"
      />

      <div className="relative w-full max-w-[460px] rounded-[24px] bg-white/95 backdrop-blur-xl shadow-[0_32px_90px_-24px_rgba(0,0,0,0.65)] border border-white/40 p-7 sm:p-9">
        <div className="flex items-center justify-between gap-3 mb-7">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#321537] p-2 flex items-center justify-center shadow-md shrink-0">
              <img
                src={site.assets.logoSymbol || "/images/brand/logo-symbol.webp"}
                alt={site.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#321537]">
                لوحة تحكم لوا
              </h1>
              <p className="text-xs text-[#6c5c71]">
                إدارة الأسطول، الحجوزات، ومحتوى الموقع
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] transition-colors"
          >
            <span>الموقع</span>
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Live API Connection Pill */}
        <div className="mb-6">
          {apiOnline === true && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>خادم Laravel API متصل وجاهز للعمل</span>
            </div>
          )}
          {apiOnline === false && (
            <div className="px-3.5 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold">
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>خادم Laravel غير متصل حاليًا</span>
              </div>
              <p className="text-[11px] leading-relaxed text-amber-800">
                شغّل الخادم بالأمر:{" "}
                <code dir="ltr" className="px-1.5 py-0.5 rounded bg-amber-100 font-mono">
                  cd backend; php artisan serve
                </code>
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold text-[#321537] mb-1.5"
            >
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-[#823690] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="admin-email"
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#321537]/15 bg-[#faf8fc] px-10 py-3 text-sm text-[#231327] focus:outline-none focus:border-[#823690] focus:ring-2 focus:ring-[#823690]/15"
                placeholder="admin@luacar.sa"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold text-[#321537] mb-1.5"
            >
              كلمة المرور
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-[#823690] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="admin-password"
                type={showPass ? "text" : "password"}
                dir="ltr"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#321537]/15 bg-[#faf8fc] px-10 py-3 text-sm text-[#231327] focus:outline-none focus:border-[#823690] focus:ring-2 focus:ring-[#823690]/15"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-[#6c5c71] hover:text-[#321537] p-1 cursor-pointer"
              >
                {showPass ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#321537] text-white font-bold text-sm hover:bg-[#471e4f] transition-colors flex items-center justify-center gap-2 shadow-lg shadow-[#321537]/20 disabled:opacity-60 cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-[#f9cc10]" aria-hidden="true" />
            <span>{loading ? "جاري تسجيل الدخول..." : "دخول إلى لوحة التحكم"}</span>
          </button>
        </form>

        {/* Demo Credentials Helper */}
        <div className="mt-6 p-4 rounded-2xl bg-[#f7f4fa] border border-[#823690]/15 text-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[#321537] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#823690]" aria-hidden="true" />
              بيانات الدخول الافتراضية
            </span>
            <button
              type="button"
              onClick={() => {
                setEmail("admin@luacar.sa");
                setPassword("Lua@2026!");
              }}
              className="text-[#823690] font-bold hover:underline cursor-pointer"
            >
              تعبئة تلقائية
            </button>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[#6c5c71]" dir="ltr">
            <span>
              Email: <strong className="text-[#231327]">admin@luacar.sa</strong>
            </span>
            <span>
              Pass: <strong className="text-[#231327]">Lua@2026!</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
