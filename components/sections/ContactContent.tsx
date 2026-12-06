"use client";

import { Suspense } from "react";
import { Clock, Globe, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/sections/ContactForm";
import {
  InstagramIcon,
  LinkedInIcon,
  SnapchatIcon,
  TikTokIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/BrandIcons";
import { buildWhatsAppUrl } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";

const SOCIAL_ICONS = {
  instagram: InstagramIcon,
  tiktok: TikTokIcon,
  x: XIcon,
  whatsapp: WhatsAppIcon,
  snapchat: SnapchatIcon,
  linkedin: LinkedInIcon,
} as const;

export function ContactContent() {
  const { isEn } = useLanguage();
  const { site, cities } = useSiteData();
  const directWa = buildWhatsAppUrl(
    [
      isEn
        ? "Hello LUA Car Rental Team, I would like to get in touch."
        : "مرحبًا فريق لوا لتأجير السيارات، أرغب في التواصل معكم.",
    ],
    site.contact.whatsapp
  );

  return (
    <>
      <PageHero
        eyebrow="تواصل معنا"
        eyebrowEn="Contact Us"
        title="فريقنا جاهز لخدمتك في كل وقت."
        titleEn="Our team is ready to assist you."
        description="سواء كان لديك استفسار عن توفر سيارة، خدمة المطار، أو عقود الشركات والجهات الحكومية — يسعدنا تواصلك معنا."
        descriptionEn="Whether you have a question about availability, airport transfers, or corporate contracts—we're here to help."
        breadcrumbs={[{ label: "تواصل معنا", labelEn: "Contact" }]}
        backgroundImage={site.assets.mapDark}
      />

      <section className="lua-section">
        <div className="lua-container">
          <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.3fr] gap-8 items-start">
            <div className="space-y-4">
              <div className="p-6 rounded-[16px] bg-[#321537] text-white space-y-5">
                <div>
                  <p className="lua-eyebrow lua-eyebrow--light">
                    {isEn ? "Direct Channels" : "قنوات التواصل"}
                  </p>
                  <h2 className="text-2xl font-bold">
                    {isEn ? "Fast & Direct Support" : "تواصل مباشر وسريع"}
                  </h2>
                </div>

                <ul className="space-y-4 text-sm">
                  <li className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-white/10 grid place-items-center shrink-0">
                      <WhatsAppIcon className="w-5 h-5 text-[#f9cc10]" />
                    </span>
                    <div>
                      <p className="text-white/65 text-xs">
                        {isEn ? "Reservations WhatsApp" : "واتساب الحجوزات"}
                      </p>
                      <a
                        href={directWa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold hover:text-[#f9cc10] transition-colors"
                        dir="ltr"
                      >
                        {site.contact.phoneDisplay}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-white/10 grid place-items-center shrink-0">
                      <Phone
                        className="w-5 h-5 text-[#f9cc10]"
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <p className="text-white/65 text-xs">
                        {isEn ? "Direct Phone" : "الهاتف المباشر"}
                      </p>
                      <a
                        href={site.contact.phoneHref}
                        className="font-semibold hover:text-[#f9cc10] transition-colors"
                        dir="ltr"
                      >
                        {site.contact.phoneDisplay}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-white/10 grid place-items-center shrink-0">
                      <Mail
                        className="w-5 h-5 text-[#f9cc10]"
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <p className="text-white/65 text-xs">
                        {isEn ? "Email" : "البريد الإلكتروني"}
                      </p>
                      <a
                        href={`mailto:${site.contact.email}`}
                        className="font-semibold hover:text-[#f9cc10] transition-colors"
                        dir="ltr"
                      >
                        {site.contact.email}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-white/10 grid place-items-center shrink-0">
                      <Clock
                        className="w-5 h-5 text-[#f9cc10]"
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <p className="text-white/65 text-xs">
                        {isEn ? "Working Hours" : "ساعات العمل"}
                      </p>
                      <p className="text-white/90 leading-relaxed">
                        {isEn ? site.contact.hoursEn : site.contact.hours}
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-white/10 grid place-items-center shrink-0">
                      <MapPin
                        className="w-5 h-5 text-[#f9cc10]"
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <p className="text-white/65 text-xs">
                        {isEn ? "Service Cities" : "مدن الخدمة"}
                      </p>
                      <p className="text-white/90 leading-relaxed">
                        {cities.map((c) => (isEn ? c.nameEn : c.name)).join(
                          " • "
                        )}
                      </p>
                    </div>
                  </li>
                </ul>

                <div className="pt-4 border-t border-white/10">
                  <p className="text-xs text-white/65 mb-3">
                    {isEn ? "Official Social Accounts" : "حساباتنا الرسمية"}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {site.social.map((item) => {
                      const Icon =
                        SOCIAL_ICONS[item.id as keyof typeof SOCIAL_ICONS] ??
                        Globe;
                      const label = isEn ? item.nameEn : item.name;
                      return (
                        <a
                          key={item.id}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={label}
                          title={label}
                          className="grid place-items-center w-11 h-11 rounded-full bg-white/10 border border-white/15 text-white hover:bg-[#f9cc10] hover:border-[#f9cc10] hover:text-[#321537] hover:-translate-y-0.5 transition-all"
                        >
                          <Icon className="w-[19px] h-[19px]" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <Suspense
              fallback={
                <div className="p-8 text-center text-[#6c5c71]">
                  {isEn ? "Loading form..." : "جاري تحميل النموذج..."}
                </div>
              }
            >
              <ContactForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
