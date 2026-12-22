import type { Availability, FleetCategoryId } from "@/types";
import type { Locale } from "@/components/LanguageProvider";
import { SITE } from "@/data/site";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatCurrency(amount: number, locale: Locale = "ar"): string {
  const formatted = new Intl.NumberFormat("en-US").format(amount);
  return locale === "en" ? `SAR ${formatted}` : `${formatted} ر.س`;
}

export function formatArabicDate(iso: string, locale: Locale = "ar"): string {
  if (!iso) return "";
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  try {
    if (locale === "en") {
      return new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(parts[0], parts[1] - 1, parts[2]));
    }
    return new Intl.DateTimeFormat("ar", {
      calendar: "gregory",
      numberingSystem: "latn",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(parts[0], parts[1] - 1, parts[2]));
  } catch {
    return iso;
  }
}

export function todayISO(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function addDaysISO(baseIso: string, days: number): string {
  const parts = baseIso.split("-").map(Number);
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() + days);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function diffDays(startIso: string, endIso: string): number {
  if (!startIso || !endIso) return 1;
  const s = startIso.split("-").map(Number);
  const e = endIso.split("-").map(Number);
  const start = new Date(s[0], s[1] - 1, s[2]).getTime();
  const end = new Date(e[0], e[1] - 1, e[2]).getTime();
  const diff = Math.round((end - start) / 86400000);
  return Math.max(1, diff);
}

export function normalizeWhatsAppDigits(rawPhone?: string | null): string {
  const raw = (rawPhone || "").trim();
  if (!raw) return "";
  const hasPlus = raw.startsWith("+");
  let digits = raw.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (!hasPlus) {
    if (digits.startsWith("00")) {
      digits = digits.slice(2);
    } else if (digits.length === 10 && digits.startsWith("05")) {
      digits = `966${digits.slice(1)}`;
    } else if (digits.length === 9 && digits.startsWith("5")) {
      digits = `966${digits}`;
    }
  }
  return digits;
}

export function buildWhatsAppUrl(
  lines: string[],
  whatsappPhone?: string
): string {
  const text = lines.filter(Boolean).join("\n");
  const phone =
    normalizeWhatsAppDigits(whatsappPhone) ||
    normalizeWhatsAppDigits(SITE.contact.whatsapp);
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(
    text
  )}`;
}

export const CATEGORY_LABELS: Record<FleetCategoryId | "all", string> = {
  all: "الكل",
  business: "درجة الأعمال",
  first: "الدرجة الأولى",
  suv: "الدفع الرباعي",
  comfort: "الراحة",
  minivan: "الميني فان",
};

export const CATEGORY_LABELS_EN: Record<FleetCategoryId | "all", string> = {
  all: "All",
  business: "Business Class",
  first: "First Class",
  suv: "SUV",
  comfort: "Comfort",
  minivan: "Minivan",
};

export function getCategoryLabel(
  cat: FleetCategoryId | "all",
  locale: Locale = "ar"
): string {
  return locale === "en" ? CATEGORY_LABELS_EN[cat] : CATEGORY_LABELS[cat];
}

export const AVAILABILITY_META: Record<
  Availability,
  { label: string; labelEn: string; dotClass: string; badgeClass: string }
> = {
  available: {
    label: "متاحة الآن",
    labelEn: "Available",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  limited: {
    label: "توفر محدود",
    labelEn: "Limited",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-200",
  },
  "on-request": {
    label: "حسب الطلب",
    labelEn: "On Request",
    dotClass: "bg-[#823690]",
    badgeClass: "bg-[#f6eef8] text-[#321537] border-[#823690]/20",
  },
};
