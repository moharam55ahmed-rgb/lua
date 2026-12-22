import { getIdTypeLabel } from "@/lib/identity";
import { formatCurrency } from "@/lib/utils";
import type { BookingRecord, SiteConfig } from "@/types";

export const BOOKING_STATUS_INFO: Record<
  BookingRecord["status"],
  {
    labelAr: string;
    labelEn: string;
    badgeClass: string;
    printBg: string;
    printColor: string;
    printBorder: string;
  }
> = {
  abandoned: {
    labelAr: "غير مكتمل (توقف عند الدفع)",
    labelEn: "Incomplete (Awaiting Checkout)",
    badgeClass: "bg-orange-50 text-orange-800 border-orange-200",
    printBg: "#fff7ed",
    printColor: "#9a3412",
    printBorder: "#fed7aa",
  },
  pending: {
    labelAr: "قيد المراجعة",
    labelEn: "Pending Review",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    printBg: "#fffbeb",
    printColor: "#92400e",
    printBorder: "#fde68a",
  },
  confirmed: {
    labelAr: "مؤكد",
    labelEn: "Confirmed",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    printBg: "#ecfdf5",
    printColor: "#047857",
    printBorder: "#a7f3d0",
  },
  completed: {
    labelAr: "مكتمل",
    labelEn: "Completed",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    printBg: "#f0f9ff",
    printColor: "#0369a1",
    printBorder: "#bae6fd",
  },
  cancelled: {
    labelAr: "ملغي",
    labelEn: "Cancelled",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    printBg: "#fef2f2",
    printColor: "#b91c1c",
    printBorder: "#fecaca",
  },
};

export function getPaymentMethodLabel(method?: string | null): string {
  const key = (method || "").trim().toLowerCase();
  if (!key) return "—";
  const map: Record<string, string> = {
    tabby: "تابي (تقسيط)",
    tamara: "تمارا (تقسيط)",
    moyasar: "الدفع الإلكتروني (ميسر)",
    tap: "الدفع الإلكتروني (تاب)",
    mada: "بطاقة مدى",
    apple_pay: "Apple Pay",
    card: "بطاقة ائتمانية",
    visa: "بطاقة ائتمانية",
    credit_card: "بطاقة ائتمانية",
    bank_transfer: "تحويل بنكي",
    cash: "الدفع عند الاستلام",
    on_pickup: "الدفع عند الاستلام",
    whatsapp: "تنسيق عبر واتساب",
  };
  return map[key] ?? method!.toUpperCase();
}

export function getPaymentStatusInfo(status?: BookingRecord["paymentStatus"]): {
  labelAr: string;
  labelEn: string;
  cls: string;
  printBg: string;
  printColor: string;
  printBorder: string;
} {
  switch (status) {
    case "paid":
      return {
        labelAr: "مدفوع إلكترونياً ✅",
        labelEn: "Paid Online ✅",
        cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
        printBg: "#ecfdf5",
        printColor: "#047857",
        printBorder: "#a7f3d0",
      };
    case "pending":
      return {
        labelAr: "بانتظار الدفع",
        labelEn: "Awaiting Payment",
        cls: "bg-amber-50 text-amber-800 border-amber-200",
        printBg: "#fffbeb",
        printColor: "#92400e",
        printBorder: "#fde68a",
      };
    case "failed":
      return {
        labelAr: "لم يكتمل الدفع",
        labelEn: "Payment Failed",
        cls: "bg-red-50 text-red-700 border-red-200",
        printBg: "#fef2f2",
        printColor: "#b91c1c",
        printBorder: "#fecaca",
      };
    case "refunded":
      return {
        labelAr: "مسترد",
        labelEn: "Refunded",
        cls: "bg-slate-100 text-slate-700 border-slate-200",
        printBg: "#f1f5f9",
        printColor: "#334155",
        printBorder: "#cbd5e1",
      };
    default:
      return {
        labelAr: "غير مدفوع بعد",
        labelEn: "Unpaid",
        cls: "bg-[#f6f3f7] text-[#6c5c71] border-[#321537]/15",
        printBg: "#faf8fc",
        printColor: "#5c4d61",
        printBorder: "#e5dce9",
      };
  }
}

export interface InvoiceLineItem {
  title: string;
  detail: string;
  qtyLabel: string;
  unitPrice: number;
  total: number;
}

export interface InvoiceBreakdown {
  lines: InvoiceLineItem[];
  subtotal: number;
  discountAmount: number;
  couponCode: string | null;
  taxableSubtotal: number;
  vatRate: number;
  vat: number;
  total: number;
  deposit: number;
}

export function computeInvoiceBreakdown(
  booking: BookingRecord
): InvoiceBreakdown {
  const days = Math.max(1, booking.days || 1);
  const addons = Array.isArray(booking.addons) ? booking.addons : [];

  const addonLines: InvoiceLineItem[] = addons.map((addon) => {
    const qty = addon.flat ? 1 : days;
    const unit = Number(addon.pricePerDay ?? 0);
    const lineTotal = unit * qty;
    return {
      title: addon.title,
      detail: addon.flat ? "رسوم ثابتة لمرة واحدة" : `احتساب يومي (${days} أيام)`,
      qtyLabel: addon.flat ? "1 ×" : `${days} أيام`,
      unitPrice: unit,
      total: lineTotal,
    };
  });

  const addonsTotal = addonLines.reduce((acc, item) => acc + item.total, 0);
  const subtotal = Number(booking.subtotal ?? 0);
  const baseRentalTotal = Math.max(0, subtotal - addonsTotal);
  const baseUnitPrice = days > 0 ? Math.round(baseRentalTotal / days) : baseRentalTotal;

  const lines: InvoiceLineItem[] = [
    {
      title: `إيجار سيارة ${booking.vehicleName}`,
      detail: `من ${booking.pickupDate} إلى ${booking.dropoffDate} • ${
        booking.withChauffeur ? "مع سائق محترف" : "قيادة ذاتية"
      }`,
      qtyLabel: `${days} أيام`,
      unitPrice: baseUnitPrice,
      total: baseRentalTotal,
    },
    ...addonLines,
  ];

  const discountAmount = Math.max(0, Number(booking.discountAmount ?? 0));
  const taxableSubtotal = Math.max(0, subtotal - discountAmount);
  const vatRate = Number(booking.vatRate ?? 15);
  const vat = Number(booking.vat ?? 0);
  const total = Number(booking.total ?? 0);
  const deposit = Number(booking.deposit ?? 0);

  return {
    lines,
    subtotal,
    discountAmount,
    couponCode: booking.couponCode || null,
    taxableSubtotal,
    vatRate,
    vat,
    total,
    deposit,
  };
}

function escapeHtml(value: unknown): string {
  const str = value == null ? "" : String(value);
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolveLogoUrl(rawPath: string | undefined, origin: string): string {
  const path = rawPath || "/images/brand/logo-horizontal.webp";
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (!origin) return path;
  return `${origin.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

export function formatInvoiceIssueDate(createdAt?: string | null): string {
  if (createdAt && /^\d{4}-\d{2}-\d{2}/.test(createdAt)) {
    return createdAt.slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

export function buildBookingInvoiceHtml(
  booking: BookingRecord,
  site: SiteConfig,
  origin = ""
): string {
  const breakdown = computeInvoiceBreakdown(booking);
  const statusInfo =
    BOOKING_STATUS_INFO[booking.status] ?? BOOKING_STATUS_INFO.pending;
  const logoUrl = resolveLogoUrl(site.assets?.logoHorizontal, origin);
  const issueDate = formatInvoiceIssueDate(booking.createdAt);
  const branchText =
    booking.assignedBranch ||
    [booking.city, booking.pickupLocation].filter(Boolean).join(" — ") ||
    "—";
  const idTypeText = getIdTypeLabel(booking.idType, false);
  const paymentText = getPaymentMethodLabel(booking.paymentMethod);
  const paymentStatusMeta = getPaymentStatusInfo(booking.paymentStatus);

  const lineRowsHtml = breakdown.lines
    .map(
      (line, idx) => `
      <tr>
        <td class="col-num">${idx + 1}</td>
        <td>
          <div class="item-title">${escapeHtml(line.title)}</div>
          <div class="item-detail">${escapeHtml(line.detail)}</div>
        </td>
        <td class="col-qty">${escapeHtml(line.qtyLabel)}</td>
        <td class="col-price">${escapeHtml(formatCurrency(line.unitPrice, "ar"))}</td>
        <td class="col-total">${escapeHtml(formatCurrency(line.total, "ar"))}</td>
      </tr>`
    )
    .join("");

  const discountRowHtml =
    breakdown.discountAmount > 0
      ? `
      <div class="sum-row sum-discount">
        <span>خصم كوبون${
          breakdown.couponCode ? ` (${escapeHtml(breakdown.couponCode)})` : ""
        }</span>
        <span>-${escapeHtml(formatCurrency(breakdown.discountAmount, "ar"))}</span>
      </div>
      <div class="sum-row">
        <span>الصافي قبل الضريبة</span>
        <span>${escapeHtml(formatCurrency(breakdown.taxableSubtotal, "ar"))}</span>
      </div>`
      : "";

  const depositRowHtml =
    breakdown.deposit > 0
      ? `
      <div class="sum-deposit">
        <span>مبلغ التأمين المسترد (الضمان)</span>
        <strong>${escapeHtml(formatCurrency(breakdown.deposit, "ar"))}</strong>
      </div>`
      : "";

  const notesHtml = booking.notes
    ? `
      <div class="notes-box">
        <strong>ملاحظات العميل:</strong>
        <span>${escapeHtml(booking.notes)}</span>
      </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>فاتورة حجز ${escapeHtml(booking.reference)} — ${escapeHtml(site.name)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4;
      margin: 10mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #231327;
      font-family: 'Cairo', 'Tajawal', system-ui, -apple-system, sans-serif;
      font-size: 12px;
      line-height: 1.55;
      direction: rtl;
    }
    .invoice-sheet {
      width: 100%;
      max-width: 780px;
      margin: 0 auto;
      border: 1px solid #e5dce9;
      border-radius: 16px;
      overflow: hidden;
      background: #ffffff;
    }
    .header-banner {
      background: linear-gradient(135deg, #240d2a 0%, #321537 55%, #4a1d53 100%);
      color: #ffffff;
      padding: 20px 24px;
      border-bottom: 4px solid #f9cc10;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand-block {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .brand-logo {
      height: 44px;
      width: auto;
      object-fit: contain;
      display: block;
    }
    .brand-tagline {
      font-size: 11px;
      color: #eadcf0;
      margin: 0;
    }
    .invoice-meta {
      text-align: left;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 5px;
    }
    .inv-title {
      font-size: 19px;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
      line-height: 1.2;
    }
    .inv-subtitle {
      font-size: 10px;
      letter-spacing: 0.12em;
      color: #f9cc10;
      font-weight: 700;
      margin: 0;
    }
    .meta-pills {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 4px;
      flex-wrap: wrap;
      justify-content: flex-end;
    }
    .ref-pill {
      background: rgba(249, 204, 16, 0.16);
      border: 1px solid rgba(249, 204, 16, 0.6);
      color: #f9cc10;
      padding: 2px 10px;
      border-radius: 999px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-weight: 800;
      font-size: 12px;
      direction: ltr;
    }
    .status-pill {
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      border: 1px solid ${statusInfo.printBorder};
      background: ${statusInfo.printBg};
      color: ${statusInfo.printColor};
    }
    .issue-date {
      font-size: 11px;
      color: #eadcf0;
      margin: 2px 0 0;
    }
    .body-wrap {
      padding: 20px 24px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-bottom: 16px;
    }
    .info-card {
      background: #faf8fc;
      border: 1px solid #ede4f1;
      border-radius: 12px;
      padding: 12px 14px;
    }
    .info-card h3 {
      margin: 0 0 8px;
      font-size: 12px;
      font-weight: 800;
      color: #823690;
      border-bottom: 1px solid #ede4f1;
      padding-bottom: 5px;
    }
    .kv-list {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 10px;
    }
    .kv-item {
      font-size: 11px;
    }
    .kv-item.full {
      grid-column: span 2;
    }
    .kv-label {
      color: #6c5c71;
      display: block;
      font-size: 10px;
    }
    .kv-val {
      color: #231327;
      font-weight: 700;
      display: block;
      word-break: break-word;
    }
    .summary-strip {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      background: #f6f1f9;
      border: 1px solid #e6d8ec;
      border-radius: 12px;
      padding: 10px 12px;
      margin-bottom: 16px;
    }
    .strip-cell .kv-label {
      font-size: 10px;
      color: #6c5c71;
    }
    .strip-cell .kv-val {
      font-size: 11.5px;
      font-weight: 800;
      color: #321537;
    }
    table.items-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16px;
      border: 1px solid #e8dfed;
      border-radius: 10px;
      overflow: hidden;
    }
    table.items-table thead tr {
      background: #321537;
      color: #f9cc10;
    }
    table.items-table th {
      padding: 9px 10px;
      font-size: 11px;
      font-weight: 800;
      text-align: right;
    }
    table.items-table td {
      padding: 9px 10px;
      border-top: 1px solid #efe7f3;
      vertical-align: top;
      font-size: 11.5px;
    }
    table.items-table tbody tr:nth-child(even) {
      background: #fcfafd;
    }
    .col-num { width: 32px; text-align: center !important; color: #6c5c71; font-weight: 700; }
    .col-qty { width: 85px; font-weight: 700; color: #321537; }
    .col-price, .col-total { width: 105px; font-weight: 700; color: #321537; white-space: nowrap; }
    .col-total { color: #823690; font-weight: 800; }
    .item-title { font-weight: 800; color: #231327; }
    .item-detail { font-size: 10.5px; color: #6c5c71; margin-top: 2px; }
    .bottom-grid {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 16px;
      align-items: start;
    }
    .terms-seal-box {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .notes-box {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 10px;
      padding: 8px 11px;
      font-size: 11px;
      color: #78350f;
    }
    .terms-box {
      background: #faf8fc;
      border: 1px solid #ede4f1;
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 10.5px;
      color: #5c4d61;
    }
    .terms-box strong {
      display: block;
      color: #321537;
      margin-bottom: 4px;
      font-size: 11px;
    }
    .terms-box ul {
      margin: 0;
      padding-right: 16px;
    }
    .terms-box li {
      margin-bottom: 2px;
    }
    .seal-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding-top: 4px;
    }
    .seal-caption {
      font-size: 10.5px;
      color: #6c5c71;
    }
    .seal-caption strong {
      display: block;
      color: #321537;
      font-size: 11px;
    }
    .totals-box {
      border: 1px solid #e6d8ec;
      border-radius: 12px;
      overflow: hidden;
      background: #faf8fc;
    }
    .sum-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 13px;
      font-size: 11.5px;
      border-bottom: 1px solid #efe7f3;
      color: #321537;
    }
    .sum-discount {
      color: #047857;
      font-weight: 700;
    }
    .sum-grand {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 11px 13px;
      background: #321537;
      color: #ffffff;
      font-size: 13px;
      font-weight: 800;
    }
    .sum-grand strong {
      color: #f9cc10;
      font-size: 15px;
    }
    .sum-deposit {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 7px 13px;
      background: #f6f1f9;
      font-size: 11px;
      color: #5c4d61;
    }
    .sum-deposit strong {
      color: #321537;
    }
    .footer-bar {
      background: #faf8fc;
      border-top: 1px solid #e8dfed;
      padding: 10px 24px;
      text-align: center;
      font-size: 10.5px;
      color: #6c5c71;
    }
  </style>
</head>
<body>
  <div class="invoice-sheet">
    <header class="header-banner">
      <div class="brand-block">
        <img class="brand-logo" src="${escapeHtml(logoUrl)}" alt="${escapeHtml(site.name)}" />
        <p class="brand-tagline">${escapeHtml(site.tagline || "شريكك في كل وجهة.")}</p>
      </div>
      <div class="invoice-meta">
        <h1 class="inv-title">فاتورة حجز رسمية</h1>
        <p class="inv-subtitle">OFFICIAL BOOKING INVOICE</p>
        <div class="meta-pills">
          <span class="ref-pill">${escapeHtml(booking.reference)}</span>
          <span class="status-pill">${escapeHtml(statusInfo.labelAr)}</span>
        </div>
        <p class="issue-date">تاريخ الإصدار: <span dir="ltr">${escapeHtml(issueDate)}</span></p>
      </div>
    </header>

    <div class="body-wrap">
      <div class="info-grid">
        <div class="info-card">
          <h3>بيانات المنشأة</h3>
          <div class="kv-list">
            <div class="kv-item full">
              <span class="kv-label">الاسم التجاري</span>
              <span class="kv-val">${escapeHtml(site.name)} — ${escapeHtml(site.englishName)}</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">الرقم الموحد / واتساب</span>
              <span class="kv-val" dir="ltr">${escapeHtml(site.contact.phoneDisplay)}</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">البريد الإلكتروني</span>
              <span class="kv-val" dir="ltr">${escapeHtml(site.contact.email)}</span>
            </div>
            <div class="kv-item full">
              <span class="kv-label">المقر الرئيسي</span>
              <span class="kv-val">${escapeHtml(site.contact.hq)}</span>
            </div>
          </div>
        </div>

        <div class="info-card">
          <h3>بيانات العميل</h3>
          <div class="kv-list">
            <div class="kv-item full">
              <span class="kv-label">الاسم الكامل</span>
              <span class="kv-val">${escapeHtml(booking.customerName)}</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">رقم الجوال</span>
              <span class="kv-val" dir="ltr">${escapeHtml(booking.customerPhone)}</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">البريد الإلكتروني</span>
              <span class="kv-val" dir="ltr">${escapeHtml(booking.customerEmail || "—")}</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">نوع ورقم الهوية</span>
              <span class="kv-val">${escapeHtml(idTypeText)}${booking.idNumber ? ` (<span dir="ltr">${escapeHtml(booking.idNumber)}</span>)` : ""}</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">تاريخ الميلاد / الرخصة</span>
              <span class="kv-val" dir="ltr">${escapeHtml(booking.dateOfBirth || "—")} • ${escapeHtml(booking.licenseNumber || "—")}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="summary-strip">
        <div class="strip-cell">
          <span class="kv-label">السيارة</span>
          <span class="kv-val" dir="ltr">${escapeHtml(booking.vehicleName)}</span>
        </div>
        <div class="strip-cell">
          <span class="kv-label">فترة الإيجار</span>
          <span class="kv-val" dir="ltr">${escapeHtml(booking.pickupDate)} → ${escapeHtml(booking.dropoffDate)}</span>
        </div>
        <div class="strip-cell">
          <span class="kv-label">الفرع ونقطة الاستلام</span>
          <span class="kv-val">${escapeHtml(branchText)}</span>
        </div>
        <div class="strip-cell">
          <span class="kv-label">طريقة وحالة الدفع</span>
          <span class="kv-val">${escapeHtml(paymentText)}</span>
          <span style="display:inline-block;margin-top:3px;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:700;background:${paymentStatusMeta.printBg};color:${paymentStatusMeta.printColor};border:1px solid ${paymentStatusMeta.printBorder};">${escapeHtml(paymentStatusMeta.labelAr)}</span>
          ${booking.paymentTransactionId ? `<span class="kv-label" dir="ltr" style="margin-top:2px;font-family:ui-monospace,monospace;">TX: ${escapeHtml(booking.paymentTransactionId)}</span>` : ""}
        </div>
      </div>

      <table class="items-table">
        <thead>
          <tr>
            <th class="col-num">#</th>
            <th>البيان</th>
            <th>المدة / الكمية</th>
            <th>سعر الوحدة</th>
            <th>الإجمالي</th>
          </tr>
        </thead>
        <tbody>
          ${lineRowsHtml}
        </tbody>
      </table>

      <div class="bottom-grid">
        <div class="terms-seal-box">
          ${notesHtml}
          <div class="terms-box">
            <strong>ملاحظات وشروط التسليم</strong>
            <ul>
              <li>يشترط إبراز أصل الهوية ورخصة القيادة السارية عند استلام السيارة من الفرع.</li>
              <li>تخضع مبالغ التأمين والضمان لسياسة الفحص والاسترداد المعتمدة لدى ${escapeHtml(site.name)}.</li>
              <li>هذه الفاتورة صادرة إلكترونياً ومعتمدة ولا تتطلب توقيعاً أو ختماً ورقياً.</li>
            </ul>
          </div>
          <div class="seal-row">
            <svg width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <circle cx="32" cy="32" r="29" stroke="#321537" stroke-width="2.5" stroke-dasharray="4 3" />
              <circle cx="32" cy="32" r="23" fill="#321537" />
              <path d="M23 32.5L29 38.5L42 25.5" stroke="#f9cc10" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <div class="seal-caption">
              <strong>معتمدة إلكترونياً • LUA Car Rental</strong>
              <span>المرجع: <span dir="ltr">${escapeHtml(booking.reference)}</span></span>
            </div>
          </div>
        </div>

        <div class="totals-box">
          <div class="sum-row">
            <span>المجموع الفرعي</span>
            <strong>${escapeHtml(formatCurrency(breakdown.subtotal, "ar"))}</strong>
          </div>
          ${discountRowHtml}
          <div class="sum-row">
            <span>ضريبة القيمة المضافة (${escapeHtml(breakdown.vatRate)}%)</span>
            <strong>${escapeHtml(formatCurrency(breakdown.vat, "ar"))}</strong>
          </div>
          <div class="sum-grand">
            <span>الإجمالي المستحق شامل الضريبة</span>
            <strong>${escapeHtml(formatCurrency(breakdown.total, "ar"))}</strong>
          </div>
          ${depositRowHtml}
        </div>
      </div>
    </div>

    <footer class="footer-bar">
      ${escapeHtml(site.name)} — ${escapeHtml(site.englishName)} • الرقم الموحد <span dir="ltr">${escapeHtml(site.contact.phoneDisplay)}</span> •
      <span dir="ltr">${escapeHtml(site.contact.email)}</span> •
      <span dir="ltr">lua.sa</span>
    </footer>
  </div>
</body>
</html>`;
}

export function printBookingInvoice(
  booking: BookingRecord,
  site: SiteConfig
): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const html = buildBookingInvoiceHtml(booking, site, window.location.origin);
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.opacity = "0";
  iframe.style.pointerEvents = "none";

  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    iframe.remove();
    return;
  }

  let printed = false;
  let cleaned = false;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    window.setTimeout(() => {
      iframe.remove();
    }, 500);
  };

  const triggerPrint = () => {
    if (printed) return;
    printed = true;
    try {
      win.addEventListener("afterprint", cleanup, { once: true });
      win.focus();
      win.print();
    } finally {
      window.setTimeout(cleanup, 60000);
    }
  };

  doc.open();
  doc.write(html);
  doc.close();

  const imgs = Array.from(doc.querySelectorAll("img"));
  const waitForImages = Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        })
    )
  );

  const fallbackTimer = window.setTimeout(triggerPrint, 1500);
  waitForImages.then(() => {
    window.clearTimeout(fallbackTimer);
    window.setTimeout(triggerPrint, 120);
  });
}
