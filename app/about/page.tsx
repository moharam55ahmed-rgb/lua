import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Award, Building2, Clock, Compass, MapPin, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { AboutSection } from "@/components/sections/AboutSection";
import { BrandsSection } from "@/components/sections/BrandsSection";
import { CorporateSection } from "@/components/sections/CorporateSection";
import { CITIES } from "@/data/site";

export const metadata: Metadata = {
  title: "من نحن",
  description:
    "تعرّف على لوا لتأجير السيارات — رؤيتنا، رسالتنا، قيمنا في الجودة والشفافية والابتكار، وتغطيتنا لأبرز مدن المملكة العربية السعودية.",
};

const HIGHLIGHTS = [
  { value: "6 مدن", label: "تغطية في أبرز مدن ومطارات المملكة" },
  { value: "24/7", label: "دعم متواصل لخدمة المطار والطوارئ" },
  { value: "100%", label: "أسطول حديث ومفحوص قبل كل تسليم" },
  { value: "3 قطاعات", label: "الأفراد، الشركات، والجهات الحكومية" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="من نحن"
        title="فخامة في الاختيار. راحة في كل التفاصيل."
        description="نقدم في لوا لتأجير السيارات تجربة تنقّل متكاملة تجمع بين حداثة الأسطول ودقة المواعيد ووضوح الإجراءات في المملكة العربية السعودية."
        breadcrumbs={[{ label: "من نحن" }]}
      />

      <AboutSection />

      {/* Key Metrics */}
      <section className="py-12 bg-[#321537] text-white">
        <div className="lua-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.label}
                className="p-5 rounded-[14px] bg-white/5 border border-white/10"
              >
                <p className="text-3xl font-bold text-[#f9cc10] mb-1">
                  {item.value}
                </p>
                <p className="text-sm text-white/80 leading-relaxed">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="lua-section">
        <div className="lua-container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-8 rounded-[16px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.09)]">
              <div className="w-12 h-12 rounded-[12px] bg-[#321537] text-[#f9cc10] grid place-items-center mb-5">
                <Compass className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-bold text-[#321537] mb-3">رؤيتنا</h2>
              <p className="text-[#6c5c71] leading-[1.9]">
                أن نكون الخيار الأول لتأجير السيارات الفاخرة والعائلية وحلول
                التنقل الاحترافية في المملكة العربية السعودية، عبر الجمع بين
                جودة الخدمة وسلاسة التجربة الرقمية والميدانية.
              </p>
            </div>

            <div className="p-8 rounded-[16px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.09)]">
              <div className="w-12 h-12 rounded-[12px] bg-[#823690] text-white grid place-items-center mb-5">
                <Award className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-bold text-[#321537] mb-3">رسالتنا</h2>
              <p className="text-[#6c5c71] leading-[1.9]">
                تمكين عملائنا من الأفراد والشركات والجهات الحكومية من الاستمتاع
                برحلات مريحة وآمنة، من خلال أسطول متجدد من أبرز العلامات
                التجارية العالمية، وفريق متخصص يعتني بأدق التفاصيل.
              </p>
            </div>
          </div>

          {/* Why LUA */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-6 rounded-[14px] bg-white border border-[rgba(50,21,55,0.1)]">
              <ShieldCheck className="w-7 h-7 text-[#823690] mb-3" aria-hidden="true" />
              <h3 className="text-lg font-bold text-[#321537] mb-2">
                فحص وتعقيم شامل
              </h3>
              <p className="text-sm text-[#6c5c71] leading-relaxed">
                تخضع كل مركبة لفحص فني دقيق وتعقيم كامل قبل كل عملية تسليم لضمان
                أعلى مستويات السلامة والراحة.
              </p>
            </div>
            <div className="p-6 rounded-[14px] bg-white border border-[rgba(50,21,55,0.1)]">
              <Clock className="w-7 h-7 text-[#823690] mb-3" aria-hidden="true" />
              <h3 className="text-lg font-bold text-[#321537] mb-2">
                الالتزام بالمواعيد
              </h3>
              <p className="text-sm text-[#6c5c71] leading-relaxed">
                سواء في خدمة المطار أو توصيل السيارة إلى موقعك، نلتزم بالوصول في
                الموعد المحدد دون تأخير.
              </p>
            </div>
            <div className="p-6 rounded-[14px] bg-white border border-[rgba(50,21,55,0.1)]">
              <Building2 className="w-7 h-7 text-[#823690] mb-3" aria-hidden="true" />
              <h3 className="text-lg font-bold text-[#321537] mb-2">
                خبرة في قطاع الأعمال
              </h3>
              <p className="text-sm text-[#6c5c71] leading-relaxed">
                نوفر حلولًا مخصصة للوفود والمؤتمرات والشركات والجهات الحكومية مع
                إدارة مرنة للعقود والفواتير.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Cities coverage */}
      <section className="lua-section bg-[#f6f3f7]/70 border-y border-[rgba(50,21,55,0.08)]">
        <div className="lua-container">
          <div className="flex flex-wrap items-end justify-between gap-4 lua-section__head">
            <div>
              <p className="lua-eyebrow">مدن الخدمة</p>
              <h2 className="lua-section__title">نتواجد في أبرز مدن المملكة.</h2>
            </div>
            <Link href="/booking" className="lua-btn lua-btn--primary">
              <span>احجز في مدينتك</span>
              <ArrowLeft className="w-[18px] h-[18px] lua-btn__arrow" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CITIES.map((city) => (
              <div
                key={city.id}
                className="p-5 rounded-[14px] bg-white border border-[rgba(50,21,55,0.09)]"
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <MapPin className="w-5 h-5 text-[#823690]" aria-hidden="true" />
                  <h3 className="text-lg font-bold text-[#321537]">
                    {city.name}
                  </h3>
                  <span className="text-xs text-[#6c5c71] ms-auto">
                    {city.region}
                  </span>
                </div>
                <ul className="space-y-1 text-sm text-[#6c5c71]">
                  {city.locations.map((loc) => (
                    <li key={loc}>• {loc}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <BrandsSection />
      <CorporateSection ctaHref="/contact?type=corporate" />
    </>
  );
}
