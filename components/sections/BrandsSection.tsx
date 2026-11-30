"use client";

import Image from "next/image";
import { BRANDS } from "@/data/site";
import { useLanguage } from "@/components/LanguageProvider";

const EXTRA_BRANDS = [
  { name: "Rolls-Royce", sub: "LUXURY" },
  { name: "Bentley", sub: "MOTORS" },
  { name: "Range Rover", sub: "LAND ROVER" },
  { name: "Porsche", sub: "STUTTGART" },
  { name: "Audi", sub: "QUATTRO" },
  { name: "Cadillac", sub: "ESCALADE" },
  { name: "Genesis", sub: "EXECUTIVE" },
  { name: "Toyota", sub: "LAND CRUISER" },
  { name: "Nissan", sub: "PATROL" },
  { name: "Hyundai", sub: "COMFORT" },
];

export function BrandsSection() {
  const { isEn } = useLanguage();

  const renderTrack = (prefix: string) => (
    <div className="lua-marquee__group" aria-hidden={prefix === "b"}>
      {BRANDS.map((brand) => (
        <div key={`${prefix}-${brand.name}`} className="lua-marquee__item">
          <Image
            src={brand.logo}
            alt={isEn ? `${brand.name} logo` : `شعار ${brand.name}`}
            width={brand.width}
            height={brand.intrinsicHeight}
            style={{ ["--lua-logo-h" as string]: `${brand.height}px` }}
            sizes="160px"
          />
        </div>
      ))}
      {EXTRA_BRANDS.map((brand) => (
        <div
          key={`${prefix}-${brand.name}`}
          className="lua-marquee__item lua-marquee__wordmark"
          dir="ltr"
        >
          <span className="text-[19px] font-bold tracking-[0.14em] uppercase text-[#321537]/60 group-hover:text-[#321537] transition-colors">
            {brand.name}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <section
      className="lua-brands"
      aria-label={isEn ? "Automotive brands in our fleet" : "العلامات التجارية في أسطولنا"}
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
