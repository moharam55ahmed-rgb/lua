"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  IdCard,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  TicketPercent,
  User,
  X,
} from "lucide-react";
import {
  checkVehicleAvailability,
  customerApi,
  validateCoupon,
} from "@/lib/api";
import {
  ID_TYPE_OPTIONS,
  calculateAgeYears,
  validateCustomerIdentity,
} from "@/lib/identity";
import {
  addDaysISO,
  buildWhatsAppUrl,
  cn,
  diffDays,
  formatArabicDate,
  formatCurrency,
  getCategoryLabel,
  todayISO,
} from "@/lib/utils";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { PaymentBadges } from "@/components/PaymentBadges";
import {
  ApplePayLogo,
  MadaLogo,
  MastercardLogo,
  MoyasarLogo,
  TabbyLogo,
  TamaraLogo,
  VisaLogo,
} from "@/components/PaymentLogos";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";
import { useCustomerAuth } from "@/components/CustomerAuthProvider";
import { DatePickerField } from "@/components/DatePickerField";
import type { CouponRecord, CustomerIdentityType } from "@/types";

function readGaIdentifiers(): { gaClientId?: string; gaSessionId?: string } {
  if (typeof document === "undefined") return {};
  try {
    const cookies = document.cookie ? document.cookie.split(";") : [];
    let gaClientId: string | undefined;
    let gaSessionId: string | undefined;

    for (const entry of cookies) {
      const idx = entry.indexOf("=");
      if (idx === -1) continue;
      const name = entry.slice(0, idx).trim();
      const val = decodeURIComponent(entry.slice(idx + 1).trim());

      if (name === "_ga" && val) {
        const parts = val.split(".");
        if (parts.length >= 2) {
          const candidate = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
          if (/^\d+\.\d+$/.test(candidate)) {
            gaClientId = candidate;
          }
        }
      } else if (name.startsWith("_ga_") && !gaSessionId && val) {
        if (val.startsWith("GS1.")) {
          const parts = val.split(".");
          if (parts.length >= 3 && /^\d+$/.test(parts[2])) {
            gaSessionId = parts[2];
          }
        } else if (val.startsWith("GS2.")) {
          const segments = val.split(".");
          const payload = segments.slice(2).join(".");
          const match = payload.match(/(?:^|\$)s(\d+)(?:\$|$)/);
          if (match?.[1]) {
            gaSessionId = match[1];
          }
        }
      }
    }

    return { gaClientId, gaSessionId };
  } catch {
    return {};
  }
}

const PAYMENT_LOGO_MAP = {
  tabby: TabbyLogo,
  tamara: TamaraLogo,
  moyasar: MoyasarLogo,
} as const;

const TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
];

const ADDONS = [
  {
    id: "chauffeur",
    label: "سائق محترف",
    labelEn: "Professional Chauffeur",
    desc: "سائق بزي رسمي طوال مدة الحجز",
    descEn: "Uniformed chauffeur throughout your booking",
    pricePerDay: 450,
    flat: false,
  },
  {
    id: "fullInsurance",
    label: "تغطية تأمينية شاملة",
    labelEn: "Full Comprehensive Insurance",
    desc: "حماية إضافية وتقليل نسبة التحمل",
    descEn: "Extra protection and reduced deductible",
    pricePerDay: 120,
    flat: false,
  },
  {
    id: "airportMeet",
    label: "استقبال وتوصيل المطار VIP",
    labelEn: "VIP Airport Meet & Greet",
    desc: "استقبال من صالة الوصول مع المساعدة في الأمتعة",
    descEn: "Arrival hall reception with luggage assistance",
    pricePerDay: 250,
    flat: true,
  },
  {
    id: "childSeat",
    label: "مقعد أطفال آمن",
    labelEn: "Child Safety Seat",
    desc: "مقعد أطفال معتمد ومثبت مسبقًا",
    descEn: "Certified child seat pre-installed",
    pricePerDay: 45,
    flat: false,
  },
] as const;

const PAYMENT_OPTIONS = [
  {
    id: "tabby",
    label: "تقسيط عبر تابي (Tabby)",
    labelEn: "Installments via Tabby",
    sub: "4 دفعات شهرية بدون فوائد",
    subEn: "4 interest-free monthly payments",
    badge: "tabby",
    badgeClass: "bg-[#3bffc0]/30 text-[#064e3b] border-[#10b981]/35",
  },
  {
    id: "tamara",
    label: "تقسيط عبر تمارا (Tamara)",
    labelEn: "Installments via Tamara",
    sub: "قسّم المبلغ على 4 دفعات ميسّرة",
    subEn: "Split into 4 easy payments",
    badge: "tamara",
    badgeClass: "bg-[#ffede2] text-[#7c2d12] border-[#fb923c]/40",
  },
  {
    id: "moyasar",
    label: "الدفع الإلكتروني المباشر",
    labelEn: "Instant Online Payment",
    sub: "مدى • Apple Pay • فيزا • ماستركارد",
    subEn: "Mada • Apple Pay • Visa • Mastercard",
    badge: "Moyasar",
    badgeClass: "bg-[#ede9fe] text-[#3b0764] border-[#7c3aed]/30",
  },
] as const;

type PaymentId = (typeof PAYMENT_OPTIONS)[number]["id"];

interface BookingErrors {
  pickupCity?: string;
  pickupLocation?: string;
  returnCity?: string;
  pickupDate?: string;
  returnDate?: string;
  vehicleSlug?: string;
  fullName?: string;
  phone?: string;
  email?: string;
  idNumber?: string;
  dateOfBirth?: string;
  licenseNumber?: string;
  acceptedTerms?: string;
}

export function BookingFlow() {
  const { locale, isEn } = useLanguage();
  const { vehicles, vehiclesEn, cities, site, payments, bookingPricing } = useSiteData();
  const { customer, login: customerLogin, register: customerRegister } =
    useCustomerAuth();
  const Arrow = isEn ? ArrowRight : ArrowLeft;
  const params = useSearchParams();
  const today = todayISO();

  const liveAddons = useMemo(() => {
    const src =
      bookingPricing?.addons && bookingPricing.addons.length > 0
        ? bookingPricing.addons
        : ADDONS.map((a) => ({
            id: a.id,
            label: a.label,
            labelEn: a.labelEn,
            desc: a.desc,
            descEn: a.descEn,
            price: a.pricePerDay,
            flat: a.flat,
            enabled: true,
          }));
    return src.filter((a) => a.enabled);
  }, [bookingPricing]);

  const isTabbyQa = params.get("tabby_qa") === "1";

  const livePaymentOptions = useMemo(() => {
    const enabled = (payments ?? []).filter(
      (g) =>
        (g.enabled && g.id !== "tap") ||
        (isTabbyQa && g.id === "tabby" && g.mode === "sandbox")
    );
    if (enabled.length === 0) return PAYMENT_OPTIONS;
    return enabled.map((g) => {
      const fallback = PAYMENT_OPTIONS.find((p) => p.id === g.id);
      return {
        id: g.id as PaymentId,
        label: g.labelAr || fallback?.label || g.id,
        labelEn: g.labelEn || fallback?.labelEn || g.id,
        sub: g.subAr || fallback?.sub || "",
        subEn: g.subEn || fallback?.subEn || "",
        badge: g.badge || fallback?.badge || g.id,
      };
    });
  }, [payments, isTabbyQa]);

  const initialCity =
    cities.find((c) => c.name === params.get("city"))?.name ??
    cities[0]?.name ??
    "الرياض";

  const initialPickup = params.get("pickup") || today;
  const initialDropoff = params.get("dropoff") || addDaysISO(initialPickup, 3);
  const initialVehicle =
    vehicles.find((v) => v.slug === params.get("vehicle"))?.slug ??
    vehicles[0]?.slug ??
    "mercedes-s-class";
  const initialChauffeur = params.get("chauffeur") === "1";

  const [pickupCity, setPickupCity] = useState(initialCity);
  const [pickupLocationIdx, setPickupLocationIdx] = useState(0);
  const [sameReturn, setSameReturn] = useState(true);
  const [returnCity, setReturnCity] = useState(initialCity);
  const [returnLocationIdx, setReturnLocationIdx] = useState(0);

  const [pickupDate, setPickupDate] = useState(initialPickup);
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnDate, setReturnDate] = useState(initialDropoff);
  const [returnTime, setReturnTime] = useState("10:00");

  const [vehicleSlug, setVehicleSlug] = useState(initialVehicle);
  const initialColorParam = (params.get("color") || "").trim();
  const [selectedColorId, setSelectedColorId] = useState<string | null>(
    initialColorParam || null
  );
  const [selectedAddons, setSelectedAddons] = useState<string[]>(
    initialChauffeur ? ["chauffeur"] : []
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentId>(
    () => livePaymentOptions[0]?.id ?? "moyasar"
  );

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponRecord | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [idType, setIdType] = useState<CustomerIdentityType>("saudi");
  const [idNumber, setIdNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Inline Customer Auth Gate state (required before completing booking)
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [authPassword, setAuthPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Abandoned Checkout Auto-Draft state
  const initialDraftId = Number(params.get("draft")) || null;
  const draftBookingIdRef = useRef<number | null>(initialDraftId);
  const [reachedPaymentStep, setReachedPaymentStep] = useState(false);
  const [draftSavedNotice, setDraftSavedNotice] = useState(false);

  const [errors, setErrors] = useState<BookingErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [availabilityInfo, setAvailabilityInfo] = useState<{
    available: boolean;
    conflictingCount: number;
    nextAvailableDate: string | null;
  } | null>(null);

  // Auto-populate customer details whenever signed in
  useEffect(() => {
    if (!customer) return;
    setFullName((prev) => prev || customer.name || "");
    setPhone((prev) => prev || customer.phone || "");
    setEmail((prev) => prev || customer.email || "");
    if (customer.idType) setIdType(customer.idType);
    setIdNumber((prev) => prev || customer.idNumber || "");
    setDateOfBirth((prev) => prev || customer.dateOfBirth || "");
    setLicenseNumber((prev) => prev || customer.licenseNumber || "");
  }, [customer]);

  const pickupCityObj = useMemo(
    () => cities.find((c) => c.name === pickupCity) ?? cities[0],
    [cities, pickupCity]
  );
  const returnCityObj = useMemo(
    () => cities.find((c) => c.name === returnCity) ?? cities[0],
    [cities, returnCity]
  );
  const vehicle = useMemo(
    () => vehicles.find((v) => v.slug === vehicleSlug) ?? vehicles[0],
    [vehicles, vehicleSlug]
  );

  const vehicleColors = vehicle?.colors ?? [];
  const activeColor = useMemo(() => {
    if (!vehicleColors.length) return null;
    if (selectedColorId) {
      const match = vehicleColors.find(
        (c) =>
          c.id === selectedColorId ||
          c.name === selectedColorId ||
          c.nameEn === selectedColorId
      );
      if (match) return match;
    }
    return vehicleColors[0];
  }, [vehicleColors, selectedColorId]);

  const pickupLocText = isEn
    ? pickupCityObj.locationsEn[pickupLocationIdx] ?? pickupCityObj.locationsEn[0]
    : pickupCityObj.locations[pickupLocationIdx] ?? pickupCityObj.locations[0];
  const returnLocText = isEn
    ? returnCityObj.locationsEn[returnLocationIdx] ?? returnCityObj.locationsEn[0]
    : returnCityObj.locations[returnLocationIdx] ?? returnCityObj.locations[0];

  // Live check for overlapping confirmed (not-yet-returned) bookings on this vehicle
  useEffect(() => {
    if (!vehicle?.slug || !pickupDate || !returnDate || returnDate < pickupDate) {
      setAvailabilityInfo(null);
      return;
    }
    let cancelled = false;
    checkVehicleAvailability(vehicle.slug, pickupDate, returnDate)
      .then((res) => {
        if (!cancelled) setAvailabilityInfo(res);
      })
      .catch(() => {
        if (!cancelled) setAvailabilityInfo(null);
      });
    return () => {
      cancelled = true;
    };
  }, [vehicle?.slug, pickupDate, returnDate]);

  const days = diffDays(pickupDate, returnDate);
  const hasChauffeur = selectedAddons.includes("chauffeur");
  const baseRental = vehicle.pricePerDay * days;

  const addonsCost = selectedAddons.reduce((sum, id) => {
    const addon = liveAddons.find((a) => a.id === id);
    if (!addon) return sum;
    return sum + (addon.flat ? addon.price : addon.price * days);
  }, 0);

  const differentCityFee =
    !sameReturn && returnCity !== pickupCity
      ? bookingPricing?.differentCityFee ?? 350
      : 0;
  const subtotal = baseRental + addonsCost + differentCityFee;

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.minOrderAmount > 0 && subtotal < appliedCoupon.minOrderAmount) {
      return 0;
    }
    let disc =
      appliedCoupon.discountType === "percentage"
        ? Math.round((subtotal * appliedCoupon.discountValue) / 100)
        : appliedCoupon.discountValue;
    if (
      appliedCoupon.discountType === "percentage" &&
      appliedCoupon.maxDiscountAmount &&
      appliedCoupon.maxDiscountAmount > 0
    ) {
      disc = Math.min(disc, appliedCoupon.maxDiscountAmount);
    }
    return Math.max(0, Math.min(disc, subtotal));
  }, [appliedCoupon, subtotal]);

  const taxableSubtotal = Math.max(0, subtotal - discountAmount);
  const vatEnabled = bookingPricing?.vatEnabled ?? true;
  const vatRate = vatEnabled ? bookingPricing?.vatRate ?? 15 : 0;
  const vatLabel = isEn
    ? `${bookingPricing?.vatLabelEn || "VAT"} (${vatRate}%)`
    : `${bookingPricing?.vatLabelAr || "ضريبة القيمة المضافة"} (${vatRate}%)`;
  const vat = vatEnabled ? Math.round(taxableSubtotal * (vatRate / 100)) : 0;
  const total = taxableSubtotal + vat;

  const selectedPayment =
    livePaymentOptions.find((p) => p.id === paymentMethod) ??
    livePaymentOptions[0] ??
    PAYMENT_OPTIONS[0];

  useEffect(() => {
    if (
      livePaymentOptions.length > 0 &&
      !livePaymentOptions.some((o) => o.id === paymentMethod)
    ) {
      setPaymentMethod(livePaymentOptions[0].id);
    }
  }, [livePaymentOptions, paymentMethod]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError(
        isEn ? "Enter a promo code first." : "أدخل كود الخصم أولًا."
      );
      return;
    }
    setCheckingCoupon(true);
    setCouponError(null);
    setCouponMessage(null);
    try {
      const res = await validateCoupon({
        code,
        subtotal,
        customer_phone: phone.trim() || undefined,
        customer_email: email.trim() || undefined,
      });
      setAppliedCoupon(res.coupon);
      setCouponInput(res.coupon.code);
      setCouponMessage(isEn ? res.messageEn : res.message);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(
        err instanceof Error
          ? err.message
          : isEn
          ? "Invalid promo code."
          : "كود الخصم غير صالح."
      );
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponMessage(null);
    setCouponError(null);
  };

  const handlePickupCityChange = (nextCity: string) => {
    setPickupCity(nextCity);
    setPickupLocationIdx(0);
    if (sameReturn) {
      setReturnCity(nextCity);
      setReturnLocationIdx(0);
    }
  };

  const handleReturnCityChange = (nextCity: string) => {
    setReturnCity(nextCity);
    setReturnLocationIdx(0);
  };

  const buildDraftPayload = useCallback(() => {
    const addonPayloads = selectedAddons
      .map((id) => liveAddons.find((a) => a.id === id))
      .filter((a): a is (typeof liveAddons)[number] => Boolean(a))
      .map((a) => ({
        id: a.id,
        title: a.label,
        pricePerDay: a.price,
        flat: a.flat,
      }));

    return {
      draft_id: draftBookingIdRef.current,
      vehicle_slug: vehicle.slug,
      vehicle_name: vehicle.name,
      city: pickupCityObj.name,
      pickup_location: pickupLocText,
      pickup_date: pickupDate,
      dropoff_date: returnDate,
      days,
      with_chauffeur: hasChauffeur,
      addons: addonPayloads,
      payment_method: paymentMethod,
      subtotal,
      coupon_code: appliedCoupon && discountAmount > 0 ? appliedCoupon.code : null,
      discount_amount: discountAmount,
      vat_rate: vatRate,
      vat,
      total,
      deposit: vehicle.deposit,
      customer_name: customer?.name || fullName.trim() || "",
      customer_phone: customer?.phone || phone.trim() || "",
      customer_email: customer?.email || email.trim() || "",
      id_type: idType,
      id_number: idNumber.trim() || undefined,
      date_of_birth: dateOfBirth || undefined,
      license_number: hasChauffeur ? undefined : licenseNumber.trim() || undefined,
      notes: notes.trim() || undefined,
    };
  }, [
    selectedAddons,
    hasChauffeur,
    liveAddons,
    vehicle,
    pickupCityObj.name,
    pickupLocText,
    pickupDate,
    returnDate,
    days,
    paymentMethod,
    subtotal,
    appliedCoupon,
    discountAmount,
    vatRate,
    vat,
    total,
    fullName,
    customer,
    phone,
    email,
    idType,
    idNumber,
    dateOfBirth,
    licenseNumber,
    notes,
  ]);

  const flushDraft = useCallback(
    async (keepalive = false) => {
      if (!customer || confirmedRef) return;
      const effectiveName = (customer.name || fullName).trim();
      const effectivePhone = (customer.phone || phone).trim();
      const hasAnyProgress =
        reachedPaymentStep ||
        (effectiveName.length >= 2 &&
          effectivePhone.length >= 8 &&
          (idNumber.trim() !== "" || (!hasChauffeur && licenseNumber.trim() !== "") || dateOfBirth !== ""));
      if (!hasAnyProgress) return;
      try {
        const saved = await customerApi.saveDraft(buildDraftPayload(), keepalive);
        if (saved?.id) {
          draftBookingIdRef.current = saved.id;
          setDraftSavedNotice(true);
        }
      } catch {
        // ignore draft save errors
      }
    },
    [
      customer,
      confirmedRef,
      reachedPaymentStep,
      fullName,
      phone,
      idNumber,
      licenseNumber,
      hasChauffeur,
      dateOfBirth,
      buildDraftPayload,
    ]
  );

  // Auto-save abandoned checkout draft smoothly when payment section is reached or fields update
  useEffect(() => {
    if (!customer || confirmedRef) return;
    const effectiveName = (customer.name || fullName).trim();
    const effectivePhone = (customer.phone || phone).trim();
    const hasProgress =
      reachedPaymentStep ||
      (effectiveName.length >= 2 &&
        effectivePhone.length >= 8 &&
        idNumber.trim().length >= 4 &&
        dateOfBirth !== "" &&
        (hasChauffeur || licenseNumber.trim().length >= 4));
    if (!hasProgress) return;

    const timer = window.setTimeout(() => {
      void flushDraft(false);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [customer, confirmedRef, reachedPaymentStep, fullName, phone, idNumber, dateOfBirth, licenseNumber, hasChauffeur, paymentMethod, flushDraft]);

  // Capture page exit / hide as abandoned checkout with keepalive
  useEffect(() => {
    const onLeave = () => {
      if (document.visibilityState === "hidden") {
        void flushDraft(true);
      }
    };
    const onPageHide = () => {
      void flushDraft(true);
    };
    document.addEventListener("visibilitychange", onLeave);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onLeave);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [flushDraft]);

  const handleInlineAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!email.trim() || !authPassword.trim()) {
      setAuthError(
        isEn
          ? "Please enter your email and password."
          : "يرجى إدخال البريد الإلكتروني وكلمة المرور."
      );
      return;
    }
    if (authMode === "register") {
      const cleanedAuthPhone = phone.replace(/[\s\-()]/g, "");
      const validAuthPhone =
        /^(\+|00)?[1-9]\d{7,14}$/.test(cleanedAuthPhone) ||
        /^05\d{8}$/.test(cleanedAuthPhone);
      if (fullName.trim().length < 2 || !validAuthPhone) {
        setAuthError(
          isEn
            ? "Please enter your full name and a valid mobile number (Saudi or international)."
            : "يرجى إدخال الاسم الكامل ورقم جوال صحيح (سعودي أو دولي)."
        );
        return;
      }
    }
    setAuthBusy(true);
    try {
      if (authMode === "login") {
        await customerLogin(email.trim(), authPassword);
      } else {
        await customerRegister({
          name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password: authPassword,
          id_type: idType,
          id_number: idNumber.trim() || undefined,
          date_of_birth: dateOfBirth || undefined,
          license_number: hasChauffeur ? undefined : licenseNumber.trim() || undefined,
        });
      }
      setAuthPassword("");
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : isEn
          ? "Could not sign in."
          : "تعذر تسجيل الدخول أو إنشاء الحساب."
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customer) {
      setAuthError(
        isEn
          ? "Please sign in or create a customer account first to complete your booking."
          : "يجب تسجيل الدخول أو إنشاء حساب عميل أولاً لإتمام الحجز ومتابعة طلبك."
      );
      document
        .getElementById("bk-auth-gate")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const nextErrors: BookingErrors = {};

    if (!pickupCity)
      nextErrors.pickupCity = isEn
        ? "Please select a pickup city."
        : "يرجى اختيار مدينة الاستلام.";
    if (!sameReturn && !returnCity)
      nextErrors.returnCity = isEn
        ? "Please select a return city."
        : "يرجى اختيار مدينة التسليم.";
    if (!pickupDate)
      nextErrors.pickupDate = isEn
        ? "Please select a pickup date."
        : "يرجى اختيار تاريخ الاستلام.";
    else if (pickupDate < today)
      nextErrors.pickupDate = isEn
        ? "Pickup date cannot be in the past."
        : "لا يمكن أن يكون تاريخ الاستلام في الماضي.";
    if (!returnDate)
      nextErrors.returnDate = isEn
        ? "Please select a return date."
        : "يرجى اختيار تاريخ التسليم.";
    else if (pickupDate && returnDate < pickupDate)
      nextErrors.returnDate = isEn
        ? "Return date cannot be before pickup date."
        : "لا يمكن أن يسبق تاريخ التسليم تاريخ الاستلام.";
    const effectiveName = (customer.name || fullName).trim();
    const effectivePhone = (customer.phone || phone).trim();
    const effectiveEmail = (customer.email || email).trim();
    const cleanedPhone = effectivePhone.replace(/[\s\-()]/g, "");
    const validPhone =
      /^(\+|00)?[1-9]\d{7,14}$/.test(cleanedPhone) ||
      /^05\d{8}$/.test(cleanedPhone);

    if (effectiveName.length < 3)
      nextErrors.fullName = isEn
        ? "Please enter your full name (at least 3 characters)."
        : "يرجى إدخال الاسم الكامل (3 أحرف على الأقل).";
    if (!validPhone) {
      nextErrors.phone = isEn
        ? "Please enter a valid mobile number (Saudi or international, e.g. +9665XXXXXXXX or +2010XXXXXXXX)."
        : "يرجى إدخال رقم جوال صحيح (سعودي أو دولي، مثال: +9665XXXXXXXX أو +2010XXXXXXXX).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(effectiveEmail)) {
      nextErrors.email = isEn
        ? "Please enter a valid email address."
        : "يرجى إدخال بريد إلكتروني صحيح.";
    }

    const idErr = validateCustomerIdentity(idType, idNumber, isEn);
    if (idErr) {
      nextErrors.idNumber = idErr;
    }

    if (!dateOfBirth) {
      nextErrors.dateOfBirth = isEn
        ? "Date of birth is required."
        : "يرجى إدخال تاريخ الميلاد (إجباري).";
    } else {
      const age = calculateAgeYears(dateOfBirth);
      if (age === null || age < 18) {
        nextErrors.dateOfBirth = isEn
          ? "Driver must be at least 18 years old."
          : "يجب ألا يقل عمر السائق عن 18 عامًا.";
      }
    }

    if (!hasChauffeur && licenseNumber.trim().length < 4) {
      nextErrors.licenseNumber = isEn
        ? "Driver's license number is required."
        : "يرجى إدخال رقم رخصة القيادة السارية (إجباري).";
    }

    if (!acceptedTerms) {
      nextErrors.acceptedTerms = isEn
        ? "Please agree to the Terms & Conditions to continue."
        : "يرجى الموافقة على الشروط والأحكام للمتابعة.";
    }

    setErrors(nextErrors);
    setSubmitError(null);
    if (Object.keys(nextErrors).length > 0) return;

    if (availabilityInfo && !availabilityInfo.available) {
      setSubmitError(
        isEn
          ? "This vehicle already has a confirmed reservation overlapping these dates. Please choose different dates or another vehicle."
          : "هذه السيارة محجوزة ومؤكدة حالياً خلال هذه التواريخ. يرجى اختيار تواريخ أخرى أو سيارة بديلة."
      );
      return;
    }

    const effectivePaymentMethod = selectedPayment.id;
    const isGatewayPayment = ["moyasar", "tabby", "tamara", "tap"].includes(
      effectivePaymentMethod
    );
    setSubmitting(true);

    try {
      const addonPayloads = selectedAddons
        .map((id) => liveAddons.find((a) => a.id === id))
        .filter((a): a is (typeof liveAddons)[number] => Boolean(a))
        .map((a) => ({
          id: a.id,
          title: a.label,
          pricePerDay: a.price,
          flat: a.flat,
        }));

      const noteParts = [
        activeColor ? `اللون المفضّل: ${activeColor.name}` : "",
        `وقت الاستلام: ${pickupTime} | وقت التسليم: ${returnTime}`,
        !sameReturn ? `مدينة التسليم: ${returnCity} (${returnLocText})` : "",
        notes.trim(),
      ].filter(Boolean);

      const { gaClientId, gaSessionId } = readGaIdentifiers();

      const res = await customerApi.createBooking({
        draft_id: draftBookingIdRef.current,
        vehicle_slug: vehicle.slug,
        vehicle_name: vehicle.name,
        city: pickupCityObj.name,
        pickup_location: pickupLocText,
        pickup_date: pickupDate,
        dropoff_date: returnDate,
        days,
        with_chauffeur: hasChauffeur,
        addons: addonPayloads,
        payment_method: effectivePaymentMethod,
        subtotal,
        coupon_code: appliedCoupon && discountAmount > 0 ? appliedCoupon.code : null,
        discount_amount: discountAmount,
        vat_rate: vatRate,
        vat,
        total,
        deposit: vehicle.deposit,
        customer_name: effectiveName,
        customer_phone: effectivePhone,
        customer_email: effectiveEmail,
        id_type: idType,
        id_number: idNumber.trim(),
        date_of_birth: dateOfBirth,
        license_number: hasChauffeur ? undefined : licenseNumber.trim(),
        notes: noteParts.join("\n"),
        initiate_payment: isGatewayPayment,
        ...(gaClientId ? { ga_client_id: gaClientId } : {}),
        ...(gaSessionId ? { ga_session_id: gaSessionId } : {}),
      });

      if (res.booking?.id) {
        draftBookingIdRef.current = res.booking.id;
      }

      if (isGatewayPayment) {
        const init = await customerApi.initiatePayment({
          reference: res.reference,
          gateway: effectivePaymentMethod,
          frontend_origin: window.location.origin,
          ...(isTabbyQa && effectivePaymentMethod === "tabby"
            ? { tabby_qa: true }
            : {}),
        });
        window.location.href = init.checkoutUrl;
        return;
      }

      setConfirmedRef(res.reference);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : isEn
          ? "Could not process your booking request. Please try again."
          : "تعذر إتمام طلب الحجز أو فتح بوابة الدفع. يرجى المحاولة مرة أخرى."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRef) {
    const waUrl = buildWhatsAppUrl(
      [
        isEn ? "Hello LUA Car Rental Team," : "مرحبًا فريق لوا لتأجير السيارات،",
        isEn
          ? `New booking request submitted with Ref: ${confirmedRef}`
          : `تم إرسال طلب حجز عبر الموقع برقم مرجعي: ${confirmedRef}`,
        `• ${isEn ? "Vehicle" : "السيارة"}: ${vehicle.name}`,
        `• ${isEn ? "Pickup" : "الاستلام"}: ${
          isEn ? pickupCityObj.nameEn : pickupCityObj.name
        } (${pickupLocText}) — ${pickupDate} ${pickupTime}`,
        `• ${isEn ? "Return" : "التسليم"}: ${
          sameReturn
            ? isEn
              ? pickupCityObj.nameEn
              : pickupCityObj.name
            : isEn
            ? returnCityObj.nameEn
            : returnCityObj.name
        } (${sameReturn ? pickupLocText : returnLocText}) — ${returnDate} ${returnTime}`,
        `• ${isEn ? "Payment Method" : "طريقة الدفع المفضلة"}: ${
          isEn ? selectedPayment.labelEn : selectedPayment.label
        }`,
        ...(discountAmount > 0 && appliedCoupon
          ? [
              `• ${isEn ? "Promo Code" : "كود الخصم"}: ${appliedCoupon.code} (-${formatCurrency(
                discountAmount,
                locale
              )})`,
            ]
          : []),
        `• ${
          vatEnabled
            ? isEn
              ? `Estimated Total (incl. ${vatRate}% VAT)`
              : `الإجمالي التقديري شامل الضريبة (${vatRate}%)`
            : isEn
            ? "Estimated Total"
            : "الإجمالي التقديري"
        }: ${formatCurrency(total, locale)}`,
        `• ${isEn ? "Name" : "الاسم"}: ${fullName}`,
        `• ${isEn ? "Mobile" : "الجوال"}: ${phone}`,
      ],
      site.contact.whatsapp
    );

    return (
      <section className="lua-section">
        <div className="lua-container max-w-3xl">
          <div className="rounded-[18px] bg-white border border-[rgba(50,21,55,0.12)] shadow-[0_24px_60px_-30px_rgba(50,21,55,0.3)] p-8 max-sm:p-5">
            <div className="flex flex-col items-center text-center pb-6 mb-6 border-b border-[rgba(50,21,55,0.1)]">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 grid place-items-center mb-4">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <p className="text-sm font-semibold text-[#823690] mb-1">
                {isEn
                  ? "Booking Request Received Successfully"
                  : "تم استلام طلب الحجز بنجاح"}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#321537]">
                {isEn ? `Thank you, ${fullName}` : `شكرًا لك، ${fullName}`}
              </h2>
              <p className="mt-2 text-[#6c5c71] text-sm max-w-lg">
                {isEn
                  ? "Our reservations team will contact you shortly to confirm availability and share your payment link."
                  : "سيتواصل معك فريق الحجوزات في لوا خلال دقائق لتأكيد التوفر وإرسال رابط الدفع أو التقسيط."}
              </p>
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f6f3f7] text-sm">
                <span className="text-[#6c5c71]">
                  {isEn ? "Reference:" : "الرقم المرجعي:"}
                </span>
                <strong className="font-bold text-[#321537]" dir="ltr">
                  {confirmedRef}
                </strong>
              </div>
            </div>

            <dl className="grid sm:grid-cols-2 gap-4 text-sm mb-7">
              <div className="p-3.5 rounded-[10px] bg-[#f7f6f8]">
                <dt className="text-xs text-[#6c5c71] mb-1">
                  {isEn ? "Selected Vehicle" : "السيارة المختارة"}
                </dt>
                <dd className="font-bold text-[#321537]">
                  <bdi dir="ltr">{vehicle.name}</bdi> (
                  {getCategoryLabel(vehicle.category, locale)})
                </dd>
              </div>
              <div className="p-3.5 rounded-[10px] bg-[#f7f6f8]">
                <dt className="text-xs text-[#6c5c71] mb-1">
                  {isEn ? "Preferred Payment" : "طريقة الدفع المفضلة"}
                </dt>
                <dd className="font-bold text-[#321537]">
                  {isEn ? selectedPayment.labelEn : selectedPayment.label}
                </dd>
              </div>
              <div className="p-3.5 rounded-[10px] bg-[#f7f6f8]">
                <dt className="text-xs text-[#6c5c71] mb-1">
                  {isEn ? "Pickup" : "الاستلام"}
                </dt>
                <dd className="font-semibold text-[#231327]">
                  {isEn ? pickupCityObj.nameEn : pickupCityObj.name} —{" "}
                  {pickupLocText}
                  <span className="block text-xs text-[#6c5c71] mt-0.5">
                    {formatArabicDate(pickupDate, locale)} • {pickupTime}
                  </span>
                </dd>
              </div>
              <div className="p-3.5 rounded-[10px] bg-[#f7f6f8]">
                <dt className="text-xs text-[#6c5c71] mb-1">
                  {isEn ? "Return" : "التسليم"}
                </dt>
                <dd className="font-semibold text-[#231327]">
                  {sameReturn
                    ? isEn
                      ? pickupCityObj.nameEn
                      : pickupCityObj.name
                    : isEn
                    ? returnCityObj.nameEn
                    : returnCityObj.name}{" "}
                  — {sameReturn ? pickupLocText : returnLocText}
                  <span className="block text-xs text-[#6c5c71] mt-0.5">
                    {formatArabicDate(returnDate, locale)} • {returnTime}
                  </span>
                </dd>
              </div>
              <div className="p-3.5 rounded-[10px] bg-[#f6eef8] sm:col-span-2 flex items-center justify-between">
                <dt className="font-semibold text-[#321537]">
                  {vatEnabled
                    ? isEn
                      ? `Estimated Total (incl. ${vatRate}% VAT)`
                      : `الإجمالي التقديري شامل الضريبة (${vatRate}%)`
                    : isEn
                    ? "Estimated Total"
                    : "الإجمالي التقديري"}
                  {discountAmount > 0 && appliedCoupon && (
                    <span className="block text-xs text-emerald-700 font-bold mt-0.5">
                      {isEn
                        ? `Coupon ${appliedCoupon.code}: -${formatCurrency(discountAmount, locale)}`
                        : `تم خصم ${formatCurrency(discountAmount, locale)} بكوبون ${appliedCoupon.code}`}
                    </span>
                  )}
                </dt>
                <dd className="text-xl font-bold text-[#823690]">
                  {formatCurrency(total, locale)}
                </dd>
              </div>
            </dl>

              <div className="flex flex-wrap gap-3 justify-center">
                <Link href="/account" className="lua-btn lua-btn--primary">
                  <span>
                    {isEn ? "Track in My Account" : "متابعة طلبي في حسابي"}
                  </span>
                </Link>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lua-btn lua-btn--whatsapp"
                >
                  <WhatsAppIcon className="w-[18px] h-[18px]" />
                  <span>
                    {isEn ? "Confirm Fast via WhatsApp" : "تأكيد سريع عبر واتساب"}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmedRef(null)}
                  className="lua-btn lua-btn--ghost"
                >
                  {isEn ? "New Booking" : "إجراء حجز جديد"}
                </button>
              </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="lua-section">
      <div className="lua-container">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.95fr] gap-8 items-start"
        >
          {/* Main steps */}
          <div className="space-y-7 min-w-0">
            {/* 1. Locations & Dates */}
            <div className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-6 max-sm:p-5">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-full bg-[#321537] text-[#f9cc10] text-sm font-bold grid place-items-center shrink-0">
                  1
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#321537]">
                    {isEn ? "Pickup & Return Details" : "تفاصيل الاستلام والتسليم"}
                  </h2>
                  <p className="text-xs text-[#6c5c71]">
                    {isEn
                      ? "Choose your city, pickup point, and rental dates."
                      : "حدد المدينة، نقطة الاستلام، وتواريخ الرحلة."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="bk-pickup-city"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    <MapPin className="w-4 h-4 text-[#823690]" aria-hidden="true" />
                    {isEn ? "Pickup City" : "مدينة الاستلام"}
                  </label>
                  <div className="relative">
                    <select
                      id="bk-pickup-city"
                      value={pickupCity}
                      onChange={(e) => handlePickupCityChange(e.target.value)}
                      className="lua-input-field pe-10 appearance-none cursor-pointer"
                    >
                      {cities.map((c) => (
                        <option key={c.id} value={c.name}>
                          {isEn ? c.nameEn : c.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bk-pickup-loc"
                    className="block text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    {isEn ? "Pickup Location" : "نقطة الاستلام"}
                  </label>
                  <div className="relative">
                    <select
                      id="bk-pickup-loc"
                      value={pickupLocationIdx}
                      onChange={(e) =>
                        setPickupLocationIdx(Number(e.target.value))
                      }
                      className="lua-input-field pe-10 appearance-none cursor-pointer"
                    >
                      {(isEn
                        ? pickupCityObj.locationsEn
                        : pickupCityObj.locations
                      ).map((loc, idx) => (
                        <option key={idx} value={idx}>
                          {loc}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#231327] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={sameReturn}
                      onChange={(e) => setSameReturn(e.target.checked)}
                      className="w-4 h-4 accent-[#823690]"
                    />
                    <span>
                      {isEn
                        ? "Return vehicle to the same location"
                        : "تسليم السيارة في نفس موقع الاستلام"}
                    </span>
                  </label>
                </div>

                {!sameReturn && (
                  <>
                    <div>
                      <label
                        htmlFor="bk-return-city"
                        className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
                      >
                        <MapPin
                          className="w-4 h-4 text-[#823690]"
                          aria-hidden="true"
                        />
                        {isEn ? "Return City" : "مدينة التسليم"}
                      </label>
                      <div className="relative">
                        <select
                          id="bk-return-city"
                          value={returnCity}
                          onChange={(e) => handleReturnCityChange(e.target.value)}
                          className="lua-input-field pe-10 appearance-none cursor-pointer"
                        >
                          {cities.map((c) => (
                            <option key={c.id} value={c.name}>
                              {isEn ? c.nameEn : c.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="bk-return-loc"
                        className="block text-sm font-semibold text-[#321537] mb-1.5"
                      >
                        {isEn ? "Return Location" : "نقطة التسليم"}
                      </label>
                      <div className="relative">
                        <select
                          id="bk-return-loc"
                          value={returnLocationIdx}
                          onChange={(e) =>
                            setReturnLocationIdx(Number(e.target.value))
                          }
                          className="lua-input-field pe-10 appearance-none cursor-pointer"
                        >
                          {(isEn
                            ? returnCityObj.locationsEn
                            : returnCityObj.locations
                          ).map((loc, idx) => (
                            <option key={idx} value={idx}>
                              {loc}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label
                    htmlFor="bk-pickup-date"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    <Calendar
                      className="w-4 h-4 text-[#823690]"
                      aria-hidden="true"
                    />
                    {isEn ? "Pickup Date" : "تاريخ الاستلام"}
                  </label>
                  <DatePickerField
                    id="bk-pickup-date"
                    variant="input"
                    value={pickupDate}
                    minDate={today}
                    rangeStart={pickupDate}
                    rangeEnd={returnDate}
                    invalid={Boolean(errors.pickupDate)}
                    onChange={(next) => {
                      setPickupDate(next);
                      setErrors((p) => ({ ...p, pickupDate: undefined }));
                      if (next && returnDate < next) {
                        setReturnDate(addDaysISO(next, 1));
                      }
                    }}
                  />
                  {errors.pickupDate && (
                    <p className="mt-1 text-xs text-[#b42318]">
                      {errors.pickupDate}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="bk-pickup-time"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    <Clock className="w-4 h-4 text-[#823690]" aria-hidden="true" />
                    {isEn ? "Pickup Time" : "وقت الاستلام"}
                  </label>
                  <div className="relative">
                    <select
                      id="bk-pickup-time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="lua-input-field pe-10 appearance-none cursor-pointer"
                    >
                      {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bk-return-date"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    <Calendar
                      className="w-4 h-4 text-[#823690]"
                      aria-hidden="true"
                    />
                    {isEn ? "Return Date" : "تاريخ التسليم"}
                  </label>
                  <DatePickerField
                    id="bk-return-date"
                    variant="input"
                    value={returnDate}
                    minDate={pickupDate || today}
                    rangeStart={pickupDate}
                    rangeEnd={returnDate}
                    invalid={Boolean(errors.returnDate)}
                    onChange={(next) => {
                      setReturnDate(next);
                      setErrors((p) => ({ ...p, returnDate: undefined }));
                    }}
                  />
                  {errors.returnDate && (
                    <p className="mt-1 text-xs text-[#b42318]">
                      {errors.returnDate}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="bk-return-time"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    <Clock className="w-4 h-4 text-[#823690]" aria-hidden="true" />
                    {isEn ? "Return Time" : "وقت التسليم"}
                  </label>
                  <div className="relative">
                    <select
                      id="bk-return-time"
                      value={returnTime}
                      onChange={(e) => setReturnTime(e.target.value)}
                      className="lua-input-field pe-10 appearance-none cursor-pointer"
                    >
                      {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              {availabilityInfo && !availabilityInfo.available && (
                <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">
                      {isEn
                        ? "This vehicle is currently reserved during the selected dates."
                        : "تنبيه: هذه السيارة محجوزة ومؤكدة خلال التواريخ المختارة."}
                    </p>
                    {availabilityInfo.nextAvailableDate && (
                      <p className="mt-0.5 text-[11px] text-amber-900">
                        {isEn
                          ? `Current reservation ends on ${availabilityInfo.nextAvailableDate}.`
                          : `ينتهي الحجز الحالي بتاريخ ${availabilityInfo.nextAvailableDate} — يمكنك تغيير التواريخ أو اختيار سيارة أخرى.`}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Vehicle Selection */}
            <div className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-6 max-sm:p-5">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-full bg-[#321537] text-[#f9cc10] text-sm font-bold grid place-items-center shrink-0">
                  2
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#321537]">
                    {isEn ? "Choose Your Vehicle" : "اختيار السيارة"}
                  </h2>
                  <p className="text-xs text-[#6c5c71]">
                    {isEn
                      ? "Select your preferred car from the LUA fleet."
                      : "اختر السيارة المناسبة من أسطول لوا."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {vehicles.map((v) => {
                  const selected = v.slug === vehicleSlug;
                  return (
                    <button
                      key={v.slug}
                      type="button"
                      onClick={() => {
                        setVehicleSlug(v.slug);
                        setSelectedColorId(v.colors?.[0]?.id ?? null);
                      }}
                      aria-pressed={selected}
                      className={cn(
                        "relative text-start rounded-[12px] p-3 border transition-all cursor-pointer",
                        selected
                          ? "border-[#823690] bg-[#f6eef8]/60 ring-2 ring-[#823690]/20"
                          : "border-[rgba(50,21,55,0.1)] bg-[#f7f6f8] hover:border-[#823690]/40"
                      )}
                    >
                      {selected && (
                        <span className="absolute top-2.5 end-2.5 w-5 h-5 rounded-full bg-[#823690] text-white grid place-items-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                      <div className="aspect-[3/2] mb-2 overflow-hidden rounded-[10px] bg-gradient-to-b from-[#faf8fc] to-[#efe8f4] flex items-center justify-center">
                        <Image
                          src={v.image}
                          alt={v.alt}
                          width={320}
                          height={213}
                          className="w-full h-full object-contain p-1.5 drop-shadow-[0_6px_10px_rgba(30,10,34,0.2)]"
                        />
                      </div>
                      <p className="font-bold text-sm text-[#231327] leading-snug">
                        <bdi dir="ltr">{v.name}</bdi>
                      </p>
                      <p className="text-xs text-[#6c5c71]">
                        {getCategoryLabel(v.category, locale)}
                      </p>
                      <p className="mt-1.5 text-xs font-bold text-[#823690]">
                        {formatCurrency(v.pricePerDay, locale)} /{" "}
                        {isEn ? "day" : "يوم"}
                      </p>
                    </button>
                  );
                })}
              </div>

              {vehicleColors.length > 0 && (
                <div className="mt-5 pt-4 border-t border-[rgba(50,21,55,0.08)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <p className="text-sm font-bold text-[#321537]">
                      {isEn ? "Preferred Vehicle Color" : "اختر لون السيارة المفضّل"}
                    </p>
                    {activeColor && (
                      <span className="text-xs font-semibold text-[#823690]">
                        {isEn
                          ? activeColor.nameEn || activeColor.name
                          : activeColor.name}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {vehicleColors.map((c) => {
                      const active = activeColor?.id === c.id;
                      const label = isEn ? c.nameEn || c.name : c.name;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSelectedColorId(c.id)}
                          aria-pressed={active}
                          className={cn(
                            "inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold transition-all cursor-pointer",
                            active
                              ? "border-[#321537] bg-[#f6eef8] text-[#321537] ring-2 ring-[#823690]/25"
                              : "border-[rgba(50,21,55,0.14)] bg-white text-[#321537] hover:border-[#823690]"
                          )}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: c.hex || "#111827" }}
                          />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Optional Add-ons */}
            <div className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-6 max-sm:p-5">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-full bg-[#321537] text-[#f9cc10] text-sm font-bold grid place-items-center shrink-0">
                  3
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#321537]">
                    {isEn ? "Optional Add-ons" : "خيارات وخدمات إضافية"}
                  </h2>
                  <p className="text-xs text-[#6c5c71]">
                    {isEn
                      ? "Customize your trip with additional services (optional)."
                      : "أضف ما يناسب احتياجات رحلتك (اختياري)."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {liveAddons.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={cn(
                        "flex items-start gap-3 p-3.5 rounded-[12px] border cursor-pointer transition-colors",
                        checked
                          ? "border-[#823690] bg-[#f6eef8]/60"
                          : "border-[rgba(50,21,55,0.1)] hover:border-[#823690]/40"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="mt-1 w-4 h-4 accent-[#823690] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-[#321537]">
                            {isEn ? addon.labelEn : addon.label}
                          </span>
                          <span className="text-xs font-bold text-[#823690] shrink-0">
                            +{formatCurrency(addon.price, locale)}
                            {addon.flat ? "" : isEn ? "/d" : "/يوم"}
                          </span>
                        </div>
                        <p className="text-xs text-[#6c5c71] mt-0.5">
                          {isEn ? addon.descEn : addon.desc}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 4. Customer Account Gate & Mandatory Driver Info */}
            <div
              id="bk-auth-gate"
              className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-6 max-sm:p-5 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#321537] text-[#f9cc10] text-sm font-bold grid place-items-center shrink-0">
                    4
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-[#321537]">
                      {isEn
                        ? "Customer Account & Driver Info"
                        : "بيانات العميل والهوية والرخصة"}
                    </h2>
                    <p className="text-xs text-[#6c5c71]">
                      {customer
                        ? isEn
                          ? `Signed in as ${customer.name} — required for tracking & managing bookings.`
                          : `مسجّل كـ ${customer.name} — لمتابعة حالة الحجز أو إلغائه من حسابك.`
                        : isEn
                        ? "Sign in or create an account to submit and track your booking."
                        : "يتطلب الحجز إنشاء حساب أو تسجيل الدخول لمتابعة طلبك وحفظه."}
                    </p>
                  </div>
                </div>
                {customer && (
                  <Link
                    href="/account"
                    className="text-xs font-bold text-[#823690] underline"
                  >
                    {isEn ? "My Bookings Portal" : "عرض حجوزاتي في حسابي"}
                  </Link>
                )}
              </div>

              {!customer && (
                <div className="rounded-2xl bg-[#321537] text-white p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#f9cc10]">
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>
                        {isEn
                          ? "Customer Account Required to Book"
                          : "إنشاء حساب أو تسجيل دخول قبل إتمام الحجز"}
                      </span>
                    </div>
                    <div className="flex rounded-lg bg-white/10 p-1 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("register");
                          setAuthError(null);
                        }}
                        className={cn(
                          "px-3 py-1.5 rounded-md cursor-pointer",
                          authMode === "register"
                            ? "bg-[#f9cc10] text-[#321537]"
                            : "text-white"
                        )}
                      >
                        {isEn ? "New Account" : "إنشاء حساب جديد"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("login");
                          setAuthError(null);
                        }}
                        className={cn(
                          "px-3 py-1.5 rounded-md cursor-pointer",
                          authMode === "login"
                            ? "bg-[#f9cc10] text-[#321537]"
                            : "text-white"
                        )}
                      >
                        {isEn ? "Sign In" : "لدي حساب بالفعل"}
                      </button>
                    </div>
                  </div>

                  {authError && (
                    <p className="p-2.5 rounded-lg bg-red-500/20 border border-red-300/40 text-xs font-bold text-white">
                      {authError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {authMode === "register" && (
                      <>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={isEn ? "Full Name *" : "الاسم الكامل *"}
                          className="rounded-xl bg-white text-[#231327] px-3.5 py-2.5"
                        />
                        <input
                          type="tel"
                          dir="ltr"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+9665XXXXXXXX / +2010..."
                          className={cn(
                            "rounded-xl bg-white text-[#231327] px-3.5 py-2.5",
                            !isEn && "text-end"
                          )}
                        />
                      </>
                    )}
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={
                        isEn ? "Email Address *" : "البريد الإلكتروني *"
                      }
                      className={cn(
                        "rounded-xl bg-white text-[#231327] px-3.5 py-2.5",
                        !isEn && "text-end"
                      )}
                    />
                    <input
                      type="password"
                      dir="ltr"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder={
                        isEn
                          ? "Password (min 6 chars) *"
                          : "كلمة المرور (6 أحرف على الأقل) *"
                      }
                      className={cn(
                        "rounded-xl bg-white text-[#231327] px-3.5 py-2.5",
                        !isEn && "text-end"
                      )}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-[11px] text-white/75">
                        {isEn
                          ? "Your car & dates remain saved after signing in."
                          : "تبقى السيارة والتواريخ محفوظة مباشرة بعد تسجيل الدخول."}
                      </span>
                      {authMode === "login" && (
                        <Link
                          href="/account?mode=forgot"
                          className="text-[11px] font-bold text-[#f9cc10] hover:underline"
                        >
                          {isEn ? "Forgot password?" : "نسيت كلمة المرور؟"}
                        </Link>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={(e) => void handleInlineAuth(e)}
                      className="px-4 py-2 rounded-xl bg-[#f9cc10] text-[#321537] text-xs font-extrabold hover:bg-[#ffd83d] cursor-pointer"
                    >
                      {authBusy
                        ? isEn
                          ? "Please wait..."
                          : "جاري المتابعة..."
                        : authMode === "register"
                        ? isEn
                          ? "Create Account & Continue"
                          : "إنشاء الحساب والمتابعة للحجز"
                        : isEn
                        ? "Sign In & Continue"
                        : "دخول والمتابعة للحجز"}
                    </button>
                  </div>
                </div>
              )}

              {customer && (
                <div className="rounded-xl bg-[#faf8fc] border border-[#321537]/12 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#321537]">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <User className="w-4 h-4 text-[#823690] shrink-0" aria-hidden="true" />
                    <span className="font-semibold">
                      {isEn ? "Booking under:" : "الحجز باسم:"}{" "}
                      <strong className="font-extrabold">{customer.name}</strong>
                    </span>
                    <span className="text-[#6c5c71]">•</span>
                    <span dir="ltr" className="font-semibold inline-block">
                      {customer.phone}
                    </span>
                    <span className="text-[#6c5c71]">•</span>
                    <span dir="ltr" className="font-semibold inline-block">
                      {customer.email}
                    </span>
                  </div>
                  <Link
                    href="/account"
                    className="font-bold text-[#823690] hover:underline shrink-0"
                  >
                    {isEn ? "Edit in Account" : "تعديل من حسابي"}
                  </Link>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Identity Type + Dynamic Number Validation */}
                <div>
                  <label
                    htmlFor="bk-id-type"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    <IdCard className="w-4 h-4 text-[#823690]" aria-hidden="true" />
                    {isEn ? "Identity Type *" : "نوع الهوية *"}
                  </label>
                  <div className="relative">
                    <select
                      id="bk-id-type"
                      value={idType}
                      onChange={(e) => {
                        setIdType(e.target.value as CustomerIdentityType);
                        setErrors((p) => ({ ...p, idNumber: undefined }));
                      }}
                      className="lua-input-field pe-10 appearance-none cursor-pointer"
                    >
                      {ID_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {isEn ? opt.labelEn : opt.labelAr}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bk-id"
                    className="block text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    {isEn
                      ? "ID / Iqama / Passport Number *"
                      : "رقم الهوية / الإقامة / الجواز *"}
                  </label>
                  <input
                    id="bk-id"
                    type="text"
                    dir="ltr"
                    required
                    value={idNumber}
                    onChange={(e) => {
                      setIdNumber(e.target.value);
                      setErrors((p) => ({ ...p, idNumber: undefined }));
                    }}
                    placeholder={
                      isEn
                        ? ID_TYPE_OPTIONS.find((o) => o.id === idType)
                            ?.placeholderEn
                        : ID_TYPE_OPTIONS.find((o) => o.id === idType)
                            ?.placeholderAr
                    }
                    className={cn(
                      "lua-input-field",
                      !isEn && "text-end",
                      errors.idNumber && "is-invalid"
                    )}
                  />
                  <p className="mt-1 text-[11px] text-[#6c5c71]">
                    {isEn
                      ? ID_TYPE_OPTIONS.find((o) => o.id === idType)?.hintEn
                      : ID_TYPE_OPTIONS.find((o) => o.id === idType)?.hintAr}
                  </p>
                  {errors.idNumber && (
                    <p className="mt-1 text-xs text-[#b42318]">
                      {errors.idNumber}
                    </p>
                  )}
                </div>

                {/* Mandatory Date of Birth + Driver License */}
                <div>
                  <label
                    htmlFor="bk-dob"
                    className="block text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    {isEn ? "Date of Birth *" : "تاريخ الميلاد (إجباري) *"}
                  </label>
                  <input
                    id="bk-dob"
                    type="date"
                    dir="ltr"
                    required
                    max={today}
                    value={dateOfBirth}
                    onChange={(e) => {
                      setDateOfBirth(e.target.value);
                      setErrors((p) => ({ ...p, dateOfBirth: undefined }));
                    }}
                    className={cn(
                      "lua-input-field",
                      errors.dateOfBirth && "is-invalid"
                    )}
                  />
                  {errors.dateOfBirth && (
                    <p className="mt-1 text-xs text-[#b42318]">
                      {errors.dateOfBirth}
                    </p>
                  )}
                </div>

                {!hasChauffeur ? (
                  <div>
                    <label
                      htmlFor="bk-license"
                      className="block text-sm font-semibold text-[#321537] mb-1.5"
                    >
                      {isEn
                        ? "Driver's License Number *"
                        : "رقم رخصة القيادة (إجباري) *"}
                    </label>
                    <input
                      id="bk-license"
                      type="text"
                      dir="ltr"
                      required
                      value={licenseNumber}
                      onChange={(e) => {
                        setLicenseNumber(e.target.value);
                        setErrors((p) => ({ ...p, licenseNumber: undefined }));
                      }}
                      placeholder={
                        isEn ? "Valid license number" : "أدخل رقم رخصة القيادة السارية"
                      }
                      className={cn(
                        "lua-input-field",
                        !isEn && "text-end",
                        errors.licenseNumber && "is-invalid"
                      )}
                    />
                    {errors.licenseNumber && (
                      <p className="mt-1 text-xs text-[#b42318]">
                        {errors.licenseNumber}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-3 text-xs font-semibold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>
                      {isEn
                        ? "Professional chauffeur selected — driver's license is not required."
                        : "تم اختيار سائق محترف — لا حاجة لإدخال رقم رخصة القيادة."}
                    </span>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label
                    htmlFor="bk-notes"
                    className="block text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    {isEn ? "Additional Notes" : "ملاحظات إضافية"}{" "}
                    <span className="font-normal text-[#6c5c71]">
                      ({isEn ? "Optional" : "اختياري"})
                    </span>
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isEn
                        ? "e.g., Flight number, exact delivery address, or special requests..."
                        : "مثال: رقم الرحلة الجوية، عنوان التوصيل الدقيق، أو أي طلب خاص..."
                    }
                    className="lua-input-field min-h-[88px] resize-y"
                  />
                </div>
              </div>
            </div>

            {/* 5. Payment Methods (Tabby, Tamara, Tap, Moyasar) */}
            <div
              onFocusCapture={() => setReachedPaymentStep(true)}
              onClick={() => setReachedPaymentStep(true)}
              className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-6 max-sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#321537] text-[#f9cc10] text-sm font-bold grid place-items-center shrink-0">
                    5
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-[#321537]">
                      {isEn
                        ? "Payment & Installment Methods"
                        : "وسائل الدفع والتقسيط"}
                    </h2>
                    <p className="text-xs text-[#6c5c71]">
                      {isEn
                        ? "Installments available via Tamara & Tabby, and online payment via Mada, Apple Pay, Visa & Mastercard."
                        : "متاح التقسيط بدون فوائد عبر تمارا وتابي، والدفع الإلكتروني بمدى وApple Pay وفيزا وماستركارد."}
                    </p>
                  </div>
                </div>
                {draftSavedNotice && (
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                    {isEn ? "Draft saved" : "تم حفظ مسودة الحجز تلقائياً"}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {livePaymentOptions.map((opt) => {
                  const selected = paymentMethod === opt.id;
                  const Logo =
                    PAYMENT_LOGO_MAP[opt.id as keyof typeof PAYMENT_LOGO_MAP] ??
                    TabbyLogo;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      aria-pressed={selected}
                      className={cn(
                        "flex items-center justify-between gap-3 p-4 rounded-[12px] border text-start transition-all cursor-pointer",
                        selected
                          ? "border-[#823690] bg-[#f6eef8]/70 ring-2 ring-[#823690]/20 shadow-sm"
                          : "border-[rgba(50,21,55,0.1)] hover:border-[#823690]/40 bg-[#f7f6f8]/60"
                      )}
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#321537]">
                          {isEn ? opt.labelEn : opt.label}
                        </p>
                        <p className="text-xs text-[#6c5c71] mt-1">
                          {isEn ? opt.subEn : opt.sub}
                        </p>
                      </div>
                      {opt.id === "moyasar" ? (
                        <div className="flex flex-wrap items-center justify-end gap-1 max-w-[120px] shrink-0">
                          <MadaLogo className="h-[22px] w-auto rounded-[4px] shadow-xs" />
                          <ApplePayLogo className="h-[22px] w-auto rounded-[4px] shadow-xs" />
                          <VisaLogo className="h-[22px] w-auto rounded-[4px] shadow-xs" />
                          <MastercardLogo className="h-[22px] w-auto rounded-[4px] shadow-xs" />
                        </div>
                      ) : (
                        <Logo className="h-8 w-auto shrink-0 rounded-[8px] shadow-xs" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 pt-4 border-t border-[rgba(50,21,55,0.08)]">
                <label className="flex items-start gap-2.5 text-sm text-[#231327] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => {
                      setAcceptedTerms(e.target.checked);
                      setErrors((p) => ({ ...p, acceptedTerms: undefined }));
                    }}
                    className="mt-1 w-4 h-4 accent-[#823690]"
                  />
                  <span>
                    {isEn ? (
                      <>
                        I agree to LUA Car Rental&apos;s{" "}
                        <Link
                          href="/terms"
                          className="text-[#823690] font-semibold underline"
                        >
                          Terms & Conditions
                        </Link>{" "}
                        and{" "}
                        <Link
                          href="/privacy"
                          className="text-[#823690] font-semibold underline"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </>
                    ) : (
                      <>
                        أوافق على{" "}
                        <Link
                          href="/terms"
                          className="text-[#823690] font-semibold underline"
                        >
                          الشروط والأحكام
                        </Link>{" "}
                        و{" "}
                        <Link
                          href="/privacy"
                          className="text-[#823690] font-semibold underline"
                        >
                          سياسة الخصوصية
                        </Link>{" "}
                        الخاصة بشركة لوا لتأجير السيارات.
                      </>
                    )}
                  </span>
                </label>
                {errors.acceptedTerms && (
                  <p className="mt-1 text-xs text-[#b42318]">
                    {errors.acceptedTerms}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sticky Booking Summary */}
          <aside className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.12)] shadow-[0_20px_55px_-28px_rgba(50,21,55,0.32)] p-6 lg:sticky lg:top-[104px]">
            <h2 className="text-lg font-bold text-[#321537] pb-3.5 mb-4 border-b border-[rgba(50,21,55,0.1)]">
              {isEn ? "Booking Summary" : "ملخص الحجز"}
            </h2>

            <div className="flex items-center gap-3.5 p-3 rounded-[12px] bg-[#f7f6f8] mb-5">
              <Image
                src={activeColor?.image || vehicle.image}
                alt={activeColor ? `${vehicle.name} — ${activeColor.name}` : vehicle.alt}
                width={120}
                height={80}
                className="w-24 h-16 object-contain p-1.5 drop-shadow-[0_6px_10px_rgba(30,10,34,0.2)] shrink-0"
              />
              <div className="min-w-0">
                <p className="font-bold text-[#321537] truncate">
                  <bdi dir="ltr">{vehicle.name}</bdi>
                </p>
                <p className="text-xs text-[#6c5c71]">
                  {getCategoryLabel(vehicle.category, locale)} •{" "}
                  {isEn ? vehiclesEn[vehicle.slug]?.body ?? vehicle.body : vehicle.body}
                </p>
                {activeColor && (
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#321537] mt-1">
                    <span
                      className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: activeColor.hex || "#111827" }}
                    />
                    <span>
                      {isEn
                        ? activeColor.nameEn || activeColor.name
                        : activeColor.name}
                    </span>
                  </p>
                )}
                <p className="text-xs font-semibold text-[#823690] mt-0.5">
                  {formatCurrency(vehicle.pricePerDay, locale)} /{" "}
                  {isEn ? "day" : "يوم"}
                </p>
              </div>
            </div>

            <dl className="space-y-2.5 text-sm pb-4 mb-4 border-b border-[rgba(50,21,55,0.1)]">
              <div className="flex justify-between gap-2">
                <dt className="text-[#6c5c71]">
                  {isEn ? "Pickup" : "الاستلام"}
                </dt>
                <dd className="font-semibold text-[#231327] text-end">
                  {isEn ? pickupCityObj.nameEn : pickupCityObj.name} •{" "}
                  {formatArabicDate(pickupDate, locale)} ({pickupTime})
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6c5c71]">
                  {isEn ? "Return" : "التسليم"}
                </dt>
                <dd className="font-semibold text-[#231327] text-end">
                  {sameReturn
                    ? isEn
                      ? pickupCityObj.nameEn
                      : pickupCityObj.name
                    : isEn
                    ? returnCityObj.nameEn
                    : returnCityObj.name}{" "}
                  • {formatArabicDate(returnDate, locale)} ({returnTime})
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6c5c71]">{isEn ? "Duration" : "المدة"}</dt>
                <dd className="font-semibold text-[#231327]">
                  {days}{" "}
                  {isEn
                    ? days === 1
                      ? "day"
                      : "days"
                    : days === 1
                    ? "يوم"
                    : days === 2
                    ? "يومان"
                    : "أيام"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6c5c71] inline-flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-[#823690]" aria-hidden="true" />
                  {isEn ? "Payment" : "طريقة الدفع"}
                </dt>
                <dd className="font-semibold text-[#823690] text-end">
                  {isEn ? selectedPayment.labelEn : selectedPayment.label}
                </dd>
              </div>
            </dl>

            {/* Promo / Discount Coupon */}
            <div className="mb-4 p-3 rounded-[12px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.1)] space-y-2">
              <label
                htmlFor="bk-coupon"
                className="flex items-center gap-1.5 text-xs font-bold text-[#321537]"
              >
                <TicketPercent className="w-3.5 h-3.5 text-[#823690]" aria-hidden="true" />
                <span>{isEn ? "Promo / Loyalty Code" : "كود خصم / كوبون الولاء"}</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="bk-coupon"
                  type="text"
                  dir="ltr"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase());
                    setCouponError(null);
                  }}
                  placeholder={isEn ? "e.g. LUA10" : "مثال: LUA10"}
                  className="flex-1 min-w-0 rounded-lg border border-[rgba(50,21,55,0.16)] bg-white px-3 py-2 text-xs font-mono uppercase"
                />
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="px-3 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100 cursor-pointer inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>{isEn ? "Remove" : "إزالة"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={checkingCoupon}
                    onClick={() => void handleApplyCoupon()}
                    className="px-3.5 py-2 rounded-lg bg-[#321537] text-[#f9cc10] text-xs font-bold hover:bg-[#491e52] disabled:opacity-60 cursor-pointer inline-flex items-center gap-1.5"
                  >
                    {checkingCoupon ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : null}
                    <span>{isEn ? "Apply" : "تطبيق"}</span>
                  </button>
                )}
              </div>
              {couponMessage && (
                <p className="text-[11px] font-semibold text-emerald-700">
                  {couponMessage}
                </p>
              )}
              {couponError && (
                <p className="text-[11px] font-semibold text-[#b42318]">
                  {couponError}
                </p>
              )}
            </div>

            <dl className="space-y-2.5 text-sm mb-4">
              <div className="flex justify-between">
                <dt className="text-[#6c5c71]">
                  {isEn ? "Base Rental" : "قيمة الإيجار الأساسي"}
                </dt>
                <dd className="font-semibold text-[#231327]">
                  {formatCurrency(baseRental, locale)}
                </dd>
              </div>
              {addonsCost > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#6c5c71]">
                    {isEn ? "Add-on Services" : "الخدمات الإضافية"}
                  </dt>
                  <dd className="font-semibold text-[#231327]">
                    {formatCurrency(addonsCost, locale)}
                  </dd>
                </div>
              )}
              {differentCityFee > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#6c5c71]">
                    {isEn ? "Intercity Return Fee" : "رسوم التسليم في مدينة أخرى"}
                  </dt>
                  <dd className="font-semibold text-[#231327]">
                    {formatCurrency(differentCityFee, locale)}
                  </dd>
                </div>
              )}
              {discountAmount > 0 && appliedCoupon && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <dt>
                    {isEn
                      ? `Discount (${appliedCoupon.code})`
                      : `خصم الكوبون (${appliedCoupon.code})`}
                  </dt>
                  <dd>-{formatCurrency(discountAmount, locale)}</dd>
                </div>
              )}
              {vatEnabled && (
                <div className="flex justify-between">
                  <dt className="text-[#6c5c71]">{vatLabel}</dt>
                  <dd className="font-semibold text-[#231327]">
                    {formatCurrency(vat, locale)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-[rgba(50,21,55,0.1)] text-base font-bold text-[#321537]">
                <dt>{isEn ? "Estimated Total" : "الإجمالي التقديري"}</dt>
                <dd className="text-[#823690] text-lg">
                  {formatCurrency(total, locale)}
                </dd>
              </div>
              <div className="flex justify-between text-xs text-[#6c5c71]">
                <dt>
                  {isEn
                    ? "Refundable Deposit (at pickup)"
                    : "مبلغ الضمان المسترد (عند الاستلام)"}
                </dt>
                <dd>{formatCurrency(vehicle.deposit, locale)}</dd>
              </div>
            </dl>

            {/* Tabby / Tamara / Tap / Moyasar Payment Info inside Summary */}
            <PaymentBadges compact className="mb-5" />

            {submitError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="lua-btn lua-btn--primary w-full text-base min-h-[54px] disabled:opacity-60"
            >
              <span>
                {submitting
                  ? isEn
                    ? "Redirecting to Payment..."
                    : "جاري التحويل للدفع..."
                  : ["moyasar", "tabby", "tamara", "tap"].includes(paymentMethod)
                  ? isEn
                    ? "Proceed to Payment & Auto-Confirm"
                    : "الدفع وتأكيد الحجز تلقائياً"
                  : isEn
                  ? "Confirm Booking Request"
                  : "تأكيد طلب الحجز"}
              </span>
              <Arrow
                className="w-[18px] h-[18px] lua-btn__arrow"
                aria-hidden="true"
              />
            </button>

            <p className="mt-4 flex items-start gap-2 text-xs text-[#6c5c71] leading-relaxed">
              <ShieldCheck
                className="w-4 h-4 text-[#823690] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                {isEn ? (
                  <>
                    Once payment is verified with Moyasar, Tabby, or Tamara, your reservation is automatically confirmed with instant WhatsApp (
                    <span dir="ltr" className="inline-block font-semibold">
                      {site.contact.phoneDisplay}
                    </span>
                    ) & Email dispatch.
                  </>
                ) : (
                  <>
                    بمجرد التحقق من نجاح الدفع عبر ميسر أو تابي أو تمارا، يتأكد حجزك تلقائياً مع إرسال إشعار واتساب (
                    <span dir="ltr" className="inline-block font-semibold">
                      {site.contact.phoneDisplay}
                    </span>
                    ) والبريد الإلكتروني فوراً.
                  </>
                )}
              </span>
            </p>
          </aside>
        </form>
      </div>
    </section>
  );
}
