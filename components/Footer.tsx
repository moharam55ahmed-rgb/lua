"use client";

import Link from "next/link";
import Image from "next/image";
import { NAV_ITEMS, SITE } from "@/data/site";
import { SERVICES } from "@/data/services";
import { SERVICES_EN } from "@/data/translations";
import { useLanguage } from "@/components/LanguageProvider";
import {
  InstagramIcon,
  LinkedInIcon,
  SnapchatIcon,
  TikTokIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/BrandIcons";

const SOCIAL_ICONS = {
  instagram: InstagramIcon,
  tiktok: TikTokIcon,
  x: XIcon,
  whatsapp: WhatsAppIcon,
  snapchat: SnapchatIcon,
  linkedin: LinkedInIcon,
} as const;

export function Footer() {
  const { isEn } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="lua-footer">
      <span className="lua-footer__mark" aria-hidden="true">
        LUA
      </span>
      <div className="lua-container">
        <div className="lua-footer__top">
          <div className="lua-footer__brand">
            <Link
              href="/"
              aria-label={isEn ? "LUA Car Rental — Home" : "لوا لتأجير السيارات — الرئيسية"}
            >
              <Image
                src={SITE.assets.logoHorizontal}
                alt={isEn ? "LUA Car Rental Logo" : "شعار لوا لتأجير السيارات"}
                width={150}
                height={50}
                className="h-[50px] w-auto mb-[18px]"
              />
            </Link>
            <p className="lua-footer__tagline">
              {isEn ? SITE.taglineEn : SITE.tagline}
            </p>
            <p className="mt-3 text-xs text-white/55">
              {isEn
                ? "Tabby • Tamara • Tap • Moyasar"
                : "تابي • تمارا • تاب • ميسر"}
            </p>
          </div>

          <nav className="lua-footer__col" aria-labelledby="lua-footer-services">
            <h2 className="lua-footer__heading" id="lua-footer-services">
              {isEn ? "Our Services" : "خدماتنا"}
            </h2>
            <ul className="lua-footer__links">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <Link href={`/services#${service.id}`}>
                    {isEn ? SERVICES_EN[service.id]?.title ?? service.title : service.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/booking">
                  {isEn ? "Book Your Car Now" : "احجز سيارتك الآن"}
                </Link>
              </li>
            </ul>
          </nav>

          <nav className="lua-footer__col" aria-labelledby="lua-footer-quick">
            <h2 className="lua-footer__heading" id="lua-footer-quick">
              {isEn ? "Quick Links" : "روابط سريعة"}
            </h2>
            <ul className="lua-footer__links">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>
                    {isEn ? item.labelEn : item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <p className="lua-footer__closing">
            {isEn ? (
              <>
                <span className="lua-line">Your next journey</span>
                <span className="lua-line">starts with LUA.</span>
              </>
            ) : (
              <>
                <span className="lua-line">رحلتك القادمة</span>
                <span className="lua-line">تبدأ مع لوا.</span>
              </>
            )}
          </p>
        </div>

        <div className="lua-footer__bottom">
          <p className="lua-footer__copy">
            {isEn
              ? `All rights reserved © ${year} ${SITE.englishName}`
              : `جميع الحقوق محفوظة © ${year} ${SITE.name}`}
          </p>

          <ul
            className="lua-footer__legal"
            aria-label={isEn ? "Legal links" : "روابط قانونية"}
          >
            <li>
              <Link href="/privacy">
                {isEn ? "Privacy Policy" : "سياسة الخصوصية"}
              </Link>
            </li>
            <li>
              <Link href="/terms">
                {isEn ? "Terms & Conditions" : "الشروط والأحكام"}
              </Link>
            </li>
            <li>
              <Link href="/faq">{isEn ? "FAQ" : "الأسئلة الشائعة"}</Link>
            </li>
          </ul>

          <ul
            className="lua-footer__social"
            aria-label={isEn ? "Follow LUA on social media" : "تابع لوا على منصات التواصل"}
          >
            {SITE.social.map((item) => {
              const Icon = SOCIAL_ICONS[item.id];
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      isEn
                        ? `LUA on ${item.nameEn} (opens in new tab)`
                        : `لوا على ${item.name} (يفتح في نافذة جديدة)`
                    }
                  >
                    <Icon className="w-[19px] h-[19px]" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </footer>
  );
}
