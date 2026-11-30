"use client";

import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import {
  PRIVACY_SECTIONS,
  PRIVACY_UPDATED,
  TERMS_SECTIONS,
  TERMS_UPDATED,
} from "@/data/legal";
import { PRIVACY_SECTIONS_EN, TERMS_SECTIONS_EN } from "@/data/translations";
import { useLanguage } from "@/components/LanguageProvider";

export function LegalPageContent({ kind }: { kind: "terms" | "privacy" }) {
  const { isEn } = useLanguage();
  const isTerms = kind === "terms";

  const sections = isTerms
    ? isEn
      ? TERMS_SECTIONS_EN
      : TERMS_SECTIONS
    : isEn
    ? PRIVACY_SECTIONS_EN
    : PRIVACY_SECTIONS;

  return (
    <>
      <PageHero
        eyebrow="السياسات والأنظمة"
        eyebrowEn="Policies & Legal"
        title={isTerms ? "الشروط والأحكام" : "سياسة الخصوصية"}
        titleEn={isTerms ? "Terms & Conditions" : "Privacy Policy"}
        description={
          isTerms
            ? `آخر تحديث: ${TERMS_UPDATED} — توضح هذه الوثيقة الضوابط المنظمة للحجز واستخدام المركبات والتأمين لدى لوا لتأجير السيارات.`
            : `آخر تحديث: ${PRIVACY_UPDATED} — نلتزم بحماية بياناتك الشخصية وخصوصيتك وفق نظام حماية البيانات الشخصية في المملكة العربية السعودية.`
        }
        descriptionEn={
          isTerms
            ? "Last updated: November 2026 — Terms governing reservations, payments, vehicle usage, and insurance at LUA Car Rental."
            : "Last updated: November 2026 — How LUA Car Rental protects your personal data in compliance with Saudi PDPL."
        }
        breadcrumbs={[
          {
            label: isTerms ? "الشروط والأحكام" : "سياسة الخصوصية",
            labelEn: isTerms ? "Terms & Conditions" : "Privacy Policy",
          },
        ]}
        backgroundImage="/images/site/service-flexible.webp"
      />

      <section className="lua-section">
        <div className="lua-container">
          <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-10 items-start">
            <aside className="p-5 rounded-[14px] bg-[#f6f3f7] border border-[rgba(50,21,55,0.08)] lg:sticky lg:top-[104px]">
              <h2 className="text-sm font-bold text-[#321537] mb-3">
                {isEn ? "On This Page" : "محتويات الصفحة"}
              </h2>
              <ul className="space-y-2 text-sm">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="text-[#6c5c71] hover:text-[#823690] transition-colors"
                    >
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </aside>

            <div className="space-y-8 max-w-3xl">
              {sections.map((section) => (
                <article
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-28 pb-7 border-b border-[rgba(50,21,55,0.08)] last:border-0"
                >
                  <h2 className="text-xl font-bold text-[#321537] mb-3">
                    {section.title}
                  </h2>
                  {section.paragraphs?.map((p, i) => (
                    <p
                      key={i}
                      className="text-[#6c5c71] leading-[1.9] mb-3 last:mb-0"
                    >
                      {p}
                    </p>
                  ))}
                  {section.list && (
                    <ul className="mt-3 space-y-2 text-[#231327] text-[15px] leading-[1.8] list-disc ps-5">
                      {section.list.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}

              <div className="p-5 rounded-[12px] bg-[#f7f6f8] text-sm text-[#6c5c71]">
                {isEn ? (
                  <>
                    Have questions?{" "}
                    <Link
                      href="/contact"
                      className="text-[#823690] font-semibold underline"
                    >
                      Contact our team
                    </Link>{" "}
                    or review our{" "}
                    <Link
                      href={isTerms ? "/privacy" : "/terms"}
                      className="text-[#823690] font-semibold underline"
                    >
                      {isTerms ? "Privacy Policy" : "Terms & Conditions"}
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    للاستفسار حول أي بند، يمكنك{" "}
                    <Link
                      href="/contact"
                      className="text-[#823690] font-semibold underline"
                    >
                      التواصل مع فريقنا
                    </Link>{" "}
                    أو الاطلاع على{" "}
                    <Link
                      href={isTerms ? "/privacy" : "/terms"}
                      className="text-[#823690] font-semibold underline"
                    >
                      {isTerms ? "سياسة الخصوصية" : "الشروط والأحكام"}
                    </Link>
                    .
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
