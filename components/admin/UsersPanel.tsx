"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Plus,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import type {
  AdminPermission,
  AdminUser,
  AdminUserRecord,
  CityItem,
} from "@/types";

interface UsersPanelProps {
  currentUser: AdminUser;
  users: AdminUserRecord[];
  cities: CityItem[];
  onSaved: (user: AdminUserRecord, isNew: boolean) => void;
  onDeleted: (id: number) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const ROLE_META: Record<
  string,
  { label: string; desc: string; perms: AdminPermission[] }
> = {
  super_admin: {
    label: "مدير عام (Super Admin)",
    desc: "صلاحية كاملة على جميع الأقسام وإدارة المستخدمين",
    perms: [
      "dashboard",
      "vehicles",
      "bookings",
      "branch_tasks",
      "analytics",
      "coupons",
      "inquiries",
      "reviews",
      "services",
      "catalog",
      "pages",
      "payments",
      "seo",
      "settings",
      "users",
    ],
  },
  manager: {
    label: "مدير تشغيل (Operations Manager)",
    desc: "إدارة الأسطول، الحجوزات، الفروع، التحليلات، الكوبونات، الرسائل، وصفحات الموقع",
    perms: [
      "dashboard",
      "vehicles",
      "bookings",
      "branch_tasks",
      "analytics",
      "coupons",
      "inquiries",
      "reviews",
      "services",
      "catalog",
      "pages",
      "seo",
    ],
  },
  editor: {
    label: "محرر محتوى (Content Editor)",
    desc: "تعديل السيارات، الخدمات، المدن والبراندات، وصفحات الموقع",
    perms: ["dashboard", "vehicles", "services", "catalog", "pages", "reviews", "seo"],
  },
  bookings_agent: {
    label: "موظف حجوزات (Bookings Agent)",
    desc: "متابعة طلبات الحجز والفروع والتحليلات والكوبونات ورسائل التواصل",
    perms: ["dashboard", "bookings", "branch_tasks", "analytics", "coupons", "inquiries"],
  },
  branch_agent: {
    label: "مدير / موظف فرع (Branch / Agency)",
    desc: "متابعة مهام التسليم والاستلام وبيانات العملاء الخاصة بفرعه فقط",
    perms: ["dashboard", "branch_tasks", "bookings"],
  },
  viewer: {
    label: "مشاهد (Viewer)",
    desc: "عرض الإحصائيات العامة فقط بدون تعديل",
    perms: ["dashboard"],
  },
};

const PERMISSION_LABELS: Array<{ id: AdminPermission; label: string }> = [
  { id: "dashboard", label: "نظرة عامة والإحصائيات" },
  { id: "vehicles", label: "الأسطول والمجسمات 3D" },
  { id: "bookings", label: "طلبات الحجز والسلات المتروكة" },
  { id: "branch_tasks", label: "بوابة الفروع ومهام التسليم" },
  { id: "analytics", label: "التحليلات والعملاء المتكررين" },
  { id: "coupons", label: "كوبونات الخصم والولاء" },
  { id: "inquiries", label: "رسائل التواصل" },
  { id: "reviews", label: "تقييمات العملاء" },
  { id: "services", label: "الخدمات" },
  { id: "catalog", label: "المدن والبراندات والأسئلة" },
  { id: "pages", label: "صفحات الموقع (من نحن / تواصل)" },
  { id: "payments", label: "بوابات الدفع والتقسيط" },
  { id: "seo", label: "تحسين محركات البحث (SEO)" },
  { id: "settings", label: "الهوية والسياسات القانونية" },
  { id: "users", label: "إدارة المستخدمين والصلاحيات" },
];

export function UsersPanel({
  currentUser,
  users,
  cities,
  onSaved,
  onDeleted,
  onNotify,
}: UsersPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUserRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("bookings_agent");
  const [permissions, setPermissions] = useState<AdminPermission[]>(
    ROLE_META.bookings_agent.perms
  );
  const [branchCity, setBranchCity] = useState("");
  const [branchLocation, setBranchLocation] = useState("");
  const [isActive, setIsActive] = useState(true);

  const openModal = (rec: AdminUserRecord | null) => {
    setEditing(rec);
    if (rec) {
      setName(rec.name);
      setEmail(rec.email);
      setPassword("");
      const normalizedRole =
        rec.role === "admin"
          ? "super_admin"
          : ROLE_META[rec.role]
          ? rec.role
          : "editor";
      setRole(normalizedRole);
      setPermissions(rec.permissions);
      setBranchCity(rec.branchCity ?? "");
      setBranchLocation(rec.branchLocation ?? "");
      setIsActive(rec.isActive);
    } else {
      setName("");
      setEmail("");
      setPassword("");
      setRole("bookings_agent");
      setPermissions(ROLE_META.bookings_agent.perms);
      setBranchCity("");
      setBranchLocation("");
      setIsActive(true);
    }
    setModalOpen(true);
  };

  const handleRoleChange = (nextRole: string) => {
    setRole(nextRole);
    const preset = ROLE_META[nextRole];
    if (preset) {
      setPermissions([...preset.perms]);
    }
  };

  const togglePermission = (perm: AdminPermission) => {
    if (role === "super_admin") return;
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      onNotify("يرجى إدخال الاسم والبريد الإلكتروني.", true);
      return;
    }
    if (!editing && password.length < 6) {
      onNotify("كلمة المرور يجب أن تكون 6 أحرف على الأقل.", true);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        role,
        permissions:
          role === "super_admin" ? ROLE_META.super_admin.perms : permissions,
        is_active: isActive,
        branch_city: branchCity || null,
        branch_location: branchLocation || null,
        ...(password.trim() ? { password: password.trim() } : {}),
      };

      const saved = editing
        ? await adminApi.updateUser(editing.id, payload)
        : await adminApi.createUser({
            ...payload,
            password: password.trim(),
          });

      onSaved(saved, !editing);
      setModalOpen(false);
      onNotify(
        editing
          ? `تم تحديث صلاحيات "${saved.name}".`
          : `تمت إضافة المستخدم "${saved.name}" بنجاح.`
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حفظ بيانات المستخدم.",
        true
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (u: AdminUserRecord) => {
    try {
      await adminApi.deleteUser(u.id);
      onDeleted(u.id);
      setConfirmDeleteId(null);
      onNotify(`تم حذف حساب "${u.name}".`);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حذف المستخدم.",
        true
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#321537] text-sm">
            المستخدمون والصلاحيات ({users.length})
          </h3>
          <p className="text-xs text-[#6c5c71]">
            أضف موظفين جدد وحدد بدقة الأقسام المسموح لكل مستخدم بالوصول إليها أو تعديلها.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal(null)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مستخدم جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {users.map((u) => {
          const rKey = u.role === "admin" ? "super_admin" : u.role;
          const roleLabel = ROLE_META[rKey]?.label ?? u.role;
          const isSelf = u.id === currentUser.id;
          const confirming = confirmDeleteId === u.id;

          return (
            <article
              key={u.id}
              className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#321537] text-[#f9cc10] font-bold grid place-items-center shrink-0">
                    {u.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-[#321537] text-sm truncate">
                        {u.name}
                      </h4>
                      {isSelf && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f9cc10] text-[#321537]">
                          أنت
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6c5c71] truncate" dir="ltr">
                      {u.email}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    u.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {u.isActive ? (
                    <UserCheck className="w-3 h-3" />
                  ) : (
                    <UserX className="w-3 h-3" />
                  )}
                  <span>{u.isActive ? "نشط" : "موقوف"}</span>
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#faf8fc] border border-[#321537]/8 space-y-2">
                <p className="text-xs font-bold text-[#823690] inline-flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  <span>{roleLabel}</span>
                </p>
                {u.branchCity && (
                  <p className="text-[11px] font-bold text-[#321537]">
                    الفرع المسند: {u.branchCity}
                    {u.branchLocation ? ` — ${u.branchLocation}` : ""}
                  </p>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {u.permissions.map((p) => {
                    const lbl =
                      PERMISSION_LABELS.find((x) => x.id === p)?.label ?? p;
                    return (
                      <span
                        key={p}
                        className="px-2 py-0.5 rounded-md bg-white border border-[#321537]/10 text-[10px] font-semibold text-[#321537]"
                      >
                        {lbl}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#321537]/8">
                <button
                  type="button"
                  onClick={() => openModal(u)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#321537] text-white text-xs font-bold cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#f9cc10]" />
                  <span>تعديل الصلاحيات</span>
                </button>

                {!isSelf &&
                  (confirming ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleDelete(u)}
                        className="px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                      >
                        تأكيد الحذف
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(u.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  ))}
              </div>
            </article>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[300] bg-[#140818]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl rounded-3xl bg-white p-6 space-y-5 shadow-2xl max-h-[calc(100dvh-28px)] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#321537]/10 pb-3">
              <h3 className="text-lg font-bold text-[#321537]">
                {editing
                  ? `تعديل حساب: ${editing.name}`
                  : "إضافة مستخدم جديد للوحة التحكم"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#f6f3f7] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  الاسم الكامل *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  البريد الإلكتروني *
                </label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  {editing
                    ? "كلمة المرور الجديدة (اتركها فارغة للإبقاء)"
                    : "كلمة المرور *"}
                </label>
                <input
                  type="password"
                  dir="ltr"
                  required={!editing}
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6 أحرف على الأقل"
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  الدور الوظيفي
                </label>
                <select
                  value={role}
                  onChange={(e) => handleRoleChange(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2.5 text-sm bg-white"
                >
                  {Object.entries(ROLE_META).map(([k, meta]) => (
                    <option key={k} value={k}>
                      {meta.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Branch / Agency Assignment */}
            <div className="p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/10 space-y-3">
              <div>
                <p className="text-xs font-bold text-[#321537]">
                  تخصيص فرع / وكالة للموظف (اختياري — إلزامي لدور مدير/موظف فرع)
                </p>
                <p className="text-[11px] text-[#6c5c71]">
                  عند اختيار مدينة أو فرع معين لحساب <bdi dir="ltr">branch_agent</bdi> سيشاهد فقط طلبات ومهام العملاء المستلمين من هذا الفرع.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-[#321537] mb-1">
                    المدينة المسندة
                  </label>
                  <select
                    value={branchCity}
                    onChange={(e) => {
                      setBranchCity(e.target.value);
                      setBranchLocation("");
                    }}
                    className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2"
                  >
                    <option value="">كل المدن والفروع</option>
                    {cities.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#321537] mb-1">
                    الفرع / نقطة الاستلام (اختياري)
                  </label>
                  <select
                    disabled={!branchCity}
                    value={branchLocation}
                    onChange={(e) => setBranchLocation(e.target.value)}
                    className="w-full rounded-xl border border-[#321537]/15 bg-white px-3 py-2 disabled:opacity-50"
                  >
                    <option value="">جميع فروع المدينة</option>
                    {(cities.find((c) => c.name === branchCity)?.locations ?? []).map(
                      (loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#321537]">
                    الصلاحيات المخصصة للأقسام
                  </p>
                  <p className="text-[11px] text-[#6c5c71]">
                    {ROLE_META[role]?.desc}
                  </p>
                </div>
                {role === "super_admin" && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    كافة الصلاحيات مفعلة
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PERMISSION_LABELS.map((perm) => {
                  const checked =
                    role === "super_admin" || permissions.includes(perm.id);
                  return (
                    <label
                      key={perm.id}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                        checked
                          ? "bg-white border-[#823690]/40 text-[#321537]"
                          : "bg-white/60 border-[#321537]/10 text-[#6c5c71]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={role === "super_admin"}
                        checked={checked}
                        onChange={() => togglePermission(perm.id)}
                        className="w-4 h-4 accent-[#823690]"
                      />
                      <span>{perm.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs font-bold text-[#321537] cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-[#823690]"
              />
              <span>الحساب نشط ويُسمح له بتسجيل الدخول</span>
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
                className="px-5 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
              >
                {saving ? "جاري الحفظ..." : "حفظ المستخدم"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
