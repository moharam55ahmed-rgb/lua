import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/sections/ContactForm";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { CITIES, SITE } from "@/data/site";
import { buildWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description:
    "تواصل مع فريق لوا لتأجير السيارات للحجوزات الفردية، خدمة المطار، أو حلول الشركات والجهات الحكومية في المملكة العربية السعودية.",
};

export default function ContactPage() {
  const directWa = buildWhatsAppUrl([
    "مرحبًا فريق لوا لتأجير السيارات، أرغب في التواصل معكم.",
  ]);

  return (
    <>
      <PageHero
        eyebrow="تواصل معنا"
        title="فريقنا جاهز لخدمتك في كل وقت."
        description="سواء كان لديك استفسار عن توفر سيارة، خدمة المطار، أو عقود الشركات والجهات الحكومية — يسعدنا تواصلك معنا."
        breadcrumbs={[{ label: "تواصل معنا" }]}
      />

      <section className="lua-section">
        <div className="lua-container">
          <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.3fr] gap-8 items-start">
            {/* Contact Details */}
            <div className="space-y-4">
              <div className="p-6 rounded-[16px] bg-[#321537] text-white space-y-5">
                <div>
                  <p className="lua-eyebrow lua-eyebrow--light">قنوات التواصل</p>
                  <h2 className="text-2xl font-bold">تواصل مباشر وسريع</h2>
                </div>

                <ul className="space-y-4 text-sm">
                  <li className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-white/10 grid place-items-center shrink-0">
                      <WhatsAppIcon className="w-5 h-5 text-[#f9cc10]" />
                    </span>
                    <div>
                      <p className="text-white/65 text-xs">واتساب الحجوزات</p>
                      <a
                        href={directWa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold hover:text-[#f9cc10] transition-colors"
                        dir="ltr"
                      >
                        {SITE.contact.phoneDisplay}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-white/10 grid place-items-center shrink-0">
                      <Phone className="w-5 h-5 text-[#f9cc10]" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-white/65 text-xs">الهاتف المباشر</p>
                      <a
                        href={SITE.contact.phoneHref}
                        className="font-semibold hover:text-[#f9cc10] transition-colors"
                        dir="ltr"
                      >
                        {SITE.contact.phoneDisplay}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-white/10 grid place-items-center shrink-0">
                      <Mail className="w-5 h-5 text-[#f9cc10]" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-white/65 text-xs">البريد الإلكتروني</p>
                      <a
                        href={`mailto:${SITE.contact.email}`}
                        className="font-semibold hover:text-[#f9cc10] transition-colors"
                        dir="ltr"
                      >
                        {SITE.contact.email}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-white/10 grid place-items-center shrink-0">
                      <Clock className="w-5 h-5 text-[#f9cc10]" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-white/65 text-xs">ساعات العمل</p>
                      <p className="text-white/90 leading-relaxed">
                        {SITE.contact.hours}
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-white/10 grid place-items-center shrink-0">
                      <MapPin className="w-5 h-5 text-[#f9cc10]" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-white/65 text-xs">مدن الخدمة</p>
                      <p className="text-white/90 leading-relaxed">
                        {CITIES.map((c) => c.name).join(" • ")}
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            {/* Interactive Form */}
            <Suspense
              fallback={
                <div className="p-8 text-center text-[#6c5c71]">
                  جاري تحميل النموذج...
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
