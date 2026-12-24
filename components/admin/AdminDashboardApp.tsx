"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarCheck,
  Car,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileEdit,
  Globe,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  Star,
  Sun,
  TicketPercent,
  Users,
  X,
} from "lucide-react";
import { adminApi, clearAdminToken } from "@/lib/api";
import { useSiteData } from "@/components/SiteDataProvider";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { OverviewPanel, type AdminTabId } from "@/components/admin/OverviewPanel";
import { VehiclesPanel } from "@/components/admin/VehiclesPanel";
import { VehicleEditorModal } from "@/components/admin/VehicleEditorModal";
import { BookingsPanel } from "@/components/admin/BookingsPanel";
import { BranchTasksPanel } from "@/components/admin/BranchTasksPanel";
import { AnalyticsPanel } from "@/components/admin/AnalyticsPanel";
import { CouponsPanel } from "@/components/admin/CouponsPanel";
import { InquiriesPanel } from "@/components/admin/InquiriesPanel";
import { ReviewsPanel } from "@/components/admin/ReviewsPanel";
import { ServicesPanel } from "@/components/admin/ServicesPanel";
import { CatalogCmsPanel } from "@/components/admin/CatalogCmsPanel";
import { PagesCmsPanel } from "@/components/admin/PagesCmsPanel";
import { PaymentsPanel } from "@/components/admin/PaymentsPanel";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { UsersPanel } from "@/components/admin/UsersPanel";
import { SiteSettingsPanel } from "@/components/admin/SiteSettingsPanel";
import "./admin-dark.css";
import type {
  AdminFaqGroupRecord,
  AdminPermission,
  AdminReviewRecord,
  AdminServiceRecord,
  AdminUser,
  AdminUserRecord,
  AdminVehicleRecord,
  BookingRecord,
  Brand,
  CityItem,
  CouponRecord,
  DashboardStats,
  InquiryRecord,
} from "@/types";

const NAV_LABELS: Record<AdminTabId, { title: string; subtitle: string }> = {
  overview: {
    title: "نظرة عامة",
    subtitle: "ملخص فوري لحالة الأسطول والحجوزات ورسائل العملاء",
  },
  vehicles: {
    title: "إدارة الأسطول والعرض التفاعلي",
    subtitle: "أضف السيارات وارفع صورها واربط كل سيارة بمجسم 3D أو فيديو عرض",
  },
  bookings: {
    title: "طلبات الحجز",
    subtitle: "مراجعة الحجوزات والسلات المتروكة وتصدير Excel حسب التاريخ",
  },
  branch_tasks: {
    title: "بوابة الفروع ومهام التسليم",
    subtitle: "عرض مهام التسليم لكل فرع مع بيانات الهوية والرخصة وتاريخ ميلاد العميل",
  },
  analytics: {
    title: "التحليلات والعملاء المتكررين",
    subtitle: "أكثر السيارات طلباً، تقارير الإيرادات، واكتشاف العملاء المتكررين لمكافأتهم",
  },
  coupons: {
    title: "كوبونات الخصم والولاء",
    subtitle: "إنشاء أكواد خصم عامة أو مخصصة لعملاء متكررين وإرسالها عبر واتساب",
  },
  inquiries: {
    title: "رسائل التواصل",
    subtitle: "رسائل نموذج تواصل معنا في الموقع — ورد مباشر بالواتساب أو البريد",
  },
  reviews: {
    title: "تقييمات العملاء",
    subtitle: "تعديل وحذف واعتماد التقييمات وإدارة شارة المستأجر الموثّق",
  },
  services: {
    title: "إدارة الخدمات (عربي وإنجليزي)",
    subtitle: "تعديل خدمات المطار والسائق والتأجير والتوصيل مع ترجمة تلقائية",
  },
  catalog: {
    title: "المدن والبراندات والأسئلة",
    subtitle: "إدارة مدن الخدمة ونقاط الاستلام وشعارات السيارات والأسئلة الشائعة",
  },
  pages: {
    title: "صفحات الموقع (من نحن / تواصل / الرئيسية)",
    subtitle: "تعديل كل نصوص وصور صفحات من نحن وتواصل معنا بالعربي والإنجليزي",
  },
  payments: {
    title: "الدفع والضريبة والخدمات الإضافية",
    subtitle: "تعديل نسبة الضريبة والخدمات الإضافية للحجز، وإدارة بوابات الدفع والتقسيط",
  },
  seo: {
    title: "التسويق ومحركات البحث (SEO)",
    subtitle: "إدارة عناوين الظهور في جوجل والكلمات المفتاحية وأكواد الحملات الإعلانية والتحليلات",
  },
  users: {
    title: "المستخدمون والصلاحيات",
    subtitle: "إضافة مديرين وموظفين وتحديد صلاحية كل قسم بدقة",
  },
  settings: {
    title: "الهوية والسياسات وحسابي",
    subtitle: "الشعارات والصور الأساسية والشروط والخصوصية وإعدادات حسابك",
  },
};

const TAB_PERMISSION_MAP: Record<AdminTabId, AdminPermission> = {
  overview: "dashboard",
  vehicles: "vehicles",
  bookings: "bookings",
  branch_tasks: "branch_tasks",
  analytics: "analytics",
  coupons: "coupons",
  inquiries: "inquiries",
  reviews: "reviews",
  services: "services",
  catalog: "catalog",
  pages: "pages",
  payments: "payments",
  seo: "seo",
  users: "users",
  settings: "settings",
};

const THEME_STORAGE_KEY = "lua_admin_theme";

export function AdminDashboardApp() {
  const { site, refresh: refreshPublicSite } = useSiteData();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    vehiclesCount: 0,
    availableVehiclesCount: 0,
    bookingsCount: 0,
    pendingBookingsCount: 0,
    confirmedBookingsCount: 0,
    unreadInquiriesCount: 0,
    reviewsCount: 0,
    estimatedRevenue: 0,
  });
  const [vehicles, setVehicles] = useState<AdminVehicleRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRecord[]>([]);
  const [services, setServices] = useState<AdminServiceRecord[]>([]);
  const [cities, setCities] = useState<CityItem[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [faqs, setFaqs] = useState<AdminFaqGroupRecord[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [prefillCouponCustomer, setPrefillCouponCustomer] = useState<{
    name: string;
    phone: string;
    email?: string | null;
  } | null>(null);
  const [paymentsSubTab, setPaymentsSubTab] = useState<"pricing" | "gateways">(
    "pricing"
  );

  const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] =
    useState<AdminVehicleRecord | null>(null);

  const [toast, setToast] = useState<{
    message: string;
    isError?: boolean;
  } | null>(null);

  const notify = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  }, []);

  useEffect(() => {
    try {
      setDarkMode(window.localStorage.getItem(THEME_STORAGE_KEY) === "dark");
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
      } catch {
        // ignore
      }
      return next;
    });
  };

  const hasPerm = useCallback(
    (perm: AdminPermission) => {
      if (!user) return false;
      if (user.role === "super_admin" || user.role === "admin") return true;
      return user.permissions?.includes(perm) ?? false;
    },
    [user]
  );

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const safe = async <T,>(
        perm: AdminPermission,
        fn: () => Promise<T>,
        fallback: T
      ): Promise<T> => {
        if (
          user.role !== "super_admin" &&
          user.role !== "admin" &&
          !user.permissions?.includes(perm)
        ) {
          return fallback;
        }
        try {
          return await fn();
        } catch {
          return fallback;
        }
      };

      const [dash, vehs, bks, inqs, revs, srvs, cts, brs, fqs, usrs, cpns] =
        await Promise.all([
          safe("dashboard", () => adminApi.getDashboard(), stats),
          safe("vehicles", () => adminApi.getVehicles(), []),
          safe("bookings", () => adminApi.getBookings(), []),
          safe("inquiries", () => adminApi.getInquiries(), []),
          safe("reviews", () => adminApi.getReviews(), []),
          safe("services", () => adminApi.getServices(), []),
          safe("catalog", () => adminApi.getCities(), []),
          safe("catalog", () => adminApi.getBrands(), []),
          safe("catalog", () => adminApi.getFaqs(), []),
          safe("users", () => adminApi.getUsers(), []),
          safe("coupons", () => adminApi.getCoupons(), []),
        ]);

      setStats(dash);
      setVehicles(vehs);
      setBookings(bks);
      setInquiries(inqs);
      setReviews(revs);
      setServices(srvs);
      setCities(cts);
      setBrands(brs);
      setFaqs(fqs);
      setUsers(usrs);
      setCoupons(cpns);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "تعذر تحديث بيانات لوحة التحكم.",
        true
      );
    } finally {
      setLoadingData(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, notify]);

  useEffect(() => {
    adminApi
      .me()
      .then((u) => {
        setUser(u);
      })
      .catch(() => {
        clearAdminToken();
        setUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (user) {
      void loadAll();
    }
  }, [user, loadAll]);

  const handleLogout = async () => {
    await adminApi.logout();
    setUser(null);
  };

  const openCouponForCustomer = useCallback(
    (customer: { name: string; phone: string; email?: string | null }) => {
      setPrefillCouponCustomer(customer);
      setActiveTab("coupons");
    },
    []
  );

  if (checkingAuth) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#1d0c21] text-white grid place-items-center"
      >
        <div className="text-center space-y-4">
          <img
            src={site.assets.logoHorizontal || "/images/brand/logo-horizontal.webp"}
            alt={site.name}
            className="h-14 w-auto mx-auto object-contain animate-pulse"
          />
          <p className="text-sm text-white/80">جاري التحقق من جلسة المدير...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AdminLogin
        onSuccess={(u) => {
          setUser(u);
        }}
      />
    );
  }

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const unreadCount = inquiries.filter((i) => i.status === "new").length;

  const allNavItems: Array<{
    id: AdminTabId;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
    { id: "vehicles", label: "الأسطول والـ 3D", icon: Car },
    {
      id: "bookings",
      label: "الحجوزات",
      icon: CalendarCheck,
      badge: pendingCount || undefined,
    },
    {
      id: "branch_tasks",
      label: "مهام الفروع والتسليم",
      icon: Building2,
    },
    { id: "analytics", label: "التحليلات والعملاء", icon: BarChart3 },
    {
      id: "coupons",
      label: "كوبونات الخصم",
      icon: TicketPercent,
      badge: coupons.length || undefined,
    },
    {
      id: "inquiries",
      label: "رسائل التواصل",
      icon: Inbox,
      badge: unreadCount || undefined,
    },
    { id: "reviews", label: "تقييمات العملاء", icon: Star },
    { id: "services", label: "الخدمات (AR / EN)", icon: Briefcase },
    { id: "catalog", label: "المدن والبراندات والأسئلة", icon: Layers },
    { id: "pages", label: "صفحات: من نحن / تواصل", icon: FileEdit },
    { id: "payments", label: "الدفع والضريبة والإضافات", icon: CreditCard },
    { id: "seo", label: "تحسين محركات البحث SEO", icon: Globe },
    { id: "users", label: "المستخدمون والصلاحيات", icon: Users },
    { id: "settings", label: "الهوية والسياسات وحسابي", icon: Settings },
  ];

  const navItems = allNavItems.filter(
    (item) => item.id === "settings" || hasPerm(TAB_PERMISSION_MAP[item.id])
  );

  const handleQuickConfirmBooking = async (bk: BookingRecord) => {
    try {
      const updated = await adminApi.updateBooking(bk.id, {
        status: "confirmed",
      });
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      void adminApi.getDashboard().then(setStats);
      notify(`تم تأكيد الحجز ${bk.reference}.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "تعذر تأكيد الحجز.", true);
    }
  };

  const openAddVehicleModal = () => {
    setEditingVehicle(null);
    setVehicleModalOpen(true);
  };

  return (
    <div
      dir="rtl"
      className={`min-h-screen bg-[#f8f6fa] text-[#231327] flex transition-colors ${
        darkMode ? "lua-admin-dark" : ""
      }`}
    >
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Royal Plum Luxury Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 start-0 z-50 h-screen w-[280px] shrink-0 bg-gradient-to-b from-[#240d28] via-[#1c0920] to-[#120515] text-white flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen
            ? "translate-x-0"
            : "max-lg:translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex-1 min-h-0 p-5 space-y-5 overflow-y-auto lua-sidebar-scroll">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/10 border border-[#f9cc10]/30 p-1.5 flex items-center justify-center shrink-0">
                <img
                  src={site.assets.logoSymbol || "/images/brand/logo-symbol.webp"}
                  alt={site.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="font-bold text-sm text-white">لوا لتأجير السيارات</p>
                <p className="text-[11px] text-[#f9cc10]">لوحة الإدارة الشاملة</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-[#f9cc10] text-[#321537] shadow-md"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        active
                          ? "bg-[#321537] text-[#f9cc10]"
                          : "bg-[#f9cc10] text-[#321537]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2.5 shrink-0">
          <div className="px-3 py-2 rounded-xl bg-white/6 text-xs">
            <p className="font-bold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-white/60 truncate" dir="ltr">
              {user.email}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#f9cc10]" />
              <span>معاينة الموقع</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              title="تسجيل الخروج"
              className="px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/35 text-red-200 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#321537]/10 px-4 sm:px-7 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#f6f3f7] text-[#321537]"
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#321537]">
                {NAV_LABELS[activeTab].title}
              </h1>
              <p className="text-xs text-[#6c5c71] hidden sm:block">
                {NAV_LABELS[activeTab].subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDarkMode}
              title={darkMode ? "التبديل للوضع الفاتح" : "التبديل للوضع الداكن"}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f6f3f7] text-[#321537] text-xs font-bold hover:bg-[#ebe4ee] cursor-pointer"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-[#f9cc10]" />
              ) : (
                <Moon className="w-4 h-4 text-[#823690]" />
              )}
              <span className="hidden md:inline">
                {darkMode ? "الوضع الفاتح" : "الوضع الداكن"}
              </span>
            </button>

            {hasPerm("vehicles") && (
              <button
                type="button"
                onClick={openAddVehicleModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold hover:bg-[#491e52] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">إضافة سيارة + 3D</span>
                <span className="sm:hidden">سيارة 3D</span>
              </button>
            )}

            <button
              type="button"
              disabled={loadingData}
              onClick={() => {
                void loadAll();
                void refreshPublicSite();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f6f3f7] text-[#321537] text-xs font-bold hover:bg-[#ebe4ee] cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">تحديث</span>
            </button>
          </div>
        </header>

        {/* Active Panel */}
        <main className="p-4 sm:p-7 flex-1">
          {activeTab === "overview" && (
            <OverviewPanel
              stats={stats}
              recentBookings={bookings}
              recentInquiries={inquiries}
              onNavigate={setActiveTab}
              onAddVehicle={openAddVehicleModal}
              onQuickConfirmBooking={handleQuickConfirmBooking}
              canResetDashboard={
                user.role === "super_admin" || user.role === "admin"
              }
              onResetDashboard={async (payload) => {
                const res = await adminApi.resetDashboard(payload);
                await loadAll();
                const parts: string[] = [];
                if (res.summary.deletedBookings > 0) {
                  parts.push(`${res.summary.deletedBookings} حجز`);
                }
                if (res.summary.deletedInquiries > 0) {
                  parts.push(`${res.summary.deletedInquiries} رسالة`);
                }
                if (res.summary.resetCoupons > 0) {
                  parts.push(`عدّاد ${res.summary.resetCoupons} كوبون`);
                }
                notify(
                  parts.length > 0
                    ? `تم التصفير بنجاح: ${parts.join(" • ")}`
                    : res.message
                );
                return res;
              }}
            />
          )}

          {activeTab === "vehicles" && hasPerm("vehicles") && (
            <VehiclesPanel
              vehicles={vehicles}
              onAdd={openAddVehicleModal}
              onEdit={(rec) => {
                setEditingVehicle(rec);
                setVehicleModalOpen(true);
              }}
              onUpdated={(updated) => {
                setVehicles((prev) =>
                  prev.map((v) => (v.id === updated.id ? updated : v))
                );
                void refreshPublicSite();
                void adminApi.getDashboard().then(setStats);
              }}
              onDeleted={(id) => {
                setVehicles((prev) => prev.filter((v) => v.id !== id));
                void refreshPublicSite();
                void adminApi.getDashboard().then(setStats);
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "bookings" && hasPerm("bookings") && (
            <BookingsPanel
              bookings={bookings}
              onUpdated={(updated) => {
                setBookings((prev) =>
                  prev.map((b) => (b.id === updated.id ? updated : b))
                );
                void adminApi.getDashboard().then(setStats);
              }}
              onDeleted={(id) => {
                setBookings((prev) => prev.filter((b) => b.id !== id));
                void adminApi.getDashboard().then(setStats);
              }}
              onGrantCoupon={
                hasPerm("coupons") ? openCouponForCustomer : undefined
              }
              onNotify={notify}
            />
          )}

          {activeTab === "branch_tasks" && hasPerm("branch_tasks") && (
            <BranchTasksPanel
              onBookingUpdated={(updated) => {
                setBookings((prev) =>
                  prev.map((b) => (b.id === updated.id ? updated : b))
                );
                void adminApi.getDashboard().then(setStats);
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "analytics" && hasPerm("analytics") && (
            <AnalyticsPanel
              onCreateCouponForCustomer={(cust) => {
                if (hasPerm("coupons")) {
                  openCouponForCustomer(cust);
                } else {
                  notify("لا تملك صلاحية إنشاء الكوبونات.", true);
                }
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "coupons" && hasPerm("coupons") && (
            <CouponsPanel
              coupons={coupons}
              prefillCustomer={prefillCouponCustomer}
              onClearPrefill={() => setPrefillCouponCustomer(null)}
              onSaved={(saved, isNew) => {
                setCoupons((prev) =>
                  isNew
                    ? [saved, ...prev]
                    : prev.map((c) => (c.id === saved.id ? saved : c))
                );
              }}
              onDeleted={(id) => {
                setCoupons((prev) => prev.filter((c) => c.id !== id));
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "inquiries" && hasPerm("inquiries") && (
            <InquiriesPanel
              inquiries={inquiries}
              onUpdated={(updated) => {
                setInquiries((prev) =>
                  prev.map((i) => (i.id === updated.id ? updated : i))
                );
                void adminApi.getDashboard().then(setStats);
              }}
              onDeleted={(id) => {
                setInquiries((prev) => prev.filter((i) => i.id !== id));
                void adminApi.getDashboard().then(setStats);
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "reviews" && hasPerm("reviews") && (
            <ReviewsPanel
              reviews={reviews}
              vehicles={vehicles}
              onCreated={(created) => {
                setReviews((prev) => [created, ...prev]);
                void refreshPublicSite();
                void adminApi.getDashboard().then(setStats);
              }}
              onUpdated={(updated) => {
                setReviews((prev) =>
                  prev.map((r) => (r.id === updated.id ? updated : r))
                );
                void refreshPublicSite();
              }}
              onDeleted={(id) => {
                setReviews((prev) => prev.filter((r) => r.id !== id));
                void refreshPublicSite();
                void adminApi.getDashboard().then(setStats);
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "services" && hasPerm("services") && (
            <ServicesPanel
              services={services}
              onSaved={(saved, isNew) => {
                setServices((prev) =>
                  isNew
                    ? [...prev, saved]
                    : prev.map((s) => (s.ar.dbId === saved.ar.dbId ? saved : s))
                );
                void refreshPublicSite();
              }}
              onDeleted={(dbId) => {
                setServices((prev) => prev.filter((s) => s.ar.dbId !== dbId));
                void refreshPublicSite();
              }}
              onPageSaved={() => {
                void refreshPublicSite();
              }}
              onOpenPricingSettings={
                hasPerm("payments")
                  ? () => {
                      setPaymentsSubTab("pricing");
                      setActiveTab("payments");
                    }
                  : undefined
              }
              onNotify={notify}
            />
          )}

          {activeTab === "catalog" && hasPerm("catalog") && (
            <CatalogCmsPanel
              cities={cities}
              brands={brands}
              faqs={faqs}
              onCitiesChange={(next) => {
                setCities(next);
                void refreshPublicSite();
              }}
              onBrandsChange={(next) => {
                setBrands(next);
                void refreshPublicSite();
              }}
              onFaqsChange={(next) => {
                setFaqs(next);
                void refreshPublicSite();
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "pages" && hasPerm("pages") && (
            <PagesCmsPanel
              onSaved={() => {
                void refreshPublicSite();
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "payments" && hasPerm("payments") && (
            <PaymentsPanel
              initialSubTab={paymentsSubTab}
              onSaved={() => {
                void refreshPublicSite();
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "seo" && hasPerm("seo") && (
            <SeoPanel
              onSaved={() => {
                void refreshPublicSite();
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "users" && hasPerm("users") && (
            <UsersPanel
              currentUser={user}
              users={users}
              cities={cities}
              onSaved={(saved, isNew) => {
                setUsers((prev) =>
                  isNew
                    ? [...prev, saved]
                    : prev.map((u) => (u.id === saved.id ? saved : u))
                );
                if (saved.id === user.id) {
                  setUser({
                    id: saved.id,
                    name: saved.name,
                    email: saved.email,
                    role: saved.role,
                    isActive: saved.isActive,
                    permissions: saved.permissions,
                  });
                }
              }}
              onDeleted={(id) => {
                setUsers((prev) => prev.filter((u) => u.id !== id));
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "settings" && (
            <SiteSettingsPanel
              user={user}
              onUserUpdated={setUser}
              onSavedSettings={() => {
                void refreshPublicSite();
              }}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {/* Add/Edit Vehicle Modal */}
      <VehicleEditorModal
        open={vehicleModalOpen}
        editing={editingVehicle}
        onClose={() => setVehicleModalOpen(false)}
        onSaved={(record, isNew) => {
          setVehicles((prev) =>
            isNew
              ? [...prev, record]
              : prev.map((v) => (v.id === record.id ? record : v))
          );
          setVehicleModalOpen(false);
          void refreshPublicSite();
          void adminApi.getDashboard().then(setStats);
          notify(
            isNew
              ? `تمت إضافة "${record.vehicle.name}" للأسطول بنجاح.`
              : `تم حفظ تعديلات "${record.vehicle.name}".`
          );
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 start-5 z-[400] flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold ${
            toast.isError
              ? "bg-red-600 text-white border-red-500"
              : "bg-[#321537] text-[#f9cc10] border-[#f9cc10]/30"
          }`}
        >
          {toast.isError ? (
            <ShieldAlert className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
