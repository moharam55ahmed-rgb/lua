"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  KeyRound,
  MapPin,
  Plane,
  UserCheck,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { CorporateSection } from "@/components/sections/CorporateSection";
import { buildWhatsAppUrl } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { Reveal } from "@/components/MotionProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";

const SERVICE_ICONS = {
  airport: Plane,
  chauffeur: UserCheck,
  flexible: CalendarClock,
  delivery: KeyRound,
} as const;

export function ServicesContent() {
  const { isEn } = useLanguage();
  const { services, servicesEn, cities, site } = useSiteData();
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  return (
    <>
      <PageHero
        eyebrow="خدماتنا"
        eyebrowEn="Our Services"
        title="خدمات صُممت لراحتك."
        titleEn="Services designed for your comfort."
        description="من الاستقبال الفوري في المطار إلى السائق المحترف وتوصيل السيارة لباب موقعك — كل تفصيلة في لوا مصممة لتجعل تنقلاتك أسهل وأرقى."
        descriptionEn="From VIP airport reception to professional chauffeurs and doorstep delivery—every detail at LUA is crafted for effortless mobility."
        breadcrumbs={[{ label: "خدماتنا", labelEn: "Services" }]}
        backgroundImage="/images/site/service-airport.webp"
      />

      <section className="lua-section">
        <div className="lua-container space-y-16">
          {services.map((service, index) => {
            const Icon =
              SERVICE_ICONS[service.id as keyof typeof SERVICE_ICONS] ?? Plane;
            const isEven = index % 2 === 1;
            const en = servicesEn[service.id];
            const title = isEn && en ? en.title : service.title;
            const details = isEn && en ? en.details : service.details;
            const includes = isEn && en ? en.includes : service.includes;
            const steps = isEn && en ? en.steps : service.steps;

            const waUrl = buildWhatsAppUrl(
              isEn
                ? [
                    "Hello LUA Car Rental Team,",
                    `I would like to inquire about: ${title}`,
                  ]
                : [
                    "مرحبًا فريق لوا لتأجير السيارات،",
                    `أرغب في الاستفسار عن خدمة: ${service.title}`,
                  ],
              site.contact.whatsapp
            );

            return (
              <motion.article
                key={service.id}
                id={service.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
                className="scroll-mt-28 rounded-[18px] bg-white border border-[rgba(50,21,55,0.1)] overflow-hidden shadow-[0_18px_50px_-34px_rgba(50,21,55,0.3)] hover:shadow-[0_26px_65px_-30px_rgba(50,21,55,0.38)] transition-shadow"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  <div
                    className={`relative min-h-[280px] lg:min-h-[420px] bg-[#321537] ${
                      isEven ? "lg:order-2" : ""
                    }`}
                  >
                    <Image
                      src={service.image}
                      alt={service.alt}
                      fill
                      sizes="(max-width: 1023px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>

                  <div className="p-7 sm:p-10 flex flex-col justify-center">
                    <div className="inline-flex items-center gap-2.5 mb-3">
                      <span className="w-11 h-11 rounded-full bg-[#f6eef8] text-[#823690] grid place-items-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-semibold text-[#823690]">
                        {isEn
                          ? `Service ${index + 1} of ${services.length}`
                          : `خدمة ${index + 1} من ${services.length}`}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold text-[#321537] mb-3">
                      {title}
                    </h2>

                    <div className="space-y-2.5 text-[#6c5c71] leading-[1.85] mb-6">
                      {details.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>

                    <ul className="space-y-2 mb-7">
                      {includes.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-[#231327]"
                        >
                          <CheckCircle2
                            className="w-[18px] h-[18px] text-[#823690] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="grid sm:grid-cols-3 gap-3 p-4 rounded-[12px] bg-[#f6f3f7] mb-7">
                      {steps.map((step, sIdx) => (
                        <div key={step.title}>
                          <p className="text-xs font-bold text-[#823690] mb-0.5">
                            0{sIdx + 1} • {step.title}
                          </p>
                          <p className="text-xs text-[#6c5c71] leading-relaxed">
                            {step.text}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <Link
                        href={
                          service.id === "chauffeur"
                            ? "/booking?chauffeur=1"
                            : "/booking"
                        }
                        className="lua-btn lua-btn--primary"
                      >
                        <span>
                          {isEn ? "Book This Service" : "احجز هذه الخدمة"}
                        </span>
                        <Arrow
                          className="w-[18px] h-[18px] lua-btn__arrow"
                          aria-hidden="true"
                        />
                      </Link>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="lua-btn lua-btn--whatsapp"
                      >
                        <WhatsAppIcon className="w-[18px] h-[18px]" />
                        <span>{isEn ? "Inquire Now" : "استفسر الآن"}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Service Cities Section inside Services */}
      <section
        className="lua-cities"
        id="cities"
        aria-labelledby="lua-services-cities-title"
      >
        <div className="lua-cities__map" aria-hidden="true">
          <Image
            src={site.assets.mapDark}
            alt=""
            width={2172}
            height={724}
            sizes="(max-width: 1023px) 100vw, 56vw"
          />
        </div>
        <div className="lua-container lua-cities__inner">
          <Reveal className="lua-cities__content">
            <p className="lua-eyebrow lua-eyebrow--light">
              {isEn ? "Service Cities" : "مدن الخدمة"}
            </p>
            <h2
              className="lua-section__title lua-section__title--light"
              id="lua-services-cities-title"
            >
              {isEn
                ? "Closer to you, wherever you go."
                : "أقرب إليك، أينما كانت وجهتك."}
            </h2>
            <p className="lua-cities__text">
              {isEn
                ? "We provide LUA Car Rental services across major Saudi cities and airports so we are always within reach."
                : "نقدّم خدمات لوا لتأجير السيارات في عدد من أبرز مدن ومطارات المملكة، لنكون دائمًا بالقرب منك."}
            </p>
            <p className="lua-cities__hint">
              {isEn
                ? "Select a city to start booking right away."
                : "اختر مدينتك للانتقال مباشرة إلى صفحة الحجز."}
            </p>
            <ul className="lua-cities__chips">
              {cities.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/booking?city=${encodeURIComponent(c.name)}`}
                    className="lua-chip"
                  >
                    <MapPin
                      className="w-[18px] h-[18px] shrink-0 text-[#f9cc10]"
                      aria-hidden="true"
                    />
                    <span>{isEn ? c.nameEn : c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Corporate & Government Entities Section inside Services */}
      <CorporateSection />
    </>
  );
}
