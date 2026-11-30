"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  Clock,
  Compass,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { AboutSection } from "@/components/sections/AboutSection";
import { BrandsSection } from "@/components/sections/BrandsSection";
import { CorporateSection } from "@/components/sections/CorporateSection";
import { CITIES } from "@/data/site";
import { useLanguage } from "@/components/LanguageProvider";

const HIGHLIGHTS = [
  {
    value: "6 مدن",
    valueEn: "6 Cities",
    label: "تغطية في أبرز مدن ومطارات المملكة",
    labelEn: "Coverage across major Saudi cities & airports",
  },
  {
    value: "24/7",
    valueEn: "24/7",
    label: "دعم متواصل لخدمة المطار والطوارئ",
    labelEn: "Round-the-clock airport & roadside support",
  },
  {
    value: "100%",
    valueEn: "100%",
    label: "أسطول حديث ومفحوص قبل كل تسليم",
    labelEn: "Modern fleet inspected before every handover",
  },
  {
    value: "3 قطاعات",
    valueEn: "3 Sectors",
    label: "الأفراد، الشركات، والجهات الحكومية",
    labelEn: "Individuals, Corporate, and Government",
  },
];

export function AboutContent() {
  const { isEn } = useLanguage();
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  return (
    <>
      <PageHero
        eyebrow="من نحن"
        eyebrowEn="About Us"
        title="فخامة في الاختيار. راحة في كل التفاصيل."
        titleEn="Luxury in every choice. Comfort in every detail."
        description="نقدم في لوا لتأجير السيارات تجربة تنقّل متكاملة تجمع بين حداثة الأسطول ودقة المواعيد ووضوح الإجراءات في المملكة العربية السعودية."
        descriptionEn="LUA Car Rental delivers an elevated mobility experience combining a modern luxury fleet, punctuality, and transparent service across Saudi Arabia."
        breadcrumbs={[{ label: "من نحن", labelEn: "About Us" }]}
        backgroundImage="/images/site/about.webp"
      />

      <AboutSection />

      <section className="py-12 bg-[#321537] text-white">
        <div className="lua-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.valueEn}
                className="p-5 rounded-[14px] bg-white/5 border border-white/10"
              >
                <p className="text-3xl font-bold text-[#f9cc10] mb-1">
                  {isEn ? item.valueEn : item.value}
                </p>
                <p className="text-sm text-white/80 leading-relaxed">
                  {isEn ? item.labelEn : item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lua-section">
        <div className="lua-container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-8 rounded-[16px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.09)]">
              <div className="w-12 h-12 rounded-[12px] bg-[#321537] text-[#f9cc10] grid place-items-center mb-5">
                <Compass className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-bold text-[#321537] mb-3">
                {isEn ? "Our Vision" : "رؤيتنا"}
              </h2>
              <p className="text-[#6c5c71] leading-[1.9]">
                {isEn
                  ? "To be the premier choice for luxury and family car rentals and executive mobility in Saudi Arabia, uniting service excellence with effortless digital and on-ground experiences."
                  : "أن نكون الخيار الأول لتأجير السيارات الفاخرة والعائلية وحلول التنقل الاحترافية في المملكة العربية السعودية، عبر الجمع بين جودة الخدمة وسلاسة التجربة الرقمية والميدانية."}
              </p>
            </div>

            <div className="p-8 rounded-[16px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.09)]">
              <div className="w-12 h-12 rounded-[12px] bg-[#823690] text-white grid place-items-center mb-5">
                <Award className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-bold text-[#321537] mb-3">
                {isEn ? "Our Mission" : "رسالتنا"}
              </h2>
              <p className="text-[#6c5c71] leading-[1.9]">
                {isEn
                  ? "Empowering individuals, corporations, and government entities with comfortable, dependable journeys through an ever-refreshed fleet of leading global automotive brands."
                  : "تمكين عملائنا من الأفراد والشركات والجهات الحكومية من الاستمتاع برحلات مريحة وآمنة، من خلال أسطول متجدد من أبرز العلامات التجارية العالمية، وفريق متخصص يعتني بأدق التفاصيل."}
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-6 rounded-[14px] bg-white border border-[rgba(50,21,55,0.1)]">
              <ShieldCheck
                className="w-7 h-7 text-[#823690] mb-3"
                aria-hidden="true"
              />
              <h3 className="text-lg font-bold text-[#321537] mb-2">
                {isEn ? "Full Inspection & Sanitization" : "فحص وتعقيم شامل"}
              </h3>
              <p className="text-sm text-[#6c5c71] leading-relaxed">
                {isEn
                  ? "Every vehicle undergoes a strict technical inspection and thorough sanitization prior to every handover."
                  : "تخضع كل مركبة لفحص فني دقيق وتعقيم كامل قبل كل عملية تسليم لضمان أعلى مستويات السلامة والراحة."}
              </p>
            </div>
            <div className="p-6 rounded-[14px] bg-white border border-[rgba(50,21,55,0.1)]">
              <Clock className="w-7 h-7 text-[#823690] mb-3" aria-hidden="true" />
              <h3 className="text-lg font-bold text-[#321537] mb-2">
                {isEn ? "Punctual Delivery" : "الالتزام بالمواعيد"}
              </h3>
              <p className="text-sm text-[#6c5c71] leading-relaxed">
                {isEn
                  ? "Whether for airport arrivals or doorstep deliveries, we arrive right on schedule."
                  : "سواء في خدمة المطار أو توصيل السيارة إلى موقعك، نلتزم بالوصول في الموعد المحدد دون تأخير."}
              </p>
            </div>
            <div className="p-6 rounded-[14px] bg-white border border-[rgba(50,21,55,0.1)]">
              <Building2
                className="w-7 h-7 text-[#823690] mb-3"
                aria-hidden="true"
              />
              <h3 className="text-lg font-bold text-[#321537] mb-2">
                {isEn ? "Corporate & Government Expertise" : "خبرة في قطاع الأعمال"}
              </h3>
              <p className="text-sm text-[#6c5c71] leading-relaxed">
                {isEn
                  ? "Tailored fleet solutions for delegations, summits, corporations, and government entities."
                  : "نوفر حلولًا مخصصة للوفود والمؤتمرات والشركات والجهات الحكومية مع إدارة مرنة للعقود والفواتير."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="lua-section bg-[#f6f3f7]/70 border-y border-[rgba(50,21,55,0.08)]">
        <div className="lua-container">
          <div className="flex flex-wrap items-end justify-between gap-4 lua-section__head">
            <div>
              <p className="lua-eyebrow">
                {isEn ? "Service Cities" : "مدن الخدمة"}
              </p>
              <h2 className="lua-section__title">
                {isEn
                  ? "Present across Saudi Arabia's key cities."
                  : "نتواجد في أبرز مدن المملكة."}
              </h2>
            </div>
            <Link href="/booking" className="lua-btn lua-btn--primary">
              <span>{isEn ? "Book in Your City" : "احجز في مدينتك"}</span>
              <Arrow
                className="w-[18px] h-[18px] lua-btn__arrow"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CITIES.map((city) => (
              <div
                key={city.id}
                className="p-5 rounded-[14px] bg-white border border-[rgba(50,21,55,0.09)]"
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <MapPin
                    className="w-5 h-5 text-[#823690]"
                    aria-hidden="true"
                  />
                  <h3 className="text-lg font-bold text-[#321537]">
                    {isEn ? city.nameEn : city.name}
                  </h3>
                  <span className="text-xs text-[#6c5c71] ms-auto">
                    {isEn ? city.regionEn : city.region}
                  </span>
                </div>
                <ul className="space-y-1 text-sm text-[#6c5c71]">
                  {(isEn ? city.locationsEn : city.locations).map((loc) => (
                    <li key={loc}>• {loc}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <BrandsSection />
      <CorporateSection />
    </>
  );
}
