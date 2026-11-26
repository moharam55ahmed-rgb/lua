import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { FaqAccordion } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "الأسئلة الشائعة",
  description:
    "إجابات واضحة على أكثر الأسئلة شيوعًا حول الحجز، الوثائق المطلوبة، مبلغ الضمان، التأمين، خدمة المطار، وتوصيل السيارات في لوا.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="الأسئلة الشائعة"
        title="كل ما تحتاج معرفته قبل رحلتك."
        description="جمعنا لك إجابات واضحة ومباشرة حول شروط التأجير، التأمين، التوصيل، وخدمات المطار والشركات."
        breadcrumbs={[{ label: "الأسئلة الشائعة" }]}
      />

      <section className="lua-section">
        <div className="lua-container">
          <FaqAccordion />

          <div className="mt-14 p-8 rounded-[16px] bg-[#321537] text-white flex flex-wrap items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-1">هل لديك سؤال آخر؟</h2>
              <p className="text-white/75 text-sm">
                فريق خدمة العملاء في لوا مستعد للإجابة عن جميع استفساراتك.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className="lua-btn lua-btn--primary">
                <span>تواصل معنا</span>
                <ArrowLeft
                  className="w-[18px] h-[18px] lua-btn__arrow"
                  aria-hidden="true"
                />
              </Link>
              <Link href="/booking" className="lua-btn lua-btn--ghost-light">
                <span>ابدأ الحجز</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
