"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  CreditCard,
  IdCard,
  LogOut,
  MapPin,
  Printer,
  RefreshCw,
  ShieldCheck,
  User,
  XCircle,
} from "lucide-react";
import { customerApi } from "@/lib/api";
import { printBookingInvoice } from "@/lib/bookingInvoice";
import {
  ID_TYPE_OPTIONS,
  getIdTypeLabel,
  validateCustomerIdentity,
} from "@/lib/identity";
import {
  buildWhatsAppUrl,
  cn,
  formatArabicDate,
  formatCurrency,
} from "@/lib/utils";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";
import { useCustomerAuth } from "@/components/CustomerAuthProvider";
import type { BookingRecord, CustomerIdentityType } from "@/types";

const STATUS_META: Record<
  BookingRecord["status"],
  { labelAr: string; labelEn: string; cls: string }
> = {
  abandoned: {
    labelAr: "غير مكتمل (توقف عند الدفع)",
    labelEn: "Incomplete (Paused at Payment)",
    cls: "bg-orange-50 text-orange-800 border-orange-200",
  },
  pending: {
    labelAr: "قيد المراجعة",
    labelEn: "Pending Review",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  confirmed: {
    labelAr: "مؤكد",
    labelEn: "Confirmed",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  completed: {
    labelAr: "مكتمل",
    labelEn: "Completed",
    cls: "bg-sky-50 text-sky-700 border-sky-200",
  },
  cancelled: {
    labelAr: "ملغي",
    labelEn: "Cancelled",
    cls: "bg-red-50 text-red-700 border-red-200",
  },
};

export function AccountContent() {
  const { locale, isEn } = useLanguage();
  const { site } = useSiteData();
  const {
    customer,
    loading: authLoading,
    login,
    register,
    logout,
    updateProfile,
  } = useCustomerAuth();
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot">(
    "login"
  );
  const [resetStep, setResetStep] = useState<"email" | "code">("email");
  const [resetCode, setResetCode] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regIdType, setRegIdType] = useState<CustomerIdentityType>("saudi");
  const [regIdNumber, setRegIdNumber] = useState("");
  const [regDob, setRegDob] = useState("");
  const [regLicense, setRegLicense] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<"bookings" | "profile">("bookings");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "abandoned" | "past"
  >("all");
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [busyBookingId, setBusyBookingId] = useState<number | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ msg: string; err?: boolean } | null>(
    null
  );

  // Profile editor state
  const [profName, setProfName] = useState("");
  const [profPhone, setProfPhone] = useState("");
  const [profIdType, setProfIdType] = useState<CustomerIdentityType>("saudi");
  const [profIdNumber, setProfIdNumber] = useState("");
  const [profDob, setProfDob] = useState("");
  const [profLicense, setProfLicense] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const fetchBookings = useCallback(async () => {
    if (!customer) return;
    setLoadingBookings(true);
    try {
      const items = await customerApi.getBookings();
      setBookings(items);
    } catch {
      // ignore fetch error
    } finally {
      setLoadingBookings(false);
    }
  }, [customer]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("mode") === "forgot") {
        setAuthMode("forgot");
        setResetStep("email");
      }
    }
  }, []);

  useEffect(() => {
    if (!customer) return;
    setProfName(customer.name || "");
    setProfPhone(customer.phone || "");
    setProfIdType(customer.idType || "saudi");
    setProfIdNumber(customer.idNumber || "");
    setProfDob(customer.dateOfBirth || "");
    setProfLicense(customer.licenseNumber || "");
    void fetchBookings();
  }, [customer, fetchBookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter === "active")
        return b.status === "pending" || b.status === "confirmed";
      if (statusFilter === "abandoned") return b.status === "abandoned";
      if (statusFilter === "past")
        return b.status === "completed" || b.status === "cancelled";
      return true;
    });
  }, [bookings, statusFilter]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setAuthBusy(true);
    try {
      if (authMode === "login") {
        await login(authEmail.trim(), authPassword);
      } else if (authMode === "forgot") {
        if (resetStep === "email") {
          const res = await customerApi.forgotPassword(authEmail.trim());
          setAuthSuccess(
            isEn
              ? "If that email is registered, a 6-digit verification code has been sent (valid for 15 minutes)."
              : res.message
          );
          setResetStep("code");
        } else {
          const res = await customerApi.resetPassword({
            email: authEmail.trim(),
            code: resetCode.trim(),
            password: resetNewPassword,
          });
          setAuthSuccess(
            isEn
              ? "Password updated successfully. You can now sign in."
              : res.message
          );
          setAuthMode("login");
          setAuthPassword("");
          setResetCode("");
          setResetNewPassword("");
          setResetStep("email");
        }
      } else {
        if (regIdNumber.trim()) {
          const err = validateCustomerIdentity(regIdType, regIdNumber, isEn);
          if (err) {
            setAuthError(err);
            setAuthBusy(false);
            return;
          }
        }
        await register({
          name: regName.trim(),
          email: authEmail.trim(),
          phone: regPhone.trim(),
          password: authPassword,
          id_type: regIdType,
          id_number: regIdNumber.trim() || undefined,
          date_of_birth: regDob || undefined,
          license_number: regLicense.trim() || undefined,
        });
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : isEn
          ? "Authentication failed."
          : "تعذر إتمام العملية."
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCancelBooking = async (b: BookingRecord) => {
    setBusyBookingId(b.id);
    setNotice(null);
    try {
      const updated = await customerApi.cancelBooking(b.id);
      setBookings((prev) => prev.map((x) => (x.id === b.id ? updated : x)));
      setConfirmCancelId(null);
      setNotice({
        msg: isEn
          ? `Reservation ${b.reference} cancelled.`
          : `تم إلغاء الطلب رقم ${b.reference} بنجاح.`,
      });
    } catch (err) {
      setNotice({
        msg: err instanceof Error ? err.message : "تعذر إلغاء الطلب.",
        err: true,
      });
    } finally {
      setBusyBookingId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (profIdNumber.trim()) {
      const idErr = validateCustomerIdentity(profIdType, profIdNumber, isEn);
      if (idErr) {
        setNotice({ msg: idErr, err: true });
        return;
      }
    }
    setSavingProfile(true);
    try {
      await updateProfile({
        name: profName.trim(),
        phone: profPhone.trim(),
        id_type: profIdType,
        id_number: profIdNumber.trim() || undefined,
        date_of_birth: profDob || undefined,
        license_number: profLicense.trim() || undefined,
      });
      setNotice({
        msg: isEn
          ? "Profile and driving details saved."
          : "تم حفظ بيانات الهوية والرخصة والملف الشخصي بنجاح.",
      });
    } catch (err) {
      setNotice({
        msg: err instanceof Error ? err.message : "تعذر حفظ البيانات.",
        err: true,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading) {
    return (
      <section className="lua-section">
        <div className="lua-container py-16 text-center text-[#6c5c71]">
          {isEn ? "Loading your account..." : "جاري التحقق من حسابك..."}
        </div>
      </section>
    );
  }

  if (!customer) {
    const selectedIdMeta = ID_TYPE_OPTIONS.find((o) => o.id === regIdType)!;
    return (
      <section className="lua-section">
        <div className="lua-container max-w-xl">
          <div className="rounded-[20px] bg-white border border-[rgba(50,21,55,0.12)] shadow-[0_24px_60px_-28px_rgba(50,21,55,0.3)] p-6 sm:p-8 space-y-6">
            <div className="flex rounded-xl bg-[#f6f3f7] p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError(null);
                  setAuthSuccess(null);
                }}
                className={cn(
                  "flex-1 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer",
                  authMode === "login"
                    ? "bg-[#321537] text-[#f9cc10]"
                    : "text-[#321537]"
                )}
              >
                {isEn ? "Sign In" : "تسجيل الدخول"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setAuthError(null);
                  setAuthSuccess(null);
                }}
                className={cn(
                  "flex-1 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer",
                  authMode === "register"
                    ? "bg-[#321537] text-[#f9cc10]"
                    : "text-[#321537]"
                )}
              >
                {isEn ? "Create Account" : "إنشاء حساب جديد"}
              </button>
            </div>

            {authSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                {authSuccess}
              </div>
            )}

            {authError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === "register" && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#321537] mb-1">
                      {isEn ? "Full Name *" : "الاسم الكامل *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder={isEn ? "Your full name" : "الاسم الثلاثي"}
                      className="lua-input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#321537] mb-1">
                      {isEn ? "Mobile Number *" : "رقم الجوال (واتساب) *"}
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+9665XXXXXXXX / +2010..."
                      className={cn("lua-input-field", !isEn && "text-end")}
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  {isEn ? "Email Address *" : "البريد الإلكتروني *"}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={cn("lua-input-field", !isEn && "text-end")}
                />
              </div>

              {authMode !== "forgot" && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[#321537]">
                      {isEn ? "Password *" : "كلمة المرور *"}
                    </label>
                    {authMode === "login" && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("forgot");
                          setResetStep("email");
                          setAuthError(null);
                          setAuthSuccess(null);
                        }}
                        className="text-[11px] font-bold text-[#823690] hover:underline cursor-pointer"
                      >
                        {isEn ? "Forgot password?" : "نسيت كلمة المرور؟"}
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    dir="ltr"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className={cn("lua-input-field", !isEn && "text-end")}
                  />
                </div>
              )}

              {authMode === "forgot" && resetStep === "code" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#321537] mb-1">
                      {isEn
                        ? "6-Digit Verification Code *"
                        : "رمز التحقق (6 أرقام) *"}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      required
                      maxLength={6}
                      minLength={6}
                      value={resetCode}
                      onChange={(e) =>
                        setResetCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      placeholder="123456"
                      className="lua-input-field text-center font-mono tracking-[0.4em] text-base font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#321537] mb-1">
                      {isEn ? "New Password *" : "كلمة المرور الجديدة *"}
                    </label>
                    <input
                      type="password"
                      dir="ltr"
                      required
                      minLength={6}
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className={cn("lua-input-field", !isEn && "text-end")}
                    />
                  </div>
                </div>
              )}

              {authMode === "register" && (
                <div className="p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/10 space-y-3">
                  <p className="text-xs font-bold text-[#321537]">
                    {isEn
                      ? "Identity & Driver License (Optional now, required at booking)"
                      : "بيانات الهوية والرخصة (اختيارية الآن لحفظها تلقائياً عند الحجز)"}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-[#321537] mb-1">
                        {isEn ? "ID Type" : "نوع الهوية"}
                      </label>
                      <select
                        value={regIdType}
                        onChange={(e) =>
                          setRegIdType(e.target.value as CustomerIdentityType)
                        }
                        className="lua-input-field text-xs"
                      >
                        {ID_TYPE_OPTIONS.map((o) => (
                          <option key={o.id} value={o.id}>
                            {isEn ? o.labelEn : o.labelAr}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-[#321537] mb-1">
                        {isEn ? "ID / Passport No." : "رقم الهوية / الإقامة"}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={regIdNumber}
                        onChange={(e) => setRegIdNumber(e.target.value)}
                        placeholder={
                          isEn
                            ? selectedIdMeta.placeholderEn
                            : selectedIdMeta.placeholderAr
                        }
                        className={cn("lua-input-field text-xs", !isEn && "text-end")}
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#321537] mb-1">
                        {isEn ? "Date of Birth" : "تاريخ الميلاد"}
                      </label>
                      <input
                        type="date"
                        dir="ltr"
                        value={regDob}
                        onChange={(e) => setRegDob(e.target.value)}
                        className="lua-input-field text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#321537] mb-1">
                        {isEn ? "Driver License No." : "رقم رخصة القيادة"}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={regLicense}
                        onChange={(e) => setRegLicense(e.target.value)}
                        placeholder="SA-LIC-..."
                        className={cn("lua-input-field text-xs", !isEn && "text-end")}
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="lua-btn lua-btn--primary w-full min-h-[50px]"
              >
                <span>
                  {authBusy
                    ? isEn
                      ? "Please wait..."
                      : "جاري التنفيذ..."
                    : authMode === "login"
                    ? isEn
                      ? "Sign In"
                      : "دخول لحسابي"
                    : authMode === "forgot"
                    ? resetStep === "email"
                      ? isEn
                        ? "Send Reset Code"
                        : "إرسال رمز الاستعادة"
                      : isEn
                      ? "Set New Password"
                      : "تعيين كلمة المرور الجديدة"
                    : isEn
                    ? "Create Account & Continue"
                    : "إنشاء الحساب الآن"}
                </span>
                <Arrow className="w-4 h-4" />
              </button>

              {authMode === "forgot" && (
                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("login");
                      setResetStep("email");
                      setAuthError(null);
                      setAuthSuccess(null);
                    }}
                    className="font-bold text-[#321537] hover:underline cursor-pointer"
                  >
                    {isEn ? "Back to Sign In" : "العودة لتسجيل الدخول"}
                  </button>
                  {resetStep === "code" && (
                    <button
                      type="button"
                      onClick={() => {
                        setResetStep("email");
                        setResetCode("");
                        setAuthError(null);
                      }}
                      className="font-bold text-[#823690] hover:underline cursor-pointer"
                    >
                      {isEn ? "Resend code" : "إعادة إرسال الرمز"}
                    </button>
                  )}
                </div>
              )}
            </form>

            {authMode === "login" && (
              <div className="p-3.5 rounded-xl bg-[#f6f3f7] text-xs text-[#6c5c71] space-y-1">
                <p className="font-bold text-[#321537]">
                  حساب عميل تجريبي جاهز للتجربة:
                </p>
                <p dir="ltr" className="font-mono">
                  customer@luacar.sa / Lua@2026!
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="lua-section">
      <div className="lua-container space-y-6">
        {/* Welcome Bar */}
        <div className="rounded-[18px] bg-[#321537] text-white p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#f9cc10] text-[#321537] font-black text-lg grid place-items-center shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold">
                {isEn ? `Welcome, ${customer.name}` : `مرحباً، ${customer.name}`}
              </h2>
              <p className="text-xs text-white/75" dir="ltr">
                {customer.email} • {customer.phone}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/booking" className="lua-btn lua-btn--primary lua-btn--sm">
              <span>{isEn ? "New Booking" : "حجز سيارة جديدة"}</span>
              <Arrow className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{isEn ? "Sign Out" : "خروج"}</span>
            </button>
          </div>
        </div>

        {notice && (
          <div
            className={cn(
              "rounded-xl px-4 py-3 text-xs font-bold border",
              notice.err
                ? "bg-red-50 text-red-700 border-red-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            )}
          >
            {notice.msg}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("bookings")}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer",
                activeTab === "bookings"
                  ? "bg-[#321537] text-[#f9cc10]"
                  : "bg-[#f6f3f7] text-[#321537]"
              )}
            >
              <Car className="w-4 h-4" />
              <span>
                {isEn
                  ? `My Bookings (${bookings.length})`
                  : `طلباتي وحجوزاتي (${bookings.length})`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer",
                activeTab === "profile"
                  ? "bg-[#321537] text-[#f9cc10]"
                  : "bg-[#f6f3f7] text-[#321537]"
              )}
            >
              <IdCard className="w-4 h-4" />
              <span>
                {isEn ? "Identity & License" : "بيانات الهوية والرخصة"}
              </span>
            </button>
          </div>

          {activeTab === "bookings" && (
            <button
              type="button"
              onClick={() => void fetchBookings()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f6f3f7] text-[#321537] text-xs font-bold cursor-pointer"
            >
              <RefreshCw
                className={cn("w-3.5 h-3.5", loadingBookings && "animate-spin")}
              />
              <span>{isEn ? "Refresh Status" : "تحديث الحالة"}</span>
            </button>
          )}
        </div>

        {activeTab === "bookings" ? (
          <div className="space-y-4">
            {/* Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", ar: "الكل", en: "All" },
                { id: "active", ar: "الحالية (مراجعة / مؤكد)", en: "Active" },
                { id: "abandoned", ar: "غير مكتملة (بانتظار الدفع)", en: "Incomplete" },
                { id: "past", ar: "السابقة والملغاة", en: "Past & Cancelled" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() =>
                    setStatusFilter(
                      f.id as "all" | "active" | "abandoned" | "past"
                    )
                  }
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer",
                    statusFilter === f.id
                      ? "bg-[#823690] text-white"
                      : "bg-[#f6f3f7] text-[#321537]"
                  )}
                >
                  {isEn ? f.en : f.ar}
                </button>
              ))}
            </div>

            {filteredBookings.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[rgba(50,21,55,0.1)] p-12 text-center space-y-3">
                <Car className="w-10 h-10 mx-auto text-[#823690]/50" />
                <p className="font-bold text-[#321537]">
                  {isEn
                    ? "No bookings match this filter yet."
                    : "لا توجد حجوزات في هذه القائمة حالياً."}
                </p>
                <Link
                  href="/booking"
                  className="lua-btn lua-btn--primary lua-btn--sm inline-flex"
                >
                  {isEn ? "Book Your First Car" : "احجز سيارتك الآن"}
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((bk) => {
                  const st = STATUS_META[bk.status];
                  const canCancel =
                    bk.status === "abandoned" ||
                    bk.status === "pending" ||
                    bk.status === "confirmed";
                  const waUrl = buildWhatsAppUrl(
                    [
                      `مرحبًا فريق لوا، أستفسر عن حجزي رقم ${bk.reference} (${bk.vehicleName}).`,
                    ],
                    site.contact.whatsapp
                  );
                  return (
                    <div
                      key={bk.id}
                      className="rounded-2xl bg-white border border-[rgba(50,21,55,0.12)] p-5 space-y-4 shadow-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[rgba(50,21,55,0.08)]">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              dir="ltr"
                              className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#321537] text-[#f9cc10]"
                            >
                              {bk.reference}
                            </span>
                            <span
                              className={cn(
                                "px-3 py-1 rounded-full border text-xs font-bold",
                                st.cls
                              )}
                            >
                              {isEn ? st.labelEn : st.labelAr}
                            </span>
                            {bk.paymentStatus === "paid" && (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                                {isEn ? "Paid Online ✅" : "مدفوع ✅"}
                              </span>
                            )}
                            {bk.status === "confirmed" && bk.handoverStatus && (
                              <span className="px-2.5 py-1 rounded-full bg-[#f6eef8] text-[#823690] text-[11px] font-bold">
                                {bk.handoverStatus === "ready"
                                  ? isEn
                                    ? "Ready at Branch"
                                    : "السيارة جاهزة في الفرع"
                                  : bk.handoverStatus === "preparing"
                                  ? isEn
                                    ? "Preparing Vehicle"
                                    : "جاري تجهيز السيارة"
                                  : bk.handoverStatus === "handed_over"
                                  ? isEn
                                    ? "Handed Over"
                                    : "تم استلام السيارة"
                                  : isEn
                                  ? "Scheduled"
                                  : "مجدول للتسليم"}
                              </span>
                            )}
                          </div>
                          <h3
                            className="text-lg font-bold text-[#321537] mt-2"
                            dir="ltr"
                          >
                            {bk.vehicleName}
                          </h3>
                        </div>

                        <div className="text-end">
                          <p className="text-xl font-extrabold text-[#823690]">
                            {formatCurrency(bk.total, locale)}
                          </p>
                          <p className="text-[11px] text-[#6c5c71]">
                            {bk.days} {isEn ? "days" : "أيام"} •{" "}
                            {bk.paymentMethod.toUpperCase()}
                          </p>
                        </div>
                      </div>

                      {/* Order Tracking Progress */}
                      {bk.status !== "cancelled" && (
                        <div className="grid grid-cols-3 gap-2 text-[11px] font-bold">
                          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {isEn ? "Request Created" : "تم إنشاء الطلب"}
                            </span>
                          </div>
                          <div
                            className={cn(
                              "p-2 rounded-lg flex items-center gap-1.5",
                              bk.status === "confirmed" ||
                                bk.status === "completed"
                                ? "bg-emerald-50 text-emerald-800"
                                : bk.status === "pending"
                                ? "bg-amber-50 text-amber-800"
                                : "bg-orange-50 text-orange-800"
                            )}
                          >
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {bk.status === "confirmed" ||
                              bk.status === "completed"
                                ? isEn
                                  ? "Approved & Notified"
                                  : "تم القبول والتأكيد"
                                : bk.status === "pending"
                                ? isEn
                                  ? "Under Review"
                                  : "بانتظار القبول"
                                : isEn
                                ? "Awaiting Checkout"
                                : "متوقف عند الدفع"}
                            </span>
                          </div>
                          <div
                            className={cn(
                              "p-2 rounded-lg flex items-center gap-1.5",
                              bk.status === "completed" ||
                                bk.handoverStatus === "handed_over"
                                ? "bg-emerald-50 text-emerald-800"
                                : "bg-[#f6f3f7] text-[#6c5c71]"
                            )}
                          >
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {isEn ? "Branch Handover" : "التسليم من الفرع"}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#faf8fc] p-3.5 rounded-xl">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-[#823690] shrink-0 mt-0.5" />
                          <div>
                            <p className="text-[#6c5c71]">
                              {isEn ? "Branch / Pickup" : "الفرع ونقطة الاستلام"}
                            </p>
                            <p className="font-bold text-[#321537]">
                              {bk.assignedBranch || `${bk.city} — ${bk.pickupLocation || ""}`}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Calendar className="w-4 h-4 text-[#823690] shrink-0 mt-0.5" />
                          <div>
                            <p className="text-[#6c5c71]">
                              {isEn ? "Dates" : "فترة الإيجار"}
                            </p>
                            <p className="font-bold text-[#321537]">
                              {formatArabicDate(bk.pickupDate, locale)} →{" "}
                              {formatArabicDate(bk.dropoffDate, locale)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <CreditCard className="w-4 h-4 text-[#823690] shrink-0 mt-0.5" />
                          <div>
                            <p className="text-[#6c5c71]">
                              {isEn ? "Registered ID" : "الهوية والرخصة"}
                            </p>
                            <p className="font-bold text-[#321537]">
                              {getIdTypeLabel(bk.idType, isEn)}:{" "}
                              <bdi dir="ltr">{bk.idNumber || "—"}</bdi>
                            </p>
                          </div>
                        </div>
                      </div>

                      {bk.adminNotes && (
                        <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200 text-xs text-sky-900">
                          <strong>
                            {isEn ? "Team Note:" : "ملاحظة فريق لوا:"}
                          </strong>{" "}
                          {bk.adminNotes}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap gap-2">
                          {bk.status === "abandoned" && (
                            <Link
                              href={`/booking?vehicle=${encodeURIComponent(
                                bk.vehicleSlug
                              )}&city=${encodeURIComponent(
                                bk.city
                              )}&pickup=${encodeURIComponent(
                                bk.pickupDate
                              )}&dropoff=${encodeURIComponent(
                                bk.dropoffDate
                              )}&draft=${bk.id}`}
                              className="lua-btn lua-btn--primary lua-btn--sm"
                            >
                              <span>
                                {isEn
                                  ? "Complete Reservation"
                                  : "استكمال الحجز والدفع"}
                              </span>
                            </Link>
                          )}
                          {bk.status !== "cancelled" && (
                            <button
                              type="button"
                              onClick={() => printBookingInvoice(bk, site)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] text-xs font-bold cursor-pointer transition-colors"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>{isEn ? "Invoice PDF" : "الفاتورة PDF"}</span>
                            </button>
                          )}
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#128c4a]/10 text-[#128c4a] text-xs font-bold hover:bg-[#128c4a] hover:text-white transition-colors"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            <span>
                              {isEn ? "Support WhatsApp" : "متابعة عبر واتساب"}
                            </span>
                          </a>
                        </div>

                        {canCancel && (
                          <div>
                            {confirmCancelId === bk.id ? (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={busyBookingId === bk.id}
                                  onClick={() => void handleCancelBooking(bk)}
                                  className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                                >
                                  {isEn ? "Confirm Cancel" : "تأكيد الإلغاء"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(null)}
                                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                                >
                                  {isEn ? "Keep" : "تراجع"}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(bk.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 text-xs font-bold cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>
                                  {isEn ? "Cancel Booking" : "إلغاء الطلب"}
                                </span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl bg-white border border-[rgba(50,21,55,0.12)] p-6 space-y-4 max-w-2xl"
          >
            <h3 className="text-base font-bold text-[#321537]">
              {isEn
                ? "Customer Identity & Driver Credentials"
                : "بيانات الحساب والهوية ورخصة القيادة"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  {isEn ? "Full Name *" : "الاسم الكامل *"}
                </label>
                <input
                  type="text"
                  required
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="lua-input-field"
                />
              </div>
              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  {isEn ? "Mobile Number *" : "رقم الجوال *"}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  required
                  value={profPhone}
                  onChange={(e) => setProfPhone(e.target.value)}
                  placeholder="+9665XXXXXXXX / +2010..."
                  className={cn("lua-input-field", !isEn && "text-end")}
                />
              </div>
              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  {isEn ? "Identity Type" : "نوع الهوية"}
                </label>
                <select
                  value={profIdType}
                  onChange={(e) =>
                    setProfIdType(e.target.value as CustomerIdentityType)
                  }
                  className="lua-input-field"
                >
                  {ID_TYPE_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {isEn ? o.labelEn : o.labelAr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  {isEn ? "ID / Iqama / Passport Number" : "رقم الهوية / الإقامة / الجواز"}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={profIdNumber}
                  onChange={(e) => setProfIdNumber(e.target.value)}
                  className={cn("lua-input-field", !isEn && "text-end")}
                />
              </div>
              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  {isEn ? "Date of Birth" : "تاريخ الميلاد"}
                </label>
                <input
                  type="date"
                  dir="ltr"
                  value={profDob}
                  onChange={(e) => setProfDob(e.target.value)}
                  className="lua-input-field"
                />
              </div>
              <div>
                <label className="block font-bold text-[#321537] mb-1">
                  {isEn ? "Driver's License Number" : "رقم رخصة القيادة"}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={profLicense}
                  onChange={(e) => setProfLicense(e.target.value)}
                  className={cn("lua-input-field", !isEn && "text-end")}
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="lua-btn lua-btn--primary lua-btn--sm"
              >
                {savingProfile
                  ? isEn
                    ? "Saving..."
                    : "جاري الحفظ..."
                  : isEn
                  ? "Save Profile"
                  : "حفظ البيانات"}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
