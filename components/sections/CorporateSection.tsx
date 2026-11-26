import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { SITE } from "@/data/site";
import { Reveal } from "@/components/MotionProvider";

interface CorporateSectionProps {
  onContactCorporate?: () => void;
  ctaHref?: string;
}

export function CorporateSection({
  onContactCorporate,
  ctaHref,
}: CorporateSectionProps) {
  return (
    <section
      className="lua-corporate"
      id="corporate"
      aria-labelledby="lua-corporate-title"
    >
      <div className="lua-corporate__media">
        <Image
          src={SITE.assets.corporate}
          alt="أسطول من سيارات الدفع الرباعي الفاخرة السوداء أمام مبنى مضاء ليلًا"
          width={2171}
          height={724}
          sizes="100vw"
        />
      </div>
      <div className="lua-corporate__overlay" aria-hidden="true" />

      <div className="lua-container lua-corporate__inner">
        <Reveal className="lua-corporate__content">
          <p className="lua-pill">للشركات والجهات الحكومية</p>
          <h2 className="lua-corporate__title" id="lua-corporate-title">
            لأعمالك، مستوى آخر من التنقل.
          </h2>
          <p className="lua-corporate__text">
            حلول تأجير مرنة مصممة لتلبية احتياجات الشركات
            <br className="lua-br-desktop" /> والجهات الحكومية بكفاءة وموثوقية.
          </p>
          {ctaHref ? (
            <a href={ctaHref} className="lua-btn lua-btn--primary">
              <span>تواصل مع فريقنا</span>
              <ArrowLeft
                className="w-[18px] h-[18px] lua-btn__arrow"
                aria-hidden="true"
              />
            </a>
          ) : (
            <button
              type="button"
              onClick={onContactCorporate}
              className="lua-btn lua-btn--primary"
            >
              <span>تواصل مع فريقنا</span>
              <ArrowLeft
                className="w-[18px] h-[18px] lua-btn__arrow"
                aria-hidden="true"
              />
            </button>
          )}
        </Reveal>
      </div>
    </section>
  );
}
