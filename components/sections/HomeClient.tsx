"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  CalendarClock,
  Car,
  ChevronDown,
  KeyRound,
  MapPin,
  Plane,
  Search,
  Tag,
  UserCheck,
} from "lucide-react";
import { CITIES, FLEET_CATEGORIES, SITE } from "@/data/site";
import { VEHICLES } from "@/data/vehicles";
import { SERVICES } from "@/data/services";
import type { FleetCategoryId, Service, Vehicle } from "@/types";
import { CATEGORY_LABELS, cn, formatArabicDate, todayISO } from "@/lib/utils";
import { BrandsSection } from "@/components/sections/BrandsSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { CorporateSection } from "@/components/sections/CorporateSection";
import { VehicleModal } from "@/components/VehicleModal";
import { ServiceModal } from "@/components/ServiceModal";
import { ContactModal, type ContactContext } from "@/components/ContactModal";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { Reveal } from "@/components/MotionProvider";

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
  const [city, setCity] = useState("");
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [errors, setErrors] = useState<{
    city?: string;
    pickup?: string;
    dropoff?: string;
  }>({});
  const [highlighted, setHighlighted] = useState(false);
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

  const heroRef = useRef<HTMLElement>(null);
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
      ? VEHICLES
      : VEHICLES.filter((v) => v.category === activeCategory);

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

    if (!city) nextErrors.city = "يرجى اختيار مدينة الاستلام.";
    if (!pickup) nextErrors.pickup = "يرجى اختيار تاريخ الاستلام.";
    else if (pickup < today)
      nextErrors.pickup = "لا يمكن أن يكون تاريخ الاستلام في الماضي.";
    if (!dropoff) nextErrors.dropoff = "يرجى اختيار تاريخ التسليم.";
    else if (pickup && dropoff < pickup)
      nextErrors.dropoff = "لا يمكن أن يسبق تاريخ التسليم تاريخ الاستلام.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSearchSummary({ city, pickup, dropoff });
    fleetRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSelectCityChip = (cityName: string) => {
    setCity(cityName);
    setErrors((prev) => ({ ...prev, city: undefined }));
    setHighlighted(true);
    bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => setHighlighted(false), 1800);
  };

  const bookingQuery = searchSummary
    ? `/booking?city=${encodeURIComponent(
        searchSummary.city
      )}&pickup=${encodeURIComponent(
        searchSummary.pickup
      )}&dropoff=${encodeURIComponent(searchSummary.dropoff)}`
    : "/booking";

  return (
    <>
      {/* ============ HERO ============ */}
      <section
        className="lua-hero"
        id="home"
        ref={heroRef}
        aria-labelledby="lua-hero-title"
      >
        <motion.div
          className="lua-hero__media will-change-transform"
          style={{ y: heroBgY, scale: heroBgScale }}
        >
          <Image
            src={SITE.assets.hero}
            alt="سيارتا مرسيدس فاخرتان سوداوان أمام أفق الرياض عند الغروب"
            width={1942}
            height={809}
            priority
            sizes="100vw"
            className="lua-hero__img"
          />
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
              لوا لتأجير السيارات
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
              <span className="lua-line">رحلتك تستحق</span>
              <span className="lua-line">الأفضل.</span>
            </motion.h1>
            <motion.p
              className="lua-hero__text"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.1,
                ease: [0.2, 0.7, 0.2, 1],
              }}
            >
              تجربة تأجير تجمع الفخامة والراحة،
              <br />
              أينما كانت وجهتك.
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
                <span>اكتشف أسطولنا</span>
                <ArrowLeft
                  className="w-[18px] h-[18px] lua-btn__arrow"
                  aria-hidden="true"
                />
              </a>
              <button
                className="lua-btn lua-btn--ghost-light"
                type="button"
                onClick={() => openContact({ type: "general" })}
              >
                تواصل معنا
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============ BOOKING SEARCH ============ */}
      <section
        className="lua-booking"
        id="booking"
        ref={bookingRef}
        aria-labelledby="lua-booking-title"
      >
        <div className="lua-container">
          <form
            className={cn(
              "lua-booking__panel",
              highlighted && "is-highlighted"
            )}
            onSubmit={handleBookingSubmit}
            noValidate
          >
            <h2 className="sr-only" id="lua-booking-title">
              ابحث عن سيارتك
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
                مدينة الاستلام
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
                    اختر المدينة
                  </option>
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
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
                تاريخ الاستلام
              </label>
              <div className="lua-field__control">
                <input
                  type="date"
                  id="home-pickup"
                  name="pickup"
                  min={minDate}
                  value={pickup}
                  onChange={(e) => {
                    setPickup(e.target.value);
                    setErrors((prev) => ({ ...prev, pickup: undefined }));
                  }}
                  aria-describedby="home-pickup-error"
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
                تاريخ التسليم
              </label>
              <div className="lua-field__control">
                <input
                  type="date"
                  id="home-dropoff"
                  name="dropoff"
                  min={pickup || minDate}
                  value={dropoff}
                  onChange={(e) => {
                    setDropoff(e.target.value);
                    setErrors((prev) => ({ ...prev, dropoff: undefined }));
                  }}
                  aria-describedby="home-dropoff-error"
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
              <span>ابحث عن سيارتك</span>
            </button>
          </form>
        </div>
      </section>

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
              <p className="lua-eyebrow">أسطولنا</p>
              <h2 className="lua-section__title" id="lua-fleet-title">
                سيارة تناسب كل رحلة.
              </h2>
            </Reveal>
            <Link
              href="/fleet"
              className="lua-link gap-1.5 text-[15px]"
            >
              <span>استعراض الأسطول الكامل</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {searchSummary && (
            <div
              className="lua-fleet__summary"
              role="region"
              aria-label="ملخص البحث"
            >
              <Calendar
                className="w-[26px] h-[26px] text-[#823690] shrink-0"
                aria-hidden="true"
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[#321537]">
                  بحثك: الاستلام في {searchSummary.city}، من{" "}
                  {formatArabicDate(searchSummary.pickup)} إلى{" "}
                  {formatArabicDate(searchSummary.dropoff)}.
                </p>
                <p className="text-[13.5px] text-[#6c5c71]">
                  السيارات المعروضة للاطلاع فقط؛ يمكنك متابعة الحجز المباشر أو
                  التواصل لتأكيد التوفر.
                </p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <Link href={bookingQuery} className="lua-btn lua-btn--primary lua-btn--sm">
                  <span>إكمال الحجز</span>
                </Link>
                <button
                  type="button"
                  className="lua-btn lua-btn--sm lua-btn--purple"
                  onClick={() =>
                    openContact({
                      type: "search",
                      city: searchSummary.city,
                      pickup: formatArabicDate(searchSummary.pickup),
                      dropoff: formatArabicDate(searchSummary.dropoff),
                    })
                  }
                >
                  <WhatsAppIcon className="w-[17px] h-[17px]" />
                  <span>استفسر عن التوفر</span>
                </button>
              </div>
            </div>
          )}

          <div
            className="lua-tabs"
            role="tablist"
            aria-label="فئات الأسطول"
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
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="lua-fleet__grid" role="tabpanel">
            {filteredVehicles.map((vehicle, idx) => (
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
                  <Image
                    src={vehicle.image}
                    alt={vehicle.alt}
                    width={768}
                    height={512}
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  />
                </div>
                <div className="lua-car__body">
                  <h3 className="lua-car__name">
                    <bdi dir="ltr">{vehicle.name}</bdi>
                  </h3>
                  <p className="lua-car__category">
                    {CATEGORY_LABELS[vehicle.category]}
                  </p>
                  <ul className="lua-car__specs">
                    <li className="lua-car__spec">
                      <Car
                        className="w-[17px] h-[17px] text-[#321537]"
                        aria-hidden="true"
                      />
                      <span>{vehicle.body}</span>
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
                  <span>اكتشف السيارة</span>
                  <ArrowLeft
                    className="w-[18px] h-[18px] transition-transform"
                    aria-hidden="true"
                  />
                </button>
              </motion.article>
            ))}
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
              <p className="lua-eyebrow">خدماتنا</p>
              <h2 className="lua-section__title" id="lua-services-title">
                خدمات صُممت لراحتك.
              </h2>
            </Reveal>
            <Link href="/services" className="lua-link gap-1.5 text-[15px]">
              <span>جميع خدمات لوا</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lua-services__grid">
            {SERVICES.map((service, idx) => {
              const Icon = SERVICE_ICONS[service.id];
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
                      <h3 className="lua-service__title">{service.title}</h3>
                      <p className="lua-service__desc">{service.summary}</p>
                    </div>
                    <button
                      type="button"
                      className="lua-service__action"
                      aria-label={`تفاصيل ${service.title}`}
                      onClick={() => setSelectedService(service)}
                    >
                      <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============ SERVICE CITIES ============ */}
      <section
        className="lua-cities"
        id="cities"
        aria-labelledby="lua-cities-title"
      >
        <div className="lua-cities__map" aria-hidden="true">
          <Image
            src={SITE.assets.mapDark}
            alt=""
            width={2172}
            height={724}
            sizes="(max-width: 1023px) 100vw, 56vw"
          />
        </div>
        <div className="lua-container lua-cities__inner">
          <Reveal className="lua-cities__content">
            <p className="lua-eyebrow lua-eyebrow--light">مدن الخدمة</p>
            <h2
              className="lua-section__title lua-section__title--light"
              id="lua-cities-title"
            >
              أقرب إليك، أينما كانت وجهتك.
            </h2>
            <p className="lua-cities__text">
              نقدّم خدمات لوا لتأجير السيارات في عدد من أبرز مدن المملكة، لنكون
              دائمًا بالقرب منك.
            </p>
            <p className="lua-cities__hint" id="lua-cities-hint">
              اختر مدينة لتعبئتها في نموذج البحث.
            </p>
            <ul className="lua-cities__chips">
              {CITIES.map((c) => {
                const pressed = city === c.name;
                return (
                  <li key={c.id}>
                    <motion.button
                      type="button"
                      className="lua-chip"
                      aria-pressed={pressed}
                      aria-describedby="lua-cities-hint"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleSelectCityChip(c.name)}
                    >
                      <MapPin
                        className={cn(
                          "w-[18px] h-[18px] shrink-0",
                          pressed ? "text-[#321537]" : "text-[#f9cc10]"
                        )}
                        aria-hidden="true"
                      />
                      <span>{c.name}</span>
                    </motion.button>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ============ CORPORATE / GOVERNMENT ============ */}
      <CorporateSection
        onContactCorporate={() => openContact({ type: "corporate" })}
      />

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
              ? formatArabicDate(searchSummary.pickup)
              : undefined,
            dropoff: searchSummary?.dropoff
              ? formatArabicDate(searchSummary.dropoff)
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
            serviceTitle: s.title,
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
