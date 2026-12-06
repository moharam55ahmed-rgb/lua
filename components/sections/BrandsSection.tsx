"use client";

import Image from "next/image";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";

export function BrandsSection() {
  const { isEn } = useLanguage();
  const { brands } = useSiteData();

  const renderTrack = (prefix: string) => (
    <div className="lua-marquee__group" aria-hidden={prefix === "b"}>
      {brands.map((brand) => {
        const isSvg = brand.logo.endsWith(".svg");
        return (
          <div
            key={`${prefix}-${brand.name}`}
            className="lua-marquee__item"
            title={brand.name}
          >
            <Image
              src={brand.logo}
              alt={isEn ? `${brand.name} logo` : `شعار ${brand.name}`}
              width={brand.width}
              height={brand.intrinsicHeight}
              unoptimized={isSvg}
              style={{ ["--lua-logo-h" as string]: `${brand.height}px` }}
              sizes="140px"
            />
          </div>
        );
      })}
    </div>
  );

  return (
    <section
      className="lua-brands"
      aria-label={
        isEn ? "Automotive brands in our fleet" : "العلامات التجارية في أسطولنا"
      }
    >
      <div className="lua-container">
        <div className="lua-marquee" dir="ltr">
          <div className="lua-marquee__track">
            {renderTrack("a")}
            {renderTrack("b")}
          </div>
        </div>
      </div>
    </section>
  );
}
