import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { TERMS_SECTIONS, TERMS_UPDATED } from "@/data/legal";

export const metadata: Metadata = {
  title: "الشروط والأحكام",
  description:
    "الشروط والأحكام المنظمة لخدمات تأجير السيارات والحجوزات عبر موقع شركة لوا لتأجير السيارات في المملكة العربية السعودية.",
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="السياسات والأنظمة"
        title="الشروط والأحكام"
        description={`آخر تحديث: ${TERMS_UPDATED} — توضح هذه الوثيقة الضوابط المنظمة للحجز واستخدام المركبات والتأمين لدى لوا لتأجير السيارات.`}
        breadcrumbs={[{ label: "الشروط والأحكام" }]}
      />

      <section className="lua-section">
        <div className="lua-container">
          <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-10 items-start">
            <aside className="p-5 rounded-[14px] bg-[#f6f3f7] border border-[rgba(50,21,55,0.08)] lg:sticky lg:top-[104px]">
              <h2 className="text-sm font-bold text-[#321537] mb-3">
                محتويات الصفحة
              </h2>
              <ul className="space-y-2 text-sm">
                {TERMS_SECTIONS.map((s) => (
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
              {TERMS_SECTIONS.map((section) => (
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
                للاستفسار حول أي بند من بنود الشروط والأحكام، يمكنك{" "}
                <Link
                  href="/contact"
                  className="text-[#823690] font-semibold underline"
                >
                  التواصل مع فريقنا
                </Link>{" "}
                أو الاطلاع على{" "}
                <Link
                  href="/privacy"
                  className="text-[#823690] font-semibold underline"
                >
                  سياسة الخصوصية
                </Link>
                .
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
