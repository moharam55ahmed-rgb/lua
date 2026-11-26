"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  ShieldCheck,
  User,
} from "lucide-react";
import { CITIES } from "@/data/site";
import { VEHICLES } from "@/data/vehicles";
import {
  addDaysISO,
  buildWhatsAppUrl,
  CATEGORY_LABELS,
  cn,
  diffDays,
  formatArabicDate,
  formatCurrency,
  todayISO,
} from "@/lib/utils";
import { WhatsAppIcon } from "@/components/BrandIcons";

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
    desc: "سائق بزي رسمي طوال مدة الحجز",
    pricePerDay: 450,
    flat: false,
  },
  {
    id: "fullInsurance",
    label: "تغطية تأمينية شاملة",
    desc: "حماية إضافية وتقليل نسبة التحمل",
    pricePerDay: 120,
    flat: false,
  },
  {
    id: "airportMeet",
    label: "استقبال وتوصيل المطار VIP",
    desc: "استقبال من صالة الوصول مع المساعدة في الأمتعة",
    pricePerDay: 250,
    flat: true,
  },
  {
    id: "childSeat",
    label: "مقعد أطفال آمن",
    desc: "مقعد أطفال معتمد ومثبت مسبقًا",
    pricePerDay: 45,
    flat: false,
  },
] as const;

type AddonId = (typeof ADDONS)[number]["id"];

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
  acceptedTerms?: string;
}

export function BookingFlow() {
  const params = useSearchParams();
  const today = todayISO();

  const initialCity =
    CITIES.find((c) => c.name === params.get("city"))?.name ?? CITIES[0].name;
  const initialCityObj =
    CITIES.find((c) => c.name === initialCity) ?? CITIES[0];

  const initialPickup = params.get("pickup") || today;
  const initialDropoff =
    params.get("dropoff") || addDaysISO(initialPickup, 3);
  const initialVehicle =
    VEHICLES.find((v) => v.slug === params.get("vehicle"))?.slug ??
    VEHICLES[0].slug;
  const initialChauffeur = params.get("chauffeur") === "1";

  const [pickupCity, setPickupCity] = useState(initialCity);
  const [pickupLocation, setPickupLocation] = useState(
    initialCityObj.locations[0]
  );
  const [sameReturn, setSameReturn] = useState(true);
  const [returnCity, setReturnCity] = useState(initialCity);
  const [returnLocation, setReturnLocation] = useState(
    initialCityObj.locations[0]
  );

  const [pickupDate, setPickupDate] = useState(initialPickup);
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnDate, setReturnDate] = useState(initialDropoff);
  const [returnTime, setReturnTime] = useState("10:00");

  const [vehicleSlug, setVehicleSlug] = useState(initialVehicle);
  const [selectedAddons, setSelectedAddons] = useState<AddonId[]>(
    initialChauffeur ? ["chauffeur"] : []
  );

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [errors, setErrors] = useState<BookingErrors>({});
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const pickupCityObj = useMemo(
    () => CITIES.find((c) => c.name === pickupCity) ?? CITIES[0],
    [pickupCity]
  );
  const returnCityObj = useMemo(
    () => CITIES.find((c) => c.name === returnCity) ?? CITIES[0],
    [returnCity]
  );
  const vehicle = useMemo(
    () => VEHICLES.find((v) => v.slug === vehicleSlug) ?? VEHICLES[0],
    [vehicleSlug]
  );

  const days = diffDays(pickupDate, returnDate);
  const baseRental = vehicle.pricePerDay * days;

  const addonsCost = selectedAddons.reduce((sum, id) => {
    const addon = ADDONS.find((a) => a.id === id);
    if (!addon) return sum;
    return sum + (addon.flat ? addon.pricePerDay : addon.pricePerDay * days);
  }, 0);

  const differentCityFee = !sameReturn && returnCity !== pickupCity ? 350 : 0;
  const subtotal = baseRental + addonsCost + differentCityFee;
  const vat = Math.round(subtotal * 0.15);
  const total = subtotal + vat;

  const toggleAddon = (id: AddonId) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handlePickupCityChange = (nextCity: string) => {
    setPickupCity(nextCity);
    const found = CITIES.find((c) => c.name === nextCity);
    if (found) {
      setPickupLocation(found.locations[0]);
      if (sameReturn) {
        setReturnCity(nextCity);
        setReturnLocation(found.locations[0]);
      }
    }
  };

  const handleReturnCityChange = (nextCity: string) => {
    setReturnCity(nextCity);
    const found = CITIES.find((c) => c.name === nextCity);
    if (found) setReturnLocation(found.locations[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: BookingErrors = {};

    if (!pickupCity) nextErrors.pickupCity = "يرجى اختيار مدينة الاستلام.";
    if (!pickupLocation)
      nextErrors.pickupLocation = "يرجى اختيار موقع الاستلام.";
    if (!sameReturn && !returnCity)
      nextErrors.returnCity = "يرجى اختيار مدينة التسليم.";
    if (!pickupDate) nextErrors.pickupDate = "يرجى اختيار تاريخ الاستلام.";
    else if (pickupDate < today)
      nextErrors.pickupDate = "لا يمكن أن يكون تاريخ الاستلام في الماضي.";
    if (!returnDate) nextErrors.returnDate = "يرجى اختيار تاريخ التسليم.";
    else if (pickupDate && returnDate < pickupDate)
      nextErrors.returnDate = "لا يمكن أن يسبق تاريخ التسليم تاريخ الاستلام.";
    if (!vehicleSlug) nextErrors.vehicleSlug = "يرجى اختيار السيارة.";
    if (fullName.trim().length < 3)
      nextErrors.fullName = "يرجى إدخال الاسم الكامل (3 أحرف على الأقل).";
    if (!/^(\+?966|0)?5\d{8}$/.test(phone.replace(/[\s-]/g, ""))) {
      nextErrors.phone = "يرجى إدخال رقم جوال سعودي صحيح (مثال: 05XXXXXXXX).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "يرجى إدخال بريد إلكتروني صحيح.";
    }
    if (!acceptedTerms) {
      nextErrors.acceptedTerms = "يرجى الموافقة على الشروط والأحكام للمتابعة.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const code = `LUA-${Math.floor(100000 + Math.random() * 900000)}`;
    setConfirmedRef(code);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (confirmedRef) {
    const waUrl = buildWhatsAppUrl([
      "مرحبًا فريق لوا لتأجير السيارات،",
      `تم إرسال طلب حجز عبر الموقع برقم مرجعي: ${confirmedRef}`,
      `• السيارة: ${vehicle.name}`,
      `• الاستلام: ${pickupCity} (${pickupLocation}) — ${pickupDate} الساعة ${pickupTime}`,
      `• التسليم: ${sameReturn ? pickupCity : returnCity} (${
        sameReturn ? pickupLocation : returnLocation
      }) — ${returnDate} الساعة ${returnTime}`,
      `• الإجمالي التقديري شامل الضريبة: ${formatCurrency(total)}`,
      `• الاسم: ${fullName}`,
      `• الجوال: ${phone}`,
    ]);

    return (
      <section className="lua-section">
        <div className="lua-container max-w-3xl">
          <div className="rounded-[18px] bg-white border border-[rgba(50,21,55,0.12)] shadow-[0_24px_60px_-30px_rgba(50,21,55,0.3)] p-8 max-sm:p-5">
            <div className="flex flex-col items-center text-center pb-6 mb-6 border-b border-[rgba(50,21,55,0.1)]">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 grid place-items-center mb-4">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <p className="text-sm font-semibold text-[#823690] mb-1">
                تم استلام طلب الحجز بنجاح
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#321537]">
                شكرًا لك، {fullName}
              </h2>
              <p className="mt-2 text-[#6c5c71] text-sm max-w-lg">
                سيتواصل معك فريق الحجوزات في لوا خلال دقائق لتأكيد التوفر
                وترتيب تسليم السيارة.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f6f3f7] text-sm">
                <span className="text-[#6c5c71]">الرقم المرجعي:</span>
                <strong className="font-bold text-[#321537]" dir="ltr">
                  {confirmedRef}
                </strong>
              </div>
            </div>

            <dl className="grid sm:grid-cols-2 gap-4 text-sm mb-7">
              <div className="p-3.5 rounded-[10px] bg-[#f7f6f8]">
                <dt className="text-xs text-[#6c5c71] mb-1">السيارة المختارة</dt>
                <dd className="font-bold text-[#321537]">
                  <bdi dir="ltr">{vehicle.name}</bdi> ({CATEGORY_LABELS[vehicle.category]})
                </dd>
              </div>
              <div className="p-3.5 rounded-[10px] bg-[#f7f6f8]">
                <dt className="text-xs text-[#6c5c71] mb-1">مدة التأجير</dt>
                <dd className="font-bold text-[#321537]">
                  {days} {days === 1 ? "يوم" : days === 2 ? "يومان" : "أيام"}
                </dd>
              </div>
              <div className="p-3.5 rounded-[10px] bg-[#f7f6f8]">
                <dt className="text-xs text-[#6c5c71] mb-1">الاستلام</dt>
                <dd className="font-semibold text-[#231327]">
                  {pickupCity} — {pickupLocation}
                  <span className="block text-xs text-[#6c5c71] mt-0.5">
                    {formatArabicDate(pickupDate)} • {pickupTime}
                  </span>
                </dd>
              </div>
              <div className="p-3.5 rounded-[10px] bg-[#f7f6f8]">
                <dt className="text-xs text-[#6c5c71] mb-1">التسليم</dt>
                <dd className="font-semibold text-[#231327]">
                  {sameReturn ? pickupCity : returnCity} —{" "}
                  {sameReturn ? pickupLocation : returnLocation}
                  <span className="block text-xs text-[#6c5c71] mt-0.5">
                    {formatArabicDate(returnDate)} • {returnTime}
                  </span>
                </dd>
              </div>
              <div className="p-3.5 rounded-[10px] bg-[#f6eef8] sm:col-span-2 flex items-center justify-between">
                <dt className="font-semibold text-[#321537]">
                  الإجمالي التقديري شامل الضريبة (15%)
                </dt>
                <dd className="text-xl font-bold text-[#823690]">
                  {formatCurrency(total)}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3 justify-center">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="lua-btn lua-btn--whatsapp"
              >
                <WhatsAppIcon className="w-[18px] h-[18px]" />
                <span>تأكيد سريع عبر واتساب</span>
              </a>
              <button
                type="button"
                onClick={() => setConfirmedRef(null)}
                className="lua-btn lua-btn--ghost"
              >
                إجراء حجز جديد
              </button>
              <Link href="/fleet" className="lua-btn lua-btn--primary">
                <span>تصفح الأسطول</span>
              </Link>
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
          {/* Left column: Form steps */}
          <div className="space-y-7 min-w-0">
            {/* 1. Locations & Dates */}
            <div className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-6 max-sm:p-5">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-full bg-[#321537] text-[#f9cc10] text-sm font-bold grid place-items-center shrink-0">
                  1
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#321537]">
                    تفاصيل الاستلام والتسليم
                  </h2>
                  <p className="text-xs text-[#6c5c71]">
                    حدد المدينة، نقطة الاستلام، وتواريخ الرحلة.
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
                    مدينة الاستلام
                  </label>
                  <div className="relative">
                    <select
                      id="bk-pickup-city"
                      value={pickupCity}
                      onChange={(e) => handlePickupCityChange(e.target.value)}
                      className="lua-input-field pe-10 appearance-none cursor-pointer"
                    >
                      {CITIES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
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
                    نقطة الاستلام
                  </label>
                  <div className="relative">
                    <select
                      id="bk-pickup-loc"
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="lua-input-field pe-10 appearance-none cursor-pointer"
                    >
                      {pickupCityObj.locations.map((loc) => (
                        <option key={loc} value={loc}>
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

                {/* Same return toggle */}
                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#231327] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={sameReturn}
                      onChange={(e) => setSameReturn(e.target.checked)}
                      className="w-4 h-4 accent-[#823690]"
                    />
                    <span>تسليم السيارة في نفس موقع الاستلام</span>
                  </label>
                </div>

                {!sameReturn && (
                  <>
                    <div>
                      <label
                        htmlFor="bk-return-city"
                        className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
                      >
                        <MapPin className="w-4 h-4 text-[#823690]" aria-hidden="true" />
                        مدينة التسليم
                      </label>
                      <div className="relative">
                        <select
                          id="bk-return-city"
                          value={returnCity}
                          onChange={(e) => handleReturnCityChange(e.target.value)}
                          className="lua-input-field pe-10 appearance-none cursor-pointer"
                        >
                          {CITIES.map((c) => (
                            <option key={c.id} value={c.name}>
                              {c.name}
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
                        نقطة التسليم
                      </label>
                      <div className="relative">
                        <select
                          id="bk-return-loc"
                          value={returnLocation}
                          onChange={(e) => setReturnLocation(e.target.value)}
                          className="lua-input-field pe-10 appearance-none cursor-pointer"
                        >
                          {returnCityObj.locations.map((loc) => (
                            <option key={loc} value={loc}>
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
                    <Calendar className="w-4 h-4 text-[#823690]" aria-hidden="true" />
                    تاريخ الاستلام
                  </label>
                  <input
                    id="bk-pickup-date"
                    type="date"
                    min={today}
                    value={pickupDate}
                    onChange={(e) => {
                      setPickupDate(e.target.value);
                      setErrors((p) => ({ ...p, pickupDate: undefined }));
                      if (returnDate < e.target.value) {
                        setReturnDate(addDaysISO(e.target.value, 1));
                      }
                    }}
                    className={cn(
                      "lua-input-field",
                      errors.pickupDate && "is-invalid"
                    )}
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
                    وقت الاستلام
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
                    <Calendar className="w-4 h-4 text-[#823690]" aria-hidden="true" />
                    تاريخ التسليم
                  </label>
                  <input
                    id="bk-return-date"
                    type="date"
                    min={pickupDate || today}
                    value={returnDate}
                    onChange={(e) => {
                      setReturnDate(e.target.value);
                      setErrors((p) => ({ ...p, returnDate: undefined }));
                    }}
                    className={cn(
                      "lua-input-field",
                      errors.returnDate && "is-invalid"
                    )}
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
                    وقت التسليم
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
            </div>

            {/* 2. Vehicle Selection */}
            <div className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-6 max-sm:p-5">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-full bg-[#321537] text-[#f9cc10] text-sm font-bold grid place-items-center shrink-0">
                  2
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#321537]">
                    اختيار السيارة
                  </h2>
                  <p className="text-xs text-[#6c5c71]">
                    اختر السيارة المناسبة من أسطول لوا.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {VEHICLES.map((v) => {
                  const selected = v.slug === vehicleSlug;
                  return (
                    <button
                      key={v.slug}
                      type="button"
                      onClick={() => setVehicleSlug(v.slug)}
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
                      <div className="aspect-[3/2] mb-2 overflow-hidden">
                        <Image
                          src={v.image}
                          alt={v.alt}
                          width={320}
                          height={213}
                          className="w-full h-full object-cover mix-blend-multiply"
                        />
                      </div>
                      <p className="font-bold text-sm text-[#231327] leading-snug">
                        <bdi dir="ltr">{v.name}</bdi>
                      </p>
                      <p className="text-xs text-[#6c5c71]">
                        {CATEGORY_LABELS[v.category]}
                      </p>
                      <p className="mt-1.5 text-xs font-bold text-[#823690]">
                        {formatCurrency(v.pricePerDay)} / يوم
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Optional Add-ons */}
            <div className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-6 max-sm:p-5">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-full bg-[#321537] text-[#f9cc10] text-sm font-bold grid place-items-center shrink-0">
                  3
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#321537]">
                    خيارات وخدمات إضافية
                  </h2>
                  <p className="text-xs text-[#6c5c71]">
                    أضف ما يناسب احتياجات رحلتك (اختياري).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ADDONS.map((addon) => {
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
                            {addon.label}
                          </span>
                          <span className="text-xs font-bold text-[#823690] shrink-0">
                            +{formatCurrency(addon.pricePerDay)}
                            {addon.flat ? "" : "/يوم"}
                          </span>
                        </div>
                        <p className="text-xs text-[#6c5c71] mt-0.5">
                          {addon.desc}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 4. Customer Info */}
            <div className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-6 max-sm:p-5">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-full bg-[#321537] text-[#f9cc10] text-sm font-bold grid place-items-center shrink-0">
                  4
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#321537]">
                    بيانات المستأجر
                  </h2>
                  <p className="text-xs text-[#6c5c71]">
                    نستخدم هذه البيانات للتواصل وتأكيد الحجز فقط.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="bk-name"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    <User className="w-4 h-4 text-[#823690]" aria-hidden="true" />
                    الاسم الكامل *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setErrors((p) => ({ ...p, fullName: undefined }));
                    }}
                    placeholder="الاسم الثلاثي"
                    className={cn(
                      "lua-input-field",
                      errors.fullName && "is-invalid"
                    )}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-[#b42318]">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="bk-phone"
                    className="block text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    رقم الجوال *
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setErrors((p) => ({ ...p, phone: undefined }));
                    }}
                    placeholder="05XXXXXXXX"
                    className={cn(
                      "lua-input-field text-end",
                      errors.phone && "is-invalid"
                    )}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-[#b42318]">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="bk-email"
                    className="block text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    البريد الإلكتروني *
                  </label>
                  <input
                    id="bk-email"
                    type="email"
                    dir="ltr"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder="name@example.com"
                    className={cn(
                      "lua-input-field text-end",
                      errors.email && "is-invalid"
                    )}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#b42318]">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="bk-id"
                    className="block text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    رقم الهوية / الإقامة / الجواز{" "}
                    <span className="font-normal text-[#6c5c71]">(اختياري)</span>
                  </label>
                  <input
                    id="bk-id"
                    type="text"
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    placeholder="يُتحقق منه عند الاستلام"
                    className="lua-input-field"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="bk-notes"
                    className="block text-sm font-semibold text-[#321537] mb-1.5"
                  >
                    ملاحظات إضافية{" "}
                    <span className="font-normal text-[#6c5c71]">(اختياري)</span>
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="مثال: رقم الرحلة الجوية، عنوان التوصيل الدقيق، أو أي طلب خاص..."
                    className="lua-input-field min-h-[88px] resize-y"
                  />
                </div>

                <div className="sm:col-span-2">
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
          </div>

          {/* Right column: Sticky Booking Summary */}
          <aside className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.12)] shadow-[0_20px_55px_-28px_rgba(50,21,55,0.32)] p-6 lg:sticky lg:top-[104px]">
            <h2 className="text-lg font-bold text-[#321537] pb-3.5 mb-4 border-b border-[rgba(50,21,55,0.1)]">
              ملخص الحجز
            </h2>

            <div className="flex items-center gap-3.5 p-3 rounded-[12px] bg-[#f7f6f8] mb-5">
              <Image
                src={vehicle.image}
                alt={vehicle.alt}
                width={120}
                height={80}
                className="w-24 h-16 object-cover mix-blend-multiply shrink-0"
              />
              <div className="min-w-0">
                <p className="font-bold text-[#321537] truncate">
                  <bdi dir="ltr">{vehicle.name}</bdi>
                </p>
                <p className="text-xs text-[#6c5c71]">
                  {CATEGORY_LABELS[vehicle.category]} • {vehicle.body}
                </p>
                <p className="text-xs font-semibold text-[#823690] mt-0.5">
                  {formatCurrency(vehicle.pricePerDay)} / يوم
                </p>
              </div>
            </div>

            <dl className="space-y-2.5 text-sm pb-4 mb-4 border-b border-[rgba(50,21,55,0.1)]">
              <div className="flex justify-between gap-2">
                <dt className="text-[#6c5c71]">الاستلام</dt>
                <dd className="font-semibold text-[#231327] text-end">
                  {pickupCity} • {formatArabicDate(pickupDate)} ({pickupTime})
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6c5c71]">التسليم</dt>
                <dd className="font-semibold text-[#231327] text-end">
                  {sameReturn ? pickupCity : returnCity} •{" "}
                  {formatArabicDate(returnDate)} ({returnTime})
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6c5c71]">المدة</dt>
                <dd className="font-semibold text-[#231327]">
                  {days} {days === 1 ? "يوم" : days === 2 ? "يومان" : "أيام"}
                </dd>
              </div>
            </dl>

            <dl className="space-y-2.5 text-sm mb-5">
              <div className="flex justify-between">
                <dt className="text-[#6c5c71]">قيمة الإيجار الأساسي</dt>
                <dd className="font-semibold text-[#231327]">
                  {formatCurrency(baseRental)}
                </dd>
              </div>
              {addonsCost > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#6c5c71]">الخدمات الإضافية</dt>
                  <dd className="font-semibold text-[#231327]">
                    {formatCurrency(addonsCost)}
                  </dd>
                </div>
              )}
              {differentCityFee > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#6c5c71]">رسوم التسليم في مدينة أخرى</dt>
                  <dd className="font-semibold text-[#231327]">
                    {formatCurrency(differentCityFee)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#6c5c71]">ضريبة القيمة المضافة (15%)</dt>
                <dd className="font-semibold text-[#231327]">
                  {formatCurrency(vat)}
                </dd>
              </div>
              <div className="flex justify-between pt-3 border-t border-[rgba(50,21,55,0.1)] text-base font-bold text-[#321537]">
                <dt>الإجمالي التقديري</dt>
                <dd className="text-[#823690] text-lg">
                  {formatCurrency(total)}
                </dd>
              </div>
              <div className="flex justify-between text-xs text-[#6c5c71]">
                <dt>مبلغ الضمان المسترد (عند الاستلام)</dt>
                <dd>{formatCurrency(vehicle.deposit)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              className="lua-btn lua-btn--primary w-full text-base min-h-[54px]"
            >
              <span>تأكيد طلب الحجز</span>
              <ArrowLeft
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
                لا يُخصم أي مبلغ إلكترونيًا الآن — يؤكد فريق لوا التوفر وتفاصيل
                الدفع عند التواصل.
              </span>
            </p>
          </aside>
        </form>
      </div>
    </section>
  );
}
