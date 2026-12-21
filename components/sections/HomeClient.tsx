"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarClock,
  Car,
  Check,
  ChevronDown,
  KeyRound,
  MapPin,
  Plane,
  RotateCw,
  Scale,
  Search,
  Star,
  Tag,
  UserCheck,
  Video,
} from "lucide-react";
import { FLEET_CATEGORIES } from "@/data/site";
import type { FleetCategoryId, Service, Vehicle } from "@/types";
import {
  addDaysISO,
  buildWhatsAppUrl,
  cn,
  formatArabicDate,
  getCategoryLabel,
  todayISO,
} from "@/lib/utils";
import { DatePickerField } from "@/components/DatePickerField";
import { BrandsSection } from "@/components/sections/BrandsSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { VehicleModal } from "@/components/VehicleModal";
import { ServiceModal } from "@/components/ServiceModal";
import { ContactModal, type ContactContext } from "@/components/ContactModal";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { Reveal } from "@/components/MotionProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { useCompare } from "@/components/CompareProvider";
import { useSiteData } from "@/components/SiteDataProvider";

const SERVICE_ICONS = {
  airport: Plane,
  chauffeur: UserCheck,
  flexible: CalendarClock,
  delivery: KeyRound,
} as const;

interface SearchSummary {
  city: string;
  pickup: string;
  dropoff: string;
}

export function HomeClient() {
  const { locale, isEn } = useLanguage();
  const { isSelected, toggle } = useCompare();
  const {
    site,
    cms,
    vehicles,
    vehiclesEn,
    services,
    servicesEn,
    cities,
    getVehicleReviews,
    initialLoaded,
  } = useSiteData();
  const hero = cms.hero;
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  const heroSlides = useMemo(() => {
    const raw = [site.assets.hero, ...(site.assets.heroSlides ?? [])];
    const unique: string[] = [];
    for (const item of raw) {
      const url = typeof item === "string" ? item.trim() : "";
      if (url && !unique.includes(url)) {
        unique.push(url);
      }
    }
    return unique.slice(0, 4);
  }, [site.assets.hero, site.assets.heroSlides]);

  const [activeSlide, setActiveSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  useEffect(() => {
    if (activeSlide >= heroSlides.length) {
      setActiveSlide(0);
    }
  }, [activeSlide, heroSlides.length]);

  useEffect(() => {
    if (!initialLoaded || heroPaused || heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [initialLoaded, heroPaused, heroSlides.length]);

  const [city, setCity] = useState("");
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [errors, setErrors] = useState<{
    city?: string;
    pickup?: string;
    dropoff?: string;
  }>({});
  const [searchSummary, setSearchSummary] = useState<SearchSummary | null>(null);
  const [activeCategory, setActiveCategory] = useState<FleetCategoryId | "all">(
    "all"
  );

  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactContext, setContactContext] = useState<ContactContext>({
    type: "general",
  });

  const heroRef = useRef<HTMLDivElement>(null);
  const bookingRef = useRef<HTMLElement>(null);
  const fleetRef = useRef<HTMLElement>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroBgY = useTransform(heroScroll, [0, 1], ["0%", "14%"]);
  const heroBgScale = useTransform(heroScroll, [0, 1], [1.02, 1.1]);

  const minDate = todayISO();

  const filteredVehicles =
    activeCategory === "all"
      ? vehicles
      : vehicles.filter((v) => v.category === activeCategory);

  const openContact = (ctx: ContactContext) => {
    setSelectedVehicle(null);
    setSelectedService(null);
    setContactContext(ctx);
    setContactOpen(true);
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { city?: string; pickup?: string; dropoff?: string } = {};
    const today = todayISO();

    if (!city)
      nextErrors.city = isEn
        ? "Please select a pickup city."
        : "يرجى اختيار مدينة الاستلام.";
    if (!pickup)
      nextErrors.pickup = isEn
        ? "Please select a pickup date."
        : "يرجى اختيار تاريخ الاستلام.";
    else if (pickup < today)
      nextErrors.pickup = isEn
        ? "Pickup date cannot be in the past."
        : "لا يمكن أن يكون تاريخ الاستلام في الماضي.";
    if (!dropoff)
      nextErrors.dropoff = isEn
        ? "Please select a return date."
        : "يرجى اختيار تاريخ التسليم.";
    else if (pickup && dropoff < pickup)
      nextErrors.dropoff = isEn
        ? "Return date cannot be before pickup date."
        : "لا يمكن أن يسبق تاريخ التسليم تاريخ الاستلام.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSearchSummary({ city, pickup, dropoff });
    fleetRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const bookingQuery = searchSummary
    ? `/booking?city=${encodeURIComponent(
        searchSummary.city
      )}&pickup=${encodeURIComponent(
        searchSummary.pickup
      )}&dropoff=${encodeURIComponent(searchSummary.dropoff)}`
    : "/booking";

  const heroWhatsAppUrl = buildWhatsAppUrl(
    isEn
      ? ["Hello LUA Car Rental Team, I would like to inquire about renting a car."]
      : ["مرحبًا فريق لوا لتأجير السيارات، أرغب في الاستفسار عن تأجير سيارة."],
    site.contact.whatsapp
  );

  return (
    <>
      <div className="lua-hero-stage" ref={heroRef}>
        {/* ============ HERO ============ */}
        <section
          className="lua-hero"
          id="home"
          aria-labelledby="lua-hero-title"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
        >
        <motion.div
          className="lua-hero__media will-change-transform"
          style={{ y: heroBgY, scale: heroBgScale }}
        >
          {initialLoaded &&
            heroSlides.map((src, idx) => (
              <Image
                key={`${src}-${idx}`}
                src={src}
                alt={
                  isEn
                    ? "LUA Car Rental luxury fleet in Saudi Arabia"
                    : "أسطول لوا لتأجير السيارات الفاخرة في المملكة العربية السعودية"
                }
                width={1942}
                height={809}
                priority={idx === 0}
                sizes="100vw"
                className={cn(
                  "lua-hero__img absolute inset-0 transition-opacity duration-700 ease-out",
                  idx === activeSlide ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
              />
            ))}
          {initialLoaded && heroSlides.length > 1 && (
            <div
              className="absolute bottom-4 md:bottom-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1a0a1e]/45 backdrop-blur-xs border border-white/15"
              role="tablist"
              aria-label={isEn ? "Banner slides" : "شرائح البانر"}
            >
              {heroSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeSlide}
                  aria-label={
                    isEn ? `Slide ${idx + 1}` : `الشريحة ${idx + 1}`
                  }
                  onClick={() => setActiveSlide(idx)}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300 cursor-pointer",
                    idx === activeSlide
                      ? "w-6 bg-[#f9cc10]"
                      : "w-2 bg-white/55 hover:bg-white/85"
                  )}
                />
              ))}
            </div>
          )}
        </motion.div>
        <div className="lua-hero__overlay" aria-hidden="true" />

        <div className="lua-container lua-hero__content">
          <div className="lua-hero__copy">
            <motion.p
              className="lua-hero__eyebrow"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
            >
              {isEn ? hero.eyebrowEn || site.englishName : hero.eyebrow || site.name}
            </motion.p>
            <motion.h1
              className="lua-hero__title"
              id="lua-hero-title"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.05,
                ease: [0.2, 0.7, 0.2, 1],
              }}
            >
              {isEn ? (
                <>
                  <span className="lua-line">{hero.titleLine1En}</span>
                  <span className="lua-line">{hero.titleLine2En}</span>
                </>
              ) : (
                <>
                  <span className="lua-line">{hero.titleLine1}</span>
                  <span className="lua-line">{hero.titleLine2}</span>
                </>
              )}
            </motion.h1>
            <motion.p
              className="lua-hero__text whitespace-pre-line"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.1,
                ease: [0.2, 0.7, 0.2, 1],
              }}
            >
              {isEn ? hero.subtitleEn : hero.subtitle}
            </motion.p>
            <motion.div
              className="lua-hero__actions"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.15,
                ease: [0.2, 0.7, 0.2, 1],
              }}
            >
              <a className="lua-btn lua-btn--primary" href="#fleet">
                <span>{isEn ? "Explore Our Fleet" : "اكتشف أسطولنا"}</span>
                <Arrow
                  className="w-[18px] h-[18px] lua-btn__arrow"
                  aria-hidden="true"
                />
              </a>
              <a
                className="lua-btn lua-btn--ghost-light"
                href={heroWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className="w-[18px] h-[18px]" />
                <span>{isEn ? "Contact Us" : "تواصل معنا"}</span>
              </a>
            </motion.div>

            {/* Animated Glass Feature Chips */}
            <motion.ul
              className="mt-7 flex flex-wrap gap-2.5 text-xs font-medium text-white/90"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.25,
                ease: [0.2, 0.7, 0.2, 1],
              }}
            >
              {(isEn ? hero.pillsEn : hero.pills).map((pill) => (
                <li
                  key={pill}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-xs"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#f9cc10]"
                    aria-hidden="true"
                  />
                  <span>{pill}</span>
                </li>
              ))}
            </motion.ul>
          </div>
        </div>
      </section>

      {/* ============ BOOKING SEARCH ============ */}
      <motion.section
        className="lua-booking"
        id="booking"
        ref={bookingRef}
        aria-labelledby="lua-booking-title"
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <div className="lua-container">
          <form
            className="lua-booking__panel"
            onSubmit={handleBookingSubmit}
            noValidate
          >
            <h2 className="sr-only" id="lua-booking-title">
              {isEn ? "Find your car" : "ابحث عن سيارتك"}
            </h2>

            <div
              className={cn("lua-field", errors.city && "is-invalid")}
              data-field="city"
            >
              <label className="lua-field__label" htmlFor="home-city">
                <MapPin
                  className="w-[18px] h-[18px] text-[#823690]"
                  aria-hidden="true"
                />
                {isEn ? "Pickup City" : "مدينة الاستلام"}
              </label>
              <div className="lua-field__control">
                <select
                  id="home-city"
                  name="city"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setErrors((prev) => ({ ...prev, city: undefined }));
                  }}
                  aria-describedby="home-city-error"
                  className={cn(!city && "text-[#6c5c71]")}
                >
                  <option value="" disabled>
                    {isEn ? "Select city" : "اختر المدينة"}
                  </option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.name}>
                      {isEn ? c.nameEn : c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-[18px] h-[18px] lua-field__chevron"
                  aria-hidden="true"
                />
              </div>
              {errors.city && (
                <p
                  className="lua-field__error"
                  id="home-city-error"
                  aria-live="polite"
                >
                  {errors.city}
                </p>
              )}
            </div>

            <div
              className={cn("lua-field", errors.pickup && "is-invalid")}
              data-field="pickup"
            >
              <label className="lua-field__label" htmlFor="home-pickup">
                <Calendar
                  className="w-[18px] h-[18px] text-[#823690]"
                  aria-hidden="true"
                />
                {isEn ? "Pickup Date" : "تاريخ الاستلام"}
              </label>
              <div className="lua-field__control">
                <DatePickerField
                  id="home-pickup"
                  variant="hero"
                  value={pickup}
                  minDate={minDate}
                  rangeStart={pickup}
                  rangeEnd={dropoff}
                  placeholderAr="اختر تاريخ الاستلام"
                  placeholderEn="Select pickup date"
                  invalid={Boolean(errors.pickup)}
                  ariaDescribedBy="home-pickup-error"
                  onChange={(next) => {
                    setPickup(next);
                    setErrors((prev) => ({ ...prev, pickup: undefined }));
                    if (next && (!dropoff || dropoff < next)) {
                      setDropoff(addDaysISO(next, 1));
                    }
                  }}
                />
              </div>
              {errors.pickup && (
                <p
                  className="lua-field__error"
                  id="home-pickup-error"
                  aria-live="polite"
                >
                  {errors.pickup}
                </p>
              )}
            </div>

            <div
              className={cn("lua-field", errors.dropoff && "is-invalid")}
              data-field="dropoff"
            >
              <label className="lua-field__label" htmlFor="home-dropoff">
                <Calendar
                  className="w-[18px] h-[18px] text-[#823690]"
                  aria-hidden="true"
                />
                {isEn ? "Return Date" : "تاريخ التسليم"}
              </label>
              <div className="lua-field__control">
                <DatePickerField
                  id="home-dropoff"
                  variant="hero"
                  value={dropoff}
                  minDate={pickup || minDate}
                  rangeStart={pickup}
                  rangeEnd={dropoff}
                  placeholderAr="اختر تاريخ التسليم"
                  placeholderEn="Select return date"
                  invalid={Boolean(errors.dropoff)}
                  ariaDescribedBy="home-dropoff-error"
                  onChange={(next) => {
                    setDropoff(next);
                    setErrors((prev) => ({ ...prev, dropoff: undefined }));
                  }}
                />
              </div>
              {errors.dropoff && (
                <p
                  className="lua-field__error"
                  id="home-dropoff-error"
                  aria-live="polite"
                >
                  {errors.dropoff}
                </p>
              )}
            </div>

            <button
              className="lua-btn lua-btn--primary lua-booking__submit"
              type="submit"
            >
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>{isEn ? "Find Your Car" : "ابحث عن سيارتك"}</span>
            </button>
          </form>
        </div>
      </motion.section>
      </div>

      {/* ============ MANUFACTURER LOGOS ============ */}
      <BrandsSection />

      {/* ============ FLEET ============ */}
      <section
        className="lua-section lua-fleet"
        id="fleet"
        ref={fleetRef}
        aria-labelledby="lua-fleet-title"
      >
        <div className="lua-container">
          <div className="flex flex-wrap items-end justify-between gap-4 lua-section__head">
            <Reveal>
              <p className="lua-eyebrow">{isEn ? "Our Fleet" : "أسطولنا"}</p>
              <h2 className="lua-section__title" id="lua-fleet-title">
                {isEn ? "A car for every journey." : "سيارة تناسب كل رحلة."}
              </h2>
            </Reveal>
            <div className="flex items-center gap-5">
              <Link href="/compare" className="lua-link gap-1.5 text-[15px]">
                <Scale className="w-4 h-4" aria-hidden="true" />
                <span>{isEn ? "Compare Cars" : "مقارنة السيارات"}</span>
              </Link>
              <Link href="/fleet" className="lua-link gap-1.5 text-[15px]">
                <span>
                  {isEn ? "Browse Full Fleet" : "استعراض الأسطول الكامل"}
                </span>
                <Arrow className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {searchSummary && (
            <div
              className="lua-fleet__summary"
              role="region"
              aria-label={isEn ? "Search summary" : "ملخص البحث"}
            >
              <Calendar
                className="w-[26px] h-[26px] text-[#823690] shrink-0"
                aria-hidden="true"
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[#321537]">
                  {isEn
                    ? `Your search: Pickup in ${
                        cities.find((c) => c.name === searchSummary.city)
                          ?.nameEn ?? searchSummary.city
                      }, from ${formatArabicDate(
                        searchSummary.pickup,
                        "en"
                      )} to ${formatArabicDate(searchSummary.dropoff, "en")}.`
                    : `بحثك: الاستلام في ${searchSummary.city}، من ${formatArabicDate(
                        searchSummary.pickup,
                        "ar"
                      )} إلى ${formatArabicDate(searchSummary.dropoff, "ar")}.`}
                </p>
                <p className="text-[13.5px] text-[#6c5c71]">
                  {isEn
                    ? "Proceed to direct booking or message our team on WhatsApp to confirm availability."
                    : "يمكنك متابعة الحجز المباشر أو التواصل عبر واتساب لتأكيد التوفر."}
                </p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <Link
                  href={bookingQuery}
                  className="lua-btn lua-btn--primary lua-btn--sm"
                >
                  <span>{isEn ? "Complete Booking" : "إكمال الحجز"}</span>
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    [
                      isEn
                        ? "Hello LUA Team, I want to check availability:"
                        : "مرحبًا فريق لوا، أرغب في الاستفسار عن التوفر:",
                      `${isEn ? "City" : "المدينة"}: ${searchSummary.city}`,
                      `${isEn ? "From" : "من"}: ${searchSummary.pickup} -> ${searchSummary.dropoff}`,
                    ],
                    site.contact.whatsapp
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lua-btn lua-btn--sm lua-btn--whatsapp"
                >
                  <WhatsAppIcon className="w-[17px] h-[17px]" />
                  <span>{isEn ? "Inquire on WhatsApp" : "استفسر عن التوفر"}</span>
                </a>
              </div>
            </div>
          )}

          <div
            className="lua-tabs"
            role="tablist"
            aria-label={isEn ? "Fleet categories" : "فئات الأسطول"}
          >
            {FLEET_CATEGORIES.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className="lua-tab relative z-0 !bg-transparent"
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {selected && (
                    <motion.span
                      layoutId="home-fleet-tab-pill"
                      className="absolute inset-0 rounded-[9px] bg-[#f9cc10] -z-10"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                    />
                  )}
                  <span className="relative z-10">
                    {isEn ? cat.labelEn : cat.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lua-fleet__grid" role="tabpanel">
            {filteredVehicles.map((vehicle, idx) => {
              const en = vehiclesEn[vehicle.slug];
              const ratingBundle = getVehicleReviews(vehicle.slug);
              const compared = isSelected(vehicle.slug);
              return (
                <motion.article
                  key={vehicle.slug}
                  className="lua-car"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(idx % 3, 2) * 0.06,
                    ease: [0.2, 0.7, 0.2, 1],
                  }}
                >
                  <div className="lua-car__media">
                    <div className="absolute top-3 end-3 z-10 flex items-center gap-1.5">
                      {vehicle.showcase360?.displayMode === "3d" &&
                        vehicle.showcase360?.sketchfabUid && (
                          <Link
                            href={`/fleet/${vehicle.slug}`}
                            title={isEn ? "360° View" : "عرض 360°"}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#321537]/90 text-[#f9cc10] backdrop-blur-xs hover:bg-[#321537] transition-colors"
                          >
                            <RotateCw className="w-3 h-3" aria-hidden="true" />
                            <span>360°</span>
                          </Link>
                        )}
                      {vehicle.showcase360?.displayMode === "video" &&
                        vehicle.showcase360?.videoUrl && (
                          <Link
                            href={`/fleet/${vehicle.slug}`}
                            title={isEn ? "Vehicle Video" : "فيديو السيارة"}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#321537]/90 text-[#f9cc10] backdrop-blur-xs hover:bg-[#321537] transition-colors"
                          >
                            <Video className="w-3 h-3" aria-hidden="true" />
                            <span>{isEn ? "Video" : "فيديو"}</span>
                          </Link>
                        )}
                      <button
                        type="button"
                        onClick={() => toggle(vehicle.slug)}
                        aria-pressed={compared}
                        title={isEn ? "Compare" : "قارن"}
                        className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border backdrop-blur-xs transition-colors cursor-pointer",
                          compared
                            ? "bg-[#823690] text-white border-[#823690]"
                            : "bg-white/90 text-[#321537] border-[rgba(50,21,55,0.12)] hover:border-[#823690]"
                        )}
                      >
                        {compared ? (
                          <Check className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Scale className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{isEn ? "Compare" : "قارن"}</span>
                      </button>
                    </div>

                    <Image
                      src={vehicle.image}
                      alt={vehicle.alt}
                      width={768}
                      height={512}
                      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    />
                  </div>
                  <div className="lua-car__body">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="lua-car__name">
                          <bdi dir="ltr">{vehicle.name}</bdi>
                        </h3>
                        <p className="lua-car__category">
                          {getCategoryLabel(vehicle.category, locale)}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f6f3f7] text-xs font-bold text-[#321537] shrink-0">
                        <Star className="w-3.5 h-3.5 fill-[#f9cc10] text-[#f9cc10]" aria-hidden="true" />
                        {ratingBundle.rating.toFixed(1)}
                      </span>
                    </div>
                    <ul className="lua-car__specs">
                      <li className="lua-car__spec">
                        <Car
                          className="w-[17px] h-[17px] text-[#321537]"
                          aria-hidden="true"
                        />
                        <span>{isEn && en ? en.body : vehicle.body}</span>
                      </li>
                      <li className="lua-car__spec">
                        <Tag
                          className="w-[17px] h-[17px] text-[#321537]"
                          aria-hidden="true"
                        />
                        <bdi dir="ltr">{vehicle.make}</bdi>
                      </li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    className="lua-car__action"
                    onClick={() => setSelectedVehicle(vehicle)}
                  >
                    <span>{isEn ? "Explore Vehicle" : "اكتشف السيارة"}</span>
                    <Arrow
                      className="w-[18px] h-[18px] transition-transform"
                      aria-hidden="true"
                    />
                  </button>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============ ABOUT ============ */}
      <AboutSection showMoreLink />

      {/* ============ SERVICES MOSAIC ============ */}
      <section
        className="lua-section lua-services"
        id="services"
        aria-labelledby="lua-services-title"
      >
        <div className="lua-container">
          <div className="flex flex-wrap items-end justify-between gap-4 lua-section__head">
            <Reveal>
              <p className="lua-eyebrow">{isEn ? "Our Services" : "خدماتنا"}</p>
              <h2 className="lua-section__title" id="lua-services-title">
                {isEn
                  ? "Services designed for your comfort."
                  : "خدمات صُممت لراحتك."}
              </h2>
            </Reveal>
            <Link href="/services" className="lua-link gap-1.5 text-[15px]">
              <span>{isEn ? "All LUA Services" : "جميع خدمات لوا"}</span>
              <Arrow className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lua-services__grid">
            {services.map((service, idx) => {
              const Icon =
                SERVICE_ICONS[service.id as keyof typeof SERVICE_ICONS] ?? Car;
              const en = servicesEn[service.id];
              const title = isEn && en ? en.title : service.title;
              const summary = isEn && en ? en.summary : service.summary;
              return (
                <motion.article
                  key={service.id}
                  className={cn("lua-service", `lua-service--${service.id}`)}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.08,
                    ease: [0.2, 0.7, 0.2, 1],
                  }}
                >
                  <Image
                    src={service.image}
                    alt={service.alt}
                    width={1536}
                    height={1024}
                    sizes="(max-width: 639px) 100vw, 50vw"
                    className="lua-service__img"
                  />
                  <div className="lua-service__content">
                    <span className="lua-service__icon">
                      <Icon className="w-[22px] h-[22px]" aria-hidden="true" />
                    </span>
                    <div className="lua-service__text">
                      <h3 className="lua-service__title">{title}</h3>
                      <p className="lua-service__desc">{summary}</p>
                    </div>
                    <button
                      type="button"
                      className="lua-service__action"
                      aria-label={isEn ? `${title} details` : `تفاصيل ${title}`}
                      onClick={() => setSelectedService(service)}
                    >
                      <Arrow className="w-[18px] h-[18px]" aria-hidden="true" />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============ MODALS ============ */}
      <VehicleModal
        vehicle={selectedVehicle}
        onClose={() => setSelectedVehicle(null)}
        onInquire={(v) =>
          openContact({
            type: "vehicle",
            vehicleName: v.name,
            city: searchSummary?.city,
            pickup: searchSummary?.pickup
              ? formatArabicDate(searchSummary.pickup, locale)
              : undefined,
            dropoff: searchSummary?.dropoff
              ? formatArabicDate(searchSummary.dropoff, locale)
              : undefined,
          })
        }
      />

      <ServiceModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onInquire={(s) =>
          openContact({
            type: "service",
            serviceTitle: isEn ? servicesEn[s.id]?.title ?? s.title : s.title,
          })
        }
      />

      <ContactModal
        open={contactOpen}
        context={contactContext}
        onClose={() => setContactOpen(false)}
      />
    </>
  );
}
