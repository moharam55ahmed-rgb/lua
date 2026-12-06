"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CalendarCheck,
  Car,
  CheckCircle2,
  ExternalLink,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  Star,
  X,
} from "lucide-react";
import { adminApi, clearAdminToken } from "@/lib/api";
import { useSiteData } from "@/components/SiteDataProvider";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { OverviewPanel, type AdminTabId } from "@/components/admin/OverviewPanel";
import { VehiclesPanel } from "@/components/admin/VehiclesPanel";
import { VehicleEditorModal } from "@/components/admin/VehicleEditorModal";
import { BookingsPanel } from "@/components/admin/BookingsPanel";
import { InquiriesPanel } from "@/components/admin/InquiriesPanel";
import { ReviewsPanel } from "@/components/admin/ReviewsPanel";
import { ServicesPanel } from "@/components/admin/ServicesPanel";
import { CatalogCmsPanel } from "@/components/admin/CatalogCmsPanel";
import { SiteSettingsPanel } from "@/components/admin/SiteSettingsPanel";
import type {
  AdminFaqGroupRecord,
  AdminReviewRecord,
  AdminServiceRecord,
  AdminUser,
  AdminVehicleRecord,
  BookingRecord,
  Brand,
  CityItem,
  DashboardStats,
  InquiryRecord,
} from "@/types";

const NAV_LABELS: Record<AdminTabId, { title: string; subtitle: string }> = {
  overview: {
    title: "نظرة عامة",
    subtitle: "ملخص فوري لحالة الأسطول والحجوزات ورسائل العملاء",
  },
  vehicles: {
    title: "إدارة الأسطول والمجسمات 3D",
    subtitle: "أضف السيارات وارفع صورها واربط كل سيارة بمجسم 3D تفاعلي",
  },
  bookings: {
    title: "طلبات الحجز",
    subtitle: "مراجعة الحجوزات وتأكيدها والتواصل مع العملاء",
  },
  inquiries: {
    title: "رسائل التواصل",
    subtitle: "متابعة استفسارات الأفراد والشركات والجهات الحكومية",
  },
  reviews: {
    title: "تقييمات العملاء",
    subtitle: "اعتماد التقييمات الجديدة وإدارة شارة المستأجر الموثّق",
  },
  services: {
    title: "إدارة الخدمات",
    subtitle: "تعديل خدمات المطار والسائق والتأجير المرن وتوصيل السيارة",
  },
  catalog: {
    title: "المدن والبراندات والأسئلة",
    subtitle: "إدارة مدن الخدمة ونقاط الاستلام وشعارات السيارات والأسئلة الشائعة",
  },
  settings: {
    title: "محتوى الموقع والإعدادات",
    subtitle: "غيّر الشعارات والصور والنصوص وأرقام التواصل والسياسات",
  },
};

export function AdminDashboardApp() {
  const { refresh: refreshPublicSite } = useSiteData();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [dash, vehs, bks, inqs, revs, srvs, cts, brs, fqs] =
        await Promise.all([
          adminApi.getDashboard(),
          adminApi.getVehicles(),
          adminApi.getBookings(),
          adminApi.getInquiries(),
          adminApi.getReviews(),
          adminApi.getServices(),
          adminApi.getCities(),
          adminApi.getBrands(),
          adminApi.getFaqs(),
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
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "تعذر تحديث بيانات لوحة التحكم.",
        true
      );
    } finally {
      setLoadingData(false);
    }
  }, [notify]);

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

  if (checkingAuth) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#1d0c21] text-white grid place-items-center"
      >
        <div className="text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#f9cc10] text-[#321537] font-black text-xl grid place-items-center animate-pulse">
            L
          </div>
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

  const navItems: Array<{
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
      id: "inquiries",
      label: "رسائل التواصل",
      icon: Inbox,
      badge: unreadCount || undefined,
    },
    { id: "reviews", label: "تقييمات العملاء", icon: Star },
    { id: "services", label: "الخدمات", icon: Briefcase },
    { id: "catalog", label: "المدن والبراندات والأسئلة", icon: Layers },
    { id: "settings", label: "محتوى الموقع والإعدادات", icon: Settings },
  ];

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
    <div dir="rtl" className="min-h-screen bg-[#f8f6fa] text-[#231327] flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Royal Plum Luxury Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 start-0 z-50 h-screen w-[275px] shrink-0 bg-gradient-to-b from-[#240d28] via-[#1c0920] to-[#120515] text-white flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen
            ? "translate-x-0"
            : "max-lg:translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-5 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#f9cc10] text-[#321537] font-black text-lg grid place-items-center shrink-0">
                L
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

          <nav className="space-y-1.5">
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

        <div className="p-4 border-t border-white/10 space-y-2.5">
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
              onClick={openAddVehicleModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold hover:bg-[#491e52] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">إضافة سيارة + 3D</span>
              <span className="sm:hidden">سيارة 3D</span>
            </button>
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
            />
          )}

          {activeTab === "vehicles" && (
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

          {activeTab === "bookings" && (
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
              onNotify={notify}
            />
          )}

          {activeTab === "inquiries" && (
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

          {activeTab === "reviews" && (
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

          {activeTab === "services" && (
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
              onNotify={notify}
            />
          )}

          {activeTab === "catalog" && (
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
