"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import { NAV_ITEMS, SITE } from "@/data/site";
import { SERVICES } from "@/data/services";
import { SERVICES_EN } from "@/data/translations";
import { buildWhatsAppUrl } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import {
  InstagramIcon,
  LinkedInIcon,
  SnapchatIcon,
  TikTokIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/BrandIcons";
import {
  MoyasarLogo,
  TabbyLogo,
  TamaraLogo,
  TapLogo,
} from "@/components/PaymentLogos";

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
  const Arrow = isEn ? ArrowRight : ArrowLeft;
  const waUrl = buildWhatsAppUrl([
    isEn
      ? "Hello LUA Car Rental Team, I would like to book a vehicle."
      : "مرحبًا فريق لوا لتأجير السيارات، أرغب في حجز سيارة.",
  ]);

  return (
    <footer className="lua-footer">
      <div className="lua-footer__orb" aria-hidden="true" />
      <span className="lua-footer__mark" aria-hidden="true">
        LUA
      </span>
      <div className="lua-container">
        <div className="lua-footer__top">
          <div className="lua-footer__brand">
            <Link
              href="/"
              aria-label={
                isEn ? "LUA Car Rental — Home" : "لوا لتأجير السيارات — الرئيسية"
              }
            >
              <Image
                src={SITE.assets.logoHorizontal}
                alt={isEn ? "LUA Car Rental Logo" : "شعار لوا لتأجير السيارات"}
                width={150}
                height={50}
                className="h-[50px] w-auto mb-[18px]"
              />
            </Link>
            <p className="lua-footer__tagline mb-4">
              {isEn ? SITE.taglineEn : SITE.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <TabbyLogo className="h-6 w-auto rounded-[6px]" />
              <TamaraLogo className="h-6 w-auto rounded-[6px]" />
              <TapLogo className="h-6 w-auto rounded-[6px]" />
              <MoyasarLogo className="h-6 w-auto rounded-[6px]" />
            </div>
          </div>

          <nav className="lua-footer__col" aria-labelledby="lua-footer-services">
            <h2 className="lua-footer__heading" id="lua-footer-services">
              {isEn ? "Our Services" : "خدماتنا"}
            </h2>
            <ul className="lua-footer__links">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <Link href={`/services#${service.id}`}>
                    {isEn
                      ? SERVICES_EN[service.id]?.title ?? service.title
                      : service.title}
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

          {/* Enhanced Executive CTA Box in Footer */}
          <div className="lua-footer__cta-card">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#f9cc10]/15 text-[#f9cc10] border border-[#f9cc10]/30 mb-3">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? "Instant Reservation" : "حجز فوري ومباشر"}</span>
            </span>
            <p className="text-[22px] sm:text-[25px] font-bold text-white leading-[1.35] mb-2">
              {isEn
                ? "Your next journey starts with LUA."
                : "رحلتك القادمة تبدأ مع لوا."}
            </p>
            <p className="text-xs text-white/65 leading-relaxed mb-5">
              {isEn
                ? "Luxury vehicles delivered to your doorstep with Tabby & Tamara installments."
                : "سيارات فاخرة تصلك أينما كنت مع خيارات تقسيط تابي وتمارا."}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/booking"
                className="lua-btn lua-btn--primary lua-btn--sm flex-1"
              >
                <span>{isEn ? "Book Your Trip" : "احجز رحلتك الآن"}</span>
                <Arrow
                  className="w-4 h-4 lua-btn__arrow"
                  aria-hidden="true"
                />
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="lua-btn lua-btn--whatsapp lua-btn--sm"
                aria-label={isEn ? "WhatsApp" : "واتساب"}
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{isEn ? "WhatsApp" : "واتساب"}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="lua-footer__bottom">
          <p className="lua-footer__copy">
            {isEn ? (
              <>
                All rights reserved © 2026 {SITE.englishName} — Designed &amp;
                Developed by{" "}
                <a
                  href="https://qeematech.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#f9cc10] font-semibold hover:underline"
                >
                  Qeematech (qeematech.net)
                </a>
              </>
            ) : (
              <>
                جميع الحقوق محفوظة © 2026 {SITE.name} — تصميم وتطوير{" "}
                <a
                  href="https://qeematech.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#f9cc10] font-semibold hover:underline"
                >
                  قيمة تك (qeematech.net)
                </a>
              </>
            )}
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
            aria-label={
              isEn ? "Follow LUA on social media" : "تابع لوا على منصات التواصل"
            }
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
