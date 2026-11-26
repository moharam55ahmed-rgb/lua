import Link from "next/link";
import Image from "next/image";
import { SITE } from "@/data/site";
import { SERVICES } from "@/data/services";
import {
  InstagramIcon,
  LinkedInIcon,
  TikTokIcon,
  XIcon,
} from "@/components/BrandIcons";

const SOCIAL_ICONS = {
  instagram: InstagramIcon,
  x: XIcon,
  linkedin: LinkedInIcon,
  tiktok: TikTokIcon,
} as const;

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="lua-footer">
      <span className="lua-footer__mark" aria-hidden="true">
        LUA
      </span>
      <div className="lua-container">
        <div className="lua-footer__top">
          <div className="lua-footer__brand">
            <Link href="/" aria-label="لوا لتأجير السيارات — الرئيسية">
              <Image
                src={SITE.assets.logoHorizontal}
                alt="شعار لوا لتأجير السيارات"
                width={150}
                height={50}
                className="h-[50px] w-auto mb-[18px]"
              />
            </Link>
            <p className="lua-footer__tagline">{SITE.tagline}</p>
          </div>

          <nav className="lua-footer__col" aria-labelledby="lua-footer-services">
            <h2 className="lua-footer__heading" id="lua-footer-services">
              خدماتنا
            </h2>
            <ul className="lua-footer__links">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <Link href={`/services#${service.id}`}>{service.title}</Link>
                </li>
              ))}
              <li>
                <Link href="/booking">احجز سيارتك الآن</Link>
              </li>
            </ul>
          </nav>

          <nav className="lua-footer__col" aria-labelledby="lua-footer-quick">
            <h2 className="lua-footer__heading" id="lua-footer-quick">
              روابط سريعة
            </h2>
            <ul className="lua-footer__links">
              <li>
                <Link href="/">الرئيسية</Link>
              </li>
              <li>
                <Link href="/about">من نحن</Link>
              </li>
              <li>
                <Link href="/fleet">أسطولنا</Link>
              </li>
              <li>
                <Link href="/services">خدماتنا</Link>
              </li>
              <li>
                <Link href="/faq">الأسئلة الشائعة</Link>
              </li>
              <li>
                <Link href="/contact">تواصل معنا</Link>
              </li>
            </ul>
          </nav>

          <p className="lua-footer__closing">
            <span className="lua-line">رحلتك القادمة</span>
            <span className="lua-line">تبدأ مع لوا.</span>
          </p>
        </div>

        <div className="lua-footer__bottom">
          <p className="lua-footer__copy">
            جميع الحقوق محفوظة © {year} {SITE.name}
          </p>

          <ul className="lua-footer__legal" aria-label="روابط قانونية">
            <li>
              <Link href="/privacy">سياسة الخصوصية</Link>
            </li>
            <li>
              <Link href="/terms">الشروط والأحكام</Link>
            </li>
            <li>
              <Link href="/faq">الأسئلة الشائعة</Link>
            </li>
          </ul>

          <ul
            className="lua-footer__social"
            aria-label="تابع لوا على منصات التواصل"
          >
            {SITE.social.map((item) => {
              const Icon = SOCIAL_ICONS[item.id];
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`لوا على ${item.name} (يفتح في نافذة جديدة)`}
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
