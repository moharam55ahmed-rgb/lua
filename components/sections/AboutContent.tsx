"use client";

import Link from "next/link";
import { motion } from "framer-motion";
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
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { CITIES } from "@/data/site";
import { useLanguage } from "@/components/LanguageProvider";

const HIGHLIGHTS = [
  {
    target: 6,
    suffix: " مدن",
    suffixEn: " Cities",
    label: "تغطية في أبرز مدن ومطارات المملكة",
    labelEn: "Coverage across major Saudi cities & airports",
  },
  {
    target: 24,
    suffix: "/7",
    suffixEn: "/7",
    label: "دعم متواصل لخدمة المطار والطوارئ",
    labelEn: "Round-the-clock airport & roadside support",
  },
  {
    target: 100,
    suffix: "%",
    suffixEn: "%",
    label: "أسطول حديث ومفحوص قبل كل تسليم",
    labelEn: "Modern fleet inspected before every handover",
  },
  {
    target: 3,
    suffix: " قطاعات",
    suffixEn: " Sectors",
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
        title="قصة لوا في عالم التنقّل الفاخر."
        titleEn="The LUA Story in Luxury Mobility."
        description="شركة سعودية متخصصة ترتقي بمعايير تأجير السيارات للأفراد والشركات والجهات الحكومية — بدقة المواعيد وحداثة الأسطول وشفافية التجربة."
        descriptionEn="A Saudi mobility brand elevating car rental standards for individuals, corporations, and government entities through punctuality, modern luxury vehicles, and transparency."
        breadcrumbs={[{ label: "من نحن", labelEn: "About Us" }]}
        backgroundImage="/images/site/corporate.webp"
      />

      {/* Animated Metrics Strip directly under Hero to create crisp visual separation */}
      <section className="py-10 bg-[#1d0c21] text-white border-t border-white/10">
        <div className="lua-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {HIGHLIGHTS.map((item, idx) => (
              <motion.div
                key={item.labelEn}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: [0.2, 0.7, 0.2, 1],
                }}
                whileHover={{ y: -4 }}
                className="p-5 rounded-[14px] bg-white/[0.04] border border-white/10 hover:border-[#f9cc10]/40 transition-colors"
              >
                <p className="text-3xl sm:text-4xl font-bold text-[#f9cc10] mb-1.5">
                  <AnimatedCounter
                    target={item.target}
                    suffix={isEn ? item.suffixEn : item.suffix}
                  />
                </p>
                <p className="text-sm text-white/80 leading-relaxed">
                  {isEn ? item.labelEn : item.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <AboutSection />

      <section className="lua-section">
        <div className="lua-container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55 }}
              whileHover={{ y: -4 }}
              className="p-8 rounded-[16px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.09)] hover:shadow-[0_18px_50px_-28px_rgba(50,21,55,0.3)] transition-shadow"
            >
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
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              whileHover={{ y: -4 }}
              className="p-8 rounded-[16px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.09)] hover:shadow-[0_18px_50px_-28px_rgba(50,21,55,0.3)] transition-shadow"
            >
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
            </motion.div>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: isEn ? "Full Inspection & Sanitization" : "فحص وتعقيم شامل",
                text: isEn
                  ? "Every vehicle undergoes a strict technical inspection and thorough sanitization prior to every handover."
                  : "تخضع كل مركبة لفحص فني دقيق وتعقيم كامل قبل كل عملية تسليم لضمان أعلى مستويات السلامة والراحة.",
              },
              {
                icon: Clock,
                title: isEn ? "Punctual Delivery" : "الالتزام بالمواعيد",
                text: isEn
                  ? "Whether for airport arrivals or doorstep deliveries, we arrive right on schedule."
                  : "سواء في خدمة المطار أو توصيل السيارة إلى موقعك، نلتزم بالوصول في الموعد المحدد دون تأخير.",
              },
              {
                icon: Building2,
                title: isEn
                  ? "Corporate & Government Expertise"
                  : "خبرة في قطاع الأعمال",
                text: isEn
                  ? "Tailored fleet solutions for delegations, summits, corporations, and government entities."
                  : "نوفر حلولًا مخصصة للوفود والمؤتمرات والشركات والجهات الحكومية مع إدارة مرنة للعقود والفواتير.",
              },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  whileHover={{ y: -5 }}
                  className="p-6 rounded-[14px] bg-white border border-[rgba(50,21,55,0.1)] hover:border-[#823690]/30 hover:shadow-[0_18px_45px_-28px_rgba(50,21,55,0.3)] transition-all"
                >
                  <Icon
                    className="w-7 h-7 text-[#823690] mb-3"
                    aria-hidden="true"
                  />
                  <h3 className="text-lg font-bold text-[#321537] mb-2">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#6c5c71] leading-relaxed">
                    {card.text}
                  </p>
                </motion.div>
              );
            })}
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
            {CITIES.map((city, i) => (
              <motion.div
                key={city.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (i % 3) * 0.08 }}
                whileHover={{ y: -4 }}
                className="p-5 rounded-[14px] bg-white border border-[rgba(50,21,55,0.09)] hover:border-[#823690]/30 hover:shadow-md transition-all"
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
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <BrandsSection />
      <CorporateSection />
    </>
  );
}
