import type {
  AdminFaqGroupRecord,
  AdminPermission,
  AdminReviewRecord,
  AdminServiceRecord,
  AdminUser,
  AdminUserRecord,
  AdminVehicleRecord,
  AnalyticsPayload,
  BookingAddonRecord,
  BookingRecord,
  BootstrapPayload,
  Brand,
  CityItem,
  CouponRecord,
  CustomerIdentityType,
  CustomerProfile,
  DashboardStats,
  InquiryRecord,
  SketchfabSearchResult,
  Vehicle,
  VehicleEnTranslation,
  VehicleRatingBundle,
  VehicleReview,
} from "@/types";

export const API_BASE_URL = (
  (typeof window !== "undefined" &&
  (window as Window & { __LUA_API_URL__?: string }).__LUA_API_URL__) ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000/api/v1"
).replace(/\/$/, "");

const TOKEN_STORAGE_KEY = "lua_admin_token";
const CUSTOMER_TOKEN_STORAGE_KEY = "lua_customer_token";

export function getCustomerToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(CUSTOMER_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setCustomerToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CUSTOMER_TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearCustomerToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CUSTOMER_TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

function customerTokenOrThrow(): string {
  const token = getCustomerToken();
  if (!token) {
    throw new ApiError("يرجى تسجيل الدخول أو إنشاء حساب أولًا.", 401);
  }
  return token;
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearAdminToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string | null; timeoutMs?: number } = {}
): Promise<T> {
  const { token, timeoutMs = 10000, headers, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const reqHeaders = new Headers(headers);
  reqHeaders.set("Accept", "application/json");
  if (!(rest.body instanceof FormData) && !reqHeaders.has("Content-Type")) {
    reqHeaders.set("Content-Type", "application/json");
  }
  if (token) {
    reqHeaders.set("Authorization", `Bearer ${token}`);
  }

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: reqHeaders,
      signal: controller.signal,
    });

    const text = await res.text();
    let json: Record<string, unknown> = {};
    try {
      json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    } catch {
      json = {};
    }

    if (!res.ok) {
      let msg =
        (typeof json.message === "string" && json.message) ||
        `HTTP ${res.status}`;
      if (json.errors && typeof json.errors === "object") {
        const firstErr = Object.values(
          json.errors as Record<string, unknown>
        )[0];
        if (Array.isArray(firstErr) && typeof firstErr[0] === "string") {
          msg = firstErr[0];
        }
      }
      throw new ApiError(msg, res.status);
    }

    return json as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(
        "انتهت مهلة الاتصال بالخادم — يرجى المحاولة مرة أخرى.",
        408
      );
    }
    if (
      err instanceof Error &&
      (err.name === "AbortError" || /aborted/i.test(err.message))
    ) {
      throw new ApiError(
        "انتهت مهلة الاتصال بالخادم — يرجى المحاولة مرة أخرى.",
        408
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function authTokenOrThrow(): string {
  const token = getAdminToken();
  if (!token) {
    throw new ApiError("يرجى تسجيل الدخول أولًا.", 401);
  }
  return token;
}

// =====================================================================
// Public Website API
// =====================================================================

export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await apiRequest<{ status: string }>("/health", {
      timeoutMs: 3500,
    });
    return res.status === "ok";
  } catch {
    return false;
  }
}

export async function fetchBootstrap(): Promise<BootstrapPayload> {
  return apiRequest<BootstrapPayload>("/bootstrap", {
    timeoutMs: 7000,
    cache: "no-store",
  });
}

export async function fetchVehicle(slug: string): Promise<{
  vehicle: Vehicle;
  en: VehicleEnTranslation;
  reviewBundle: VehicleRatingBundle;
  related: Vehicle[];
}> {
  return apiRequest(`/vehicles/${encodeURIComponent(slug)}`, {
    timeoutMs: 6000,
    cache: "no-store",
  });
}

export async function checkVehicleAvailability(
  slug: string,
  pickup: string,
  dropoff: string
): Promise<{
  available: boolean;
  conflictingCount: number;
  nextAvailableDate: string | null;
}> {
  const qs = new URLSearchParams({ pickup, dropoff }).toString();
  return apiRequest(`/vehicles/${encodeURIComponent(slug)}/availability?${qs}`, {
    timeoutMs: 6000,
    cache: "no-store",
  });
}

export async function validateCoupon(payload: {
  code: string;
  subtotal: number;
  customer_phone?: string;
  customer_email?: string;
}): Promise<{
  valid: boolean;
  discountAmount: number;
  coupon: CouponRecord;
  message: string;
  messageEn: string;
}> {
  return apiRequest("/coupons/validate", {
    method: "POST",
    body: JSON.stringify(payload),
    timeoutMs: 8000,
  });
}

export async function submitBooking(payload: {
  vehicle_slug: string;
  vehicle_name: string;
  city: string;
  pickup_location?: string;
  pickup_date: string;
  dropoff_date: string;
  days: number;
  with_chauffeur: boolean;
  addons: BookingAddonRecord[];
  payment_method: string;
  subtotal: number;
  coupon_code?: string | null;
  discount_amount?: number;
  vat_rate?: number;
  vat: number;
  total: number;
  deposit: number;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  flight_number?: string;
  notes?: string;
}): Promise<{ reference: string; booking: BookingRecord }> {
  return apiRequest("/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
    timeoutMs: 8000,
  });
}

export async function submitInquiry(payload: {
  type: string;
  name: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
  vehicle_slug?: string;
}): Promise<{ inquiry: InquiryRecord }> {
  return apiRequest("/inquiries", {
    method: "POST",
    body: JSON.stringify(payload),
    timeoutMs: 8000,
  });
}

export async function submitReview(
  slug: string,
  payload: {
    author: string;
    city?: string;
    rating: number;
    comment: string;
  }
): Promise<{ review: VehicleReview }> {
  return apiRequest(`/vehicles/${encodeURIComponent(slug)}/reviews`, {
    method: "POST",
    body: JSON.stringify(payload),
    timeoutMs: 8000,
  });
}

export const customerApi = {
  async register(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    id_type?: CustomerIdentityType;
    id_number?: string;
    date_of_birth?: string;
    license_number?: string;
  }): Promise<{ token: string; customer: CustomerProfile }> {
    const res = await apiRequest<{ token: string; customer: CustomerProfile }>(
      "/customer/register",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    setCustomerToken(res.token);
    return res;
  },

  async login(
    email: string,
    password: string
  ): Promise<{ token: string; customer: CustomerProfile }> {
    const res = await apiRequest<{ token: string; customer: CustomerProfile }>(
      "/customer/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );
    setCustomerToken(res.token);
    return res;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>("/customer/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(payload: {
    email: string;
    code: string;
    password: string;
  }): Promise<{ message: string }> {
    return apiRequest<{ message: string }>("/customer/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async me(): Promise<CustomerProfile> {
    const token = customerTokenOrThrow();
    const res = await apiRequest<{ customer: CustomerProfile }>(
      "/customer/me",
      { token }
    );
    return res.customer;
  },

  async logout() {
    const token = getCustomerToken();
    try {
      if (token) {
        await apiRequest("/customer/logout", { method: "POST", token });
      }
    } finally {
      clearCustomerToken();
    }
  },

  async updateProfile(payload: {
    name: string;
    phone: string;
    id_type?: CustomerIdentityType;
    id_number?: string;
    date_of_birth?: string;
    license_number?: string;
  }) {
    const token = customerTokenOrThrow();
    return apiRequest<{ message: string; customer: CustomerProfile }>(
      "/customer/profile",
      {
        method: "PUT",
        token,
        body: JSON.stringify(payload),
      }
    );
  },

  async getBookings(): Promise<BookingRecord[]> {
    const token = customerTokenOrThrow();
    const res = await apiRequest<{ items: BookingRecord[] }>(
      "/customer/bookings",
      { token }
    );
    return res.items;
  },

  async saveDraft(
    payload: Record<string, unknown>,
    keepalive = false
  ): Promise<BookingRecord | null> {
    const token = getCustomerToken();
    if (!token) return null;
    if (keepalive && typeof window !== "undefined") {
      try {
        void fetch(`${API_BASE_URL}/customer/bookings/draft`, {
          method: "POST",
          keepalive: true,
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      } catch {
        // ignore keepalive failure
      }
      return null;
    }
    const res = await apiRequest<{ booking: BookingRecord }>(
      "/customer/bookings/draft",
      {
        method: "POST",
        token,
        body: JSON.stringify(payload),
      }
    );
    return res.booking;
  },

  async createBooking(payload: {
    draft_id?: number | null;
    vehicle_slug: string;
    vehicle_name: string;
    city: string;
    pickup_location?: string;
    pickup_date: string;
    dropoff_date: string;
    days: number;
    with_chauffeur: boolean;
    addons: BookingAddonRecord[];
    payment_method: string;
    subtotal: number;
    coupon_code?: string | null;
    discount_amount?: number;
    vat_rate?: number;
    vat: number;
    total: number;
    deposit: number;
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    id_type: CustomerIdentityType;
    id_number: string;
    date_of_birth: string;
    license_number?: string;
    flight_number?: string;
    notes?: string;
    initiate_payment?: boolean;
    ga_client_id?: string;
    ga_session_id?: string;
  }): Promise<{ reference: string; booking: BookingRecord }> {
    const token = customerTokenOrThrow();
    return apiRequest("/customer/bookings", {
      method: "POST",
      token,
      timeoutMs: 35000,
      body: JSON.stringify(payload),
    });
  },

  async initiatePayment(payload: {
    reference?: string;
    booking_id?: number;
    gateway: string;
    frontend_origin?: string;
    tabby_qa?: boolean;
  }): Promise<{
    mode: "demo_sandbox" | "gateway";
    checkoutUrl: string;
    gateway: string;
    transactionId: string | null;
    reference: string;
    booking: BookingRecord;
  }> {
    const token = customerTokenOrThrow();
    return apiRequest("/customer/payments/initiate", {
      method: "POST",
      token,
      timeoutMs: 45000,
      body: JSON.stringify(payload),
    });
  },

  async verifyPayment(payload: {
    reference: string;
    gateway: string;
    transaction_id?: string | null;
    demo_result?: "paid" | "failed" | "cancelled";
  }): Promise<{
    verified: boolean;
    alreadyPaid: boolean;
    ga4ServerSent?: boolean;
    message: string;
    booking: BookingRecord;
    notificationResults?: {
      whatsapp?: { status: string; from?: string; detail?: string };
      email?: { status: string; to?: string | null; detail?: string };
    } | null;
  }> {
    const token = customerTokenOrThrow();
    return apiRequest("/customer/payments/verify", {
      method: "POST",
      token,
      timeoutMs: 45000,
      body: JSON.stringify(payload),
    });
  },

  async cancelBooking(id: number, reason?: string): Promise<BookingRecord> {
    const token = customerTokenOrThrow();
    const res = await apiRequest<{ booking: BookingRecord }>(
      `/customer/bookings/${id}/cancel`,
      {
        method: "POST",
        token,
        body: JSON.stringify({ reason }),
      }
    );
    return res.booking;
  },
};

// =====================================================================
// Sketchfab Fallback Mapper
// =====================================================================

function mapDirectSketchfabResults(
  rawResults: Array<{
    uid?: string;
    name?: string;
    isProtected?: boolean;
    faceCount?: number;
    likeCount?: number;
    thumbnails?: { images?: Array<{ url?: string; width?: number }> };
  }>
): SketchfabSearchResult[] {
  const out: SketchfabSearchResult[] = [];
  for (const model of rawResults) {
    if (model.isProtected || !model.uid) continue;
    const imgs = [...(model.thumbnails?.images ?? [])].sort(
      (a, b) => (b.width ?? 0) - (a.width ?? 0)
    );
    const thumb =
      imgs.find((img) => (img.width ?? 0) <= 900)?.url ?? imgs[0]?.url ?? null;
    out.push({
      uid: model.uid,
      name: model.name || "3D Vehicle Model",
      thumbnail: thumb,
      faceCount: Number(model.faceCount ?? 0),
      likeCount: Number(model.likeCount ?? 0),
      embedUrl: `https://sketchfab.com/models/${model.uid}/embed?autostart=1&ui_theme=dark&ui_infos=0`,
    });
    if (out.length >= 9) break;
  }
  return out;
}

// =====================================================================
// Admin Dashboard API (Sanctum Bearer)
// =====================================================================

export const adminApi = {
  async login(email: string, password: string) {
    const res = await apiRequest<{ token: string; user: AdminUser }>(
      "/admin/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );
    setAdminToken(res.token);
    return res;
  },

  async logout() {
    const token = getAdminToken();
    try {
      if (token) {
        await apiRequest("/admin/logout", { method: "POST", token });
      }
    } finally {
      clearAdminToken();
    }
  },

  async me(): Promise<AdminUser> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ user: AdminUser }>("/admin/me", { token });
    return res.user;
  },

  async updateProfile(payload: {
    name: string;
    email: string;
    current_password?: string;
    new_password?: string;
    new_password_confirmation?: string;
  }) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string; user: AdminUser }>("/admin/profile", {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    });
  },

  async getDashboard(): Promise<DashboardStats> {
    const token = authTokenOrThrow();
    const res = await apiRequest<
      { stats?: DashboardStats } & Partial<DashboardStats>
    >("/admin/dashboard", { token });
    return (res.stats ?? res) as DashboardStats;
  },

  async resetDashboard(payload: {
    bookings_mode: "none" | "non_active" | "all";
    clear_inquiries: boolean;
    reset_coupon_usage: boolean;
    confirm_phrase: string;
  }): Promise<{
    message: string;
    summary: {
      deletedBookings: number;
      deletedInquiries: number;
      resetCoupons: number;
    };
  }> {
    const token = authTokenOrThrow();
    return apiRequest("/admin/dashboard/reset", {
      method: "POST",
      token,
      timeoutMs: 25000,
      body: JSON.stringify(payload),
    });
  },

  async translateTexts(
    texts: string[],
    from: "ar" | "en" = "ar",
    to: "ar" | "en" = "en"
  ): Promise<string[]> {
    if (texts.length === 0) return [];
    const token = getAdminToken();
    if (token) {
      try {
        const res = await apiRequest<{ translations: string[] }>(
          "/admin/translate",
          {
            method: "POST",
            token,
            timeoutMs: 18000,
            body: JSON.stringify({ texts, from, to }),
          }
        );
        if (Array.isArray(res.translations) && res.translations.length === texts.length) {
          return res.translations;
        }
      } catch {
        // fallback below
      }
    }

    const out: string[] = [];
    for (const raw of texts) {
      const q = (raw ?? "").trim();
      if (!q || from === to) {
        out.push(q);
        continue;
      }
      try {
        const r = await fetch(
          `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(
            q
          )}`
        );
        if (r.ok) {
          const data = (await r.json()) as unknown;
          if (Array.isArray(data) && Array.isArray(data[0])) {
            const joined = (data[0] as unknown[])
              .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
              .join("")
              .trim();
            out.push(joined || q);
            continue;
          }
        }
      } catch {
        // ignore fallback error
      }
      out.push(q);
    }
    return out;
  },

  // --- Users & RBAC ---
  async getUsers(): Promise<AdminUserRecord[]> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ items: AdminUserRecord[] }>("/admin/users", {
      token,
    });
    return res.items;
  },

  async createUser(payload: {
    name: string;
    email: string;
    password: string;
    role: string;
    permissions: AdminPermission[];
    is_active: boolean;
    branch_city?: string | null;
    branch_location?: string | null;
  }): Promise<AdminUserRecord> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: AdminUserRecord }>("/admin/users", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    });
    return res.item;
  },

  async updateUser(
    id: number,
    payload: {
      name: string;
      email: string;
      password?: string;
      role: string;
      permissions: AdminPermission[];
      is_active: boolean;
      branch_city?: string | null;
      branch_location?: string | null;
    }
  ): Promise<AdminUserRecord> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: AdminUserRecord }>(
      `/admin/users/${id}`,
      {
        method: "PUT",
        token,
        body: JSON.stringify(payload),
      }
    );
    return res.item;
  },

  async deleteUser(id: number) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string }>(`/admin/users/${id}`, {
      method: "DELETE",
      token,
    });
  },

  async uploadImage(
    file: File,
    folder: "cars" | "videos" | "services" | "brands" | "site" | "general" = "general"
  ): Promise<{ path: string; url: string }> {
    const token = authTokenOrThrow();
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    return apiRequest<{ path: string; url: string }>("/admin/upload", {
      method: "POST",
      token,
      body: form,
      timeoutMs: 25000,
    });
  },

  async uploadVideo(file: File): Promise<{ path: string; url: string }> {
    const token = authTokenOrThrow();
    const form = new FormData();
    form.append("file", file);
    form.append("folder", "videos");
    return apiRequest<{ path: string; url: string }>("/admin/upload", {
      method: "POST",
      token,
      body: form,
      timeoutMs: 90000,
    });
  },

  async searchSketchfab(query: string): Promise<SketchfabSearchResult[]> {
    const q = query.trim();
    if (!q) return [];
    const token = getAdminToken();

    // 1. Try Laravel proxy endpoint
    if (token) {
      try {
        const res = await apiRequest<{ results: SketchfabSearchResult[] }>(
          `/admin/sketchfab/search?q=${encodeURIComponent(q)}`,
          { token, timeoutMs: 12000 }
        );
        if (Array.isArray(res.results) && res.results.length > 0) {
          return res.results;
        }
      } catch {
        // Fallback to direct Sketchfab API below
      }
    }

    // 2. Fallback: direct browser query to public Sketchfab v3 API
    const directRes = await fetch(
      `https://api.sketchfab.com/v3/search?type=models&sort_by=-likeCount&count=12&q=${encodeURIComponent(
        q
      )}`,
      { headers: { Accept: "application/json" } }
    );
    if (!directRes.ok) {
      throw new ApiError("تعذر البحث في مكتبة Sketchfab حاليًا.", directRes.status);
    }
    const json = (await directRes.json()) as {
      results?: Array<{
        uid?: string;
        name?: string;
        isProtected?: boolean;
        faceCount?: number;
        likeCount?: number;
        thumbnails?: { images?: Array<{ url?: string; width?: number }> };
      }>;
    };
    return mapDirectSketchfabResults(json.results ?? []);
  },

  // --- Vehicles ---
  async getVehicles(): Promise<AdminVehicleRecord[]> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ items: AdminVehicleRecord[] }>(
      "/admin/vehicles",
      { token }
    );
    return res.items;
  },

  async createVehicle(payload: Record<string, unknown>) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: AdminVehicleRecord }>(
      "/admin/vehicles",
      {
        method: "POST",
        token,
        body: JSON.stringify(payload),
      }
    );
    return res.item;
  },

  async updateVehicle(id: number, payload: Record<string, unknown>) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: AdminVehicleRecord }>(
      `/admin/vehicles/${id}`,
      {
        method: "PUT",
        token,
        body: JSON.stringify(payload),
      }
    );
    return res.item;
  },

  async deleteVehicle(id: number) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string }>(`/admin/vehicles/${id}`, {
      method: "DELETE",
      token,
    });
  },

  // --- Bookings ---
  async getBookings(status = "all"): Promise<BookingRecord[]> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ items: BookingRecord[] }>(
      `/admin/bookings?status=${encodeURIComponent(status)}`,
      { token }
    );
    return res.items;
  },

  async exportBookings(params: {
    from?: string;
    to?: string;
    date_by?: "pickup_date" | "created_at";
    status?: string;
    format?: "xls" | "csv";
  }): Promise<{ blob: Blob; filename: string }> {
    const token = authTokenOrThrow();
    const qs = new URLSearchParams();
    if (params.from) qs.set("from", params.from);
    if (params.to) qs.set("to", params.to);
    if (params.date_by) qs.set("date_by", params.date_by);
    if (params.status && params.status !== "all") qs.set("status", params.status);
    qs.set("format", params.format ?? "xls");

    const res = await fetch(`${API_BASE_URL}/admin/bookings/export?${qs.toString()}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
    });
    if (!res.ok) {
      throw new ApiError(`HTTP ${res.status}`, res.status);
    }
    const cd = res.headers.get("Content-Disposition") || "";
    const match = /filename="?([^";\n]+)"?/i.exec(cd);
    const ext = params.format === "csv" ? "csv" : "xls";
    const filename = match?.[1] || `lua-bookings.${ext}`;
    const blob = await res.blob();
    return { blob, filename };
  },

  // --- Analytics ---
  async getAnalytics(params?: {
    from?: string;
    to?: string;
    date_by?: "pickup_date" | "created_at";
  }): Promise<AnalyticsPayload> {
    const token = authTokenOrThrow();
    const qs = new URLSearchParams();
    if (params?.from) qs.set("from", params.from);
    if (params?.to) qs.set("to", params.to);
    if (params?.date_by) qs.set("date_by", params.date_by);
    const query = qs.toString();
    return apiRequest<AnalyticsPayload>(
      `/admin/analytics${query ? `?${query}` : ""}`,
      { token }
    );
  },

  // --- Coupons ---
  async getCoupons(): Promise<CouponRecord[]> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ items: CouponRecord[] }>("/admin/coupons", {
      token,
    });
    return res.items;
  },

  async createCoupon(payload: Record<string, unknown>): Promise<CouponRecord> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: CouponRecord }>("/admin/coupons", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    });
    return res.item;
  },

  async updateCoupon(
    id: number,
    payload: Record<string, unknown>
  ): Promise<CouponRecord> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: CouponRecord }>(
      `/admin/coupons/${id}`,
      {
        method: "PUT",
        token,
        body: JSON.stringify(payload),
      }
    );
    return res.item;
  },

  async deleteCoupon(id: number) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string }>(`/admin/coupons/${id}`, {
      method: "DELETE",
      token,
    });
  },

  async updateBooking(
    id: number,
    payload: {
      status: BookingRecord["status"];
      handover_status?: BookingRecord["handoverStatus"];
      payment_status?: BookingRecord["paymentStatus"];
      assigned_branch?: string;
      admin_notes?: string;
    }
  ) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{
      item: BookingRecord;
      notificationResults?: {
        whatsapp?: { status: string; from?: string; detail?: string };
        email?: { status: string; to?: string | null; detail?: string };
      } | null;
    }>(`/admin/bookings/${id}`, {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    });
    return res.item;
  },

  async resendBookingNotifications(id: number) {
    const token = authTokenOrThrow();
    return apiRequest<{
      item: BookingRecord;
      notificationResults: {
        whatsapp?: { status: string; from?: string; detail?: string };
        email?: { status: string; to?: string | null; detail?: string };
      };
    }>(`/admin/bookings/${id}/resend-notifications`, {
      method: "POST",
      token,
    });
  },

  async getBranchTasks(params?: {
    city?: string;
    handover?: string;
  }): Promise<{
    items: BookingRecord[];
    branches: Array<{ city: string; locations: string[] }>;
    lockedBranch: { city: string; location: string | null } | null;
  }> {
    const token = authTokenOrThrow();
    const qs = new URLSearchParams();
    if (params?.city && params.city !== "all") qs.set("city", params.city);
    if (params?.handover && params.handover !== "all")
      qs.set("handover", params.handover);
    const query = qs.toString();
    return apiRequest(`/admin/branch-tasks${query ? `?${query}` : ""}`, {
      token,
    });
  },

  async deleteBooking(id: number) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string }>(`/admin/bookings/${id}`, {
      method: "DELETE",
      token,
    });
  },

  // --- Inquiries ---
  async getInquiries(status = "all"): Promise<InquiryRecord[]> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ items: InquiryRecord[] }>(
      `/admin/inquiries?status=${encodeURIComponent(status)}`,
      { token }
    );
    return res.items;
  },

  async updateInquiry(id: number, status: InquiryRecord["status"]) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: InquiryRecord }>(
      `/admin/inquiries/${id}`,
      {
        method: "PUT",
        token,
        body: JSON.stringify({ status }),
      }
    );
    return res.item;
  },

  async deleteInquiry(id: number) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string }>(`/admin/inquiries/${id}`, {
      method: "DELETE",
      token,
    });
  },

  // --- Reviews ---
  async getReviews(): Promise<AdminReviewRecord[]> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ items: AdminReviewRecord[] }>(
      "/admin/reviews",
      { token }
    );
    return res.items;
  },

  async createReview(payload: {
    vehicle_id: number;
    author: string;
    author_en?: string;
    city: string;
    city_en?: string;
    rating: number;
    comment: string;
    comment_en?: string;
    verified?: boolean;
    is_approved?: boolean;
  }) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: AdminReviewRecord }>("/admin/reviews", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    });
    return res.item;
  },

  async updateReview(
    id: number,
    payload: Partial<{
      author: string;
      author_en: string;
      city: string;
      city_en: string;
      rating: number;
      comment: string;
      comment_en: string;
      verified: boolean;
      is_approved: boolean;
    }>
  ) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: AdminReviewRecord }>(
      `/admin/reviews/${id}`,
      {
        method: "PUT",
        token,
        body: JSON.stringify(payload),
      }
    );
    return res.item;
  },

  async deleteReview(id: number) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string }>(`/admin/reviews/${id}`, {
      method: "DELETE",
      token,
    });
  },

  // --- Services ---
  async getServices(): Promise<AdminServiceRecord[]> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ items: AdminServiceRecord[] }>(
      "/admin/services",
      { token }
    );
    return res.items;
  },

  async createService(payload: Record<string, unknown>) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: AdminServiceRecord }>(
      "/admin/services",
      {
        method: "POST",
        token,
        body: JSON.stringify(payload),
      }
    );
    return res.item;
  },

  async updateService(id: number, payload: Record<string, unknown>) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: AdminServiceRecord }>(
      `/admin/services/${id}`,
      {
        method: "PUT",
        token,
        body: JSON.stringify(payload),
      }
    );
    return res.item;
  },

  async deleteService(id: number) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string }>(`/admin/services/${id}`, {
      method: "DELETE",
      token,
    });
  },

  // --- Cities ---
  async getCities(): Promise<CityItem[]> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ items: CityItem[] }>("/admin/cities", {
      token,
    });
    return res.items;
  },

  async createCity(payload: Record<string, unknown>) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: CityItem }>("/admin/cities", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    });
    return res.item;
  },

  async updateCity(id: number, payload: Record<string, unknown>) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: CityItem }>(`/admin/cities/${id}`, {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    });
    return res.item;
  },

  async deleteCity(id: number) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string }>(`/admin/cities/${id}`, {
      method: "DELETE",
      token,
    });
  },

  // --- Brands ---
  async getBrands(): Promise<Brand[]> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ items: Brand[] }>("/admin/brands", {
      token,
    });
    return res.items;
  },

  async createBrand(payload: Record<string, unknown>) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: Brand }>("/admin/brands", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    });
    return res.item;
  },

  async updateBrand(id: number, payload: Record<string, unknown>) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: Brand }>(`/admin/brands/${id}`, {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    });
    return res.item;
  },

  async deleteBrand(id: number) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string }>(`/admin/brands/${id}`, {
      method: "DELETE",
      token,
    });
  },

  // --- FAQs ---
  async getFaqs(): Promise<AdminFaqGroupRecord[]> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ items: AdminFaqGroupRecord[] }>(
      "/admin/faqs",
      { token }
    );
    return res.items;
  },

  async createFaq(payload: Record<string, unknown>) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: AdminFaqGroupRecord }>("/admin/faqs", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    });
    return res.item;
  },

  async updateFaq(id: number, payload: Record<string, unknown>) {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ item: AdminFaqGroupRecord }>(
      `/admin/faqs/${id}`,
      {
        method: "PUT",
        token,
        body: JSON.stringify(payload),
      }
    );
    return res.item;
  },

  async deleteFaq(id: number) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string }>(`/admin/faqs/${id}`, {
      method: "DELETE",
      token,
    });
  },

  // --- Site Settings ---
  async getSettings(): Promise<Record<string, unknown>> {
    const token = authTokenOrThrow();
    const res = await apiRequest<{ settings: Record<string, unknown> }>(
      "/admin/settings",
      { token }
    );
    return res.settings;
  },

  async updateSettings(settings: Record<string, unknown>) {
    const token = authTokenOrThrow();
    return apiRequest<{ message: string; settings: Record<string, unknown> }>(
      "/admin/settings",
      {
        method: "PUT",
        token,
        body: JSON.stringify({ settings }),
      }
    );
  },
};
