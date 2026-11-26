import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  KeyRound,
  Plane,
  UserCheck,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { CorporateSection } from "@/components/sections/CorporateSection";
import { SERVICES } from "@/data/services";

export const metadata: Metadata = {
  title: "خدماتنا",
  description:
    "اكتشف خدمات لوا لتأجير السيارات: خدمة المطار، سيارة مع سائق، التأجير القصير والطويل الأجل، وتوصيل السيارة إلى موقعك في السعودية.",
};

const SERVICE_ICONS = {
  airport: Plane,
  chauffeur: UserCheck,
  flexible: CalendarClock,
  delivery: KeyRound,
} as const;

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="خدماتنا"
        title="خدمات صُممت لراحتك."
        description="من الاستقبال الفوري في المطار إلى السائق المحترف وتوصيل السيارة لباب موقعك — كل تفصيلة في لوا مصممة لتجعل تنقلاتك أسهل وأرقى."
        breadcrumbs={[{ label: "خدماتنا" }]}
      />

      <section className="lua-section">
        <div className="lua-container space-y-16">
          {SERVICES.map((service, index) => {
            const Icon = SERVICE_ICONS[service.id];
            const isEven = index % 2 === 1;

            return (
              <article
                key={service.id}
                id={service.id}
                className="scroll-mt-28 rounded-[18px] bg-white border border-[rgba(50,21,55,0.1)] overflow-hidden shadow-[0_18px_50px_-34px_rgba(50,21,55,0.3)]"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  <div
                    className={`relative min-h-[280px] lg:min-h-[420px] bg-[#321537] ${
                      isEven ? "lg:order-2" : ""
                    }`}
                  >
                    <Image
                      src={service.image}
                      alt={service.alt}
                      fill
                      sizes="(max-width: 1023px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>

                  <div className="p-7 sm:p-10 flex flex-col justify-center">
                    <div className="inline-flex items-center gap-2.5 mb-3">
                      <span className="w-11 h-11 rounded-full bg-[#f6eef8] text-[#823690] grid place-items-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-semibold text-[#823690]">
                        خدمة {index + 1} من {SERVICES.length}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold text-[#321537] mb-3">
                      {service.title}
                    </h2>

                    <div className="space-y-2.5 text-[#6c5c71] leading-[1.85] mb-6">
                      {service.details.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>

                    <ul className="space-y-2 mb-7">
                      {service.includes.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-[#231327]"
                        >
                          <CheckCircle2
                            className="w-[18px] h-[18px] text-[#823690] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="grid sm:grid-cols-3 gap-3 p-4 rounded-[12px] bg-[#f6f3f7] mb-7">
                      {service.steps.map((step, sIdx) => (
                        <div key={step.title}>
                          <p className="text-xs font-bold text-[#823690] mb-0.5">
                            0{sIdx + 1} • {step.title}
                          </p>
                          <p className="text-xs text-[#6c5c71] leading-relaxed">
                            {step.text}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <Link
                        href={
                          service.id === "chauffeur"
                            ? "/booking?chauffeur=1"
                            : "/booking"
                        }
                        className="lua-btn lua-btn--primary"
                      >
                        <span>احجز هذه الخدمة</span>
                        <ArrowLeft
                          className="w-[18px] h-[18px] lua-btn__arrow"
                          aria-hidden="true"
                        />
                      </Link>
                      <Link
                        href={`/contact?type=service&topic=${encodeURIComponent(
                          service.title
                        )}`}
                        className="lua-btn lua-btn--ghost"
                      >
                        <span>استفسر الآن</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <CorporateSection ctaHref="/contact?type=corporate" />
    </>
  );
}
