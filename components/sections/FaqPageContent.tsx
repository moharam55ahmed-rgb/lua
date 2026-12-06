"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { buildFaqJsonLd } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";

export function FaqPageContent() {
  const { isEn } = useLanguage();
  const { site, faq, faqEn } = useSiteData();
  const Arrow = isEn ? ArrowRight : ArrowLeft;
  const faqJsonLd = buildFaqJsonLd(isEn ? faqEn : faq);
  const waUrl = buildWhatsAppUrl(
    [
      isEn
        ? "Hello LUA Car Rental Team, I have a question."
        : "مرحبًا فريق لوا لتأجير السيارات، لدي استفسار.",
    ],
    site.contact.whatsapp
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <PageHero
        eyebrow="الأسئلة الشائعة"
        eyebrowEn="Frequently Asked Questions"
        title="كل ما تحتاج معرفته قبل رحلتك."
        titleEn="Everything you need to know before your trip."
        description="جمعنا لك إجابات واضحة ومباشرة حول شروط التأجير، الدفع والتقسيط عبر تابي وتمارا وتاب وميسر، التأمين، وخدمات المطار."
        descriptionEn="Clear answers about rental requirements, Tabby & Tamara installments, Tap & Moyasar payments, insurance, and airport transfers."
        breadcrumbs={[{ label: "الأسئلة الشائعة", labelEn: "FAQ" }]}
        backgroundImage="/images/site/service-chauffeur.webp"
      />

      <section className="lua-section">
        <div className="lua-container">
          <FaqAccordion />

          <div className="mt-14 p-8 rounded-[16px] bg-[#321537] text-white flex flex-wrap items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-1">
                {isEn ? "Still have a question?" : "هل لديك سؤال آخر؟"}
              </h2>
              <p className="text-white/75 text-sm">
                {isEn
                  ? "Our customer care team is ready to answer all your inquiries on WhatsApp."
                  : "فريق خدمة العملاء في لوا مستعد للإجابة عن جميع استفساراتك مباشرة عبر واتساب."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="lua-btn lua-btn--whatsapp"
              >
                <WhatsAppIcon className="w-[18px] h-[18px]" />
                <span>{isEn ? "Inquire via WhatsApp" : "استفسر عبر واتساب"}</span>
              </a>
              <Link href="/booking" className="lua-btn lua-btn--primary">
                <span>{isEn ? "Start Booking" : "ابدأ الحجز"}</span>
                <Arrow
                  className="w-[18px] h-[18px] lua-btn__arrow"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
