"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";
import { Reveal } from "@/components/MotionProvider";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";

export function CorporateSection() {
  const { isEn } = useLanguage();
  const { site } = useSiteData();
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  const waUrl = buildWhatsAppUrl(
    isEn
      ? [
          "Hello LUA Car Rental Team,",
          "I would like to inquire about Corporate & Government fleet rental solutions.",
        ]
      : [
          "مرحبًا فريق لوا لتأجير السيارات،",
          "أرغب في التواصل معكم بخصوص حلول تأجير السيارات للشركات والجهات الحكومية.",
        ],
    site.contact.whatsapp
  );

  return (
    <section
      className="lua-corporate"
      id="corporate"
      aria-labelledby="lua-corporate-title"
    >
      <div className="lua-corporate__media">
        <Image
          src={site.assets.corporate}
          alt={
            isEn
              ? "Fleet of black luxury SUVs parked in front of an illuminated building at night"
              : "أسطول من سيارات الدفع الرباعي الفاخرة السوداء أمام مبنى مضاء ليلًا"
          }
          width={2171}
          height={724}
          sizes="100vw"
        />
      </div>
      <div className="lua-corporate__overlay" aria-hidden="true" />

      <div className="lua-container lua-corporate__inner">
        <Reveal className="lua-corporate__content">
          <p className="lua-pill">
            {isEn
              ? "Corporate & Government"
              : "للشركات والجهات الحكومية"}
          </p>
          <h2 className="lua-corporate__title" id="lua-corporate-title">
            {isEn
              ? "For your business, a higher standard of mobility."
              : "لأعمالك، مستوى آخر من التنقل."}
          </h2>
          <p className="lua-corporate__text">
            {isEn ? (
              <>
                Flexible rental solutions tailored for corporate
                <br className="lua-br-desktop" /> and government entities with
                reliability and efficiency.
              </>
            ) : (
              <>
                حلول تأجير مرنة مصممة لتلبية احتياجات الشركات
                <br className="lua-br-desktop" /> والجهات الحكومية بكفاءة
                وموثوقية.
              </>
            )}
          </p>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lua-btn lua-btn--primary"
          >
            <WhatsAppIcon className="w-[18px] h-[18px]" />
            <span>{isEn ? "Contact Our Team" : "تواصل مع فريقنا"}</span>
            <Arrow
              className="w-[18px] h-[18px] lua-btn__arrow"
              aria-hidden="true"
            />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
