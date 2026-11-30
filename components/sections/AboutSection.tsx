"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Gem, Lightbulb, ShieldCheck } from "lucide-react";
import { CORE_VALUES, SITE } from "@/data/site";
import { Reveal } from "@/components/MotionProvider";
import { useLanguage } from "@/components/LanguageProvider";

const VALUE_ICONS = {
  quality: Gem,
  transparency: ShieldCheck,
  innovation: Lightbulb,
} as const;

export function AboutSection({ showMoreLink = false }: { showMoreLink?: boolean }) {
  const { isEn } = useLanguage();
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  return (
    <section className="lua-about" id="about" aria-labelledby="lua-about-title">
      <div className="lua-about__media">
        <Image
          src={SITE.assets.about}
          alt={
            isEn
              ? "Chauffeur handing car keys to a passenger in the back seat of a luxury sedan"
              : "سائق بقفاز أبيض يسلّم مفتاح السيارة لعميل يجلس في المقعد الخلفي لسيارة فاخرة"
          }
          width={1536}
          height={1024}
          sizes="(max-width: 1023px) 100vw, 50vw"
        />
      </div>

      <motion.div
        className="lua-about__emblem"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.75 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.2, 0.7, 0.2, 1] }}
        whileHover={{ scale: 1.07 }}
      >
        <Image
          src={SITE.assets.logoSymbol}
          alt=""
          width={120}
          height={125}
          className="w-[58%] h-auto object-contain"
        />
      </motion.div>

      <div className="lua-container lua-about__inner">
        <Reveal className="lua-about__content">
          <p className="lua-eyebrow">{isEn ? "About Us" : "من نحن"}</p>
          <h2 className="lua-section__title" id="lua-about-title">
            {isEn ? (
              <>
                <span className="lua-line">Luxury in every choice.</span>
                <span className="lua-line">Comfort in every detail.</span>
              </>
            ) : (
              <>
                <span className="lua-line">فخامة في الاختيار.</span>
                <span className="lua-line">راحة في كل التفاصيل.</span>
              </>
            )}
          </h2>
          <p className="lua-about__text">
            {isEn
              ? "LUA Car Rental specializes in luxury and family car rental solutions for individuals, corporations, and government entities across the Kingdom of Saudi Arabia—delivering a diverse modern fleet with unmatched professionalism and ease."
              : "لوا لتأجير السيارات شركة متخصصة في تقديم حلول تأجير السيارات للأفراد والشركات والجهات الحكومية في المملكة العربية السعودية، بأسطول متنوع من السيارات الفاخرة والعائلية مع التركيز على الجودة والاحترافية وسهولة تجربة العميل."}
          </p>

          <ul className="lua-values">
            {CORE_VALUES.map((val, idx) => {
              const Icon = VALUE_ICONS[val.id];
              return (
                <motion.li
                  key={val.id}
                  className="lua-value"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.1,
                    ease: [0.2, 0.7, 0.2, 1],
                  }}
                >
                  <div className="lua-value__icon-wrap">
                    <Icon
                      className="w-[30px] h-[30px] mx-auto max-sm:mx-0 mb-2.5 text-[#823690]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="lua-value__title">
                    {isEn ? val.titleEn : val.title}
                  </h3>
                  <p className="lua-value__text">
                    {isEn ? val.textEn : val.text}
                  </p>
                </motion.li>
              );
            })}
          </ul>

          {showMoreLink && (
            <div className="mt-7">
              <Link href="/about" className="lua-link gap-2">
                <span>{isEn ? "Learn more about LUA" : "اعرف المزيد عن لوا"}</span>
                <Arrow className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
