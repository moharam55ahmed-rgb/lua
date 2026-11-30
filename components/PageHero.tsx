"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SITE } from "@/data/site";
import { useLanguage } from "@/components/LanguageProvider";

interface BreadcrumbItem {
  label: string;
  labelEn?: string;
  href?: string;
}

interface PageHeroProps {
  eyebrow: string;
  eyebrowEn?: string;
  title: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
  breadcrumbs?: BreadcrumbItem[];
  backgroundImage?: string;
}

export function PageHero({
  eyebrow,
  eyebrowEn,
  title,
  titleEn,
  description,
  descriptionEn,
  breadcrumbs,
  backgroundImage = SITE.assets.hero,
}: PageHeroProps) {
  const { isEn } = useLanguage();
  const Sep = isEn ? ChevronRight : ChevronLeft;

  return (
    <section className="lua-page-hero">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <Image
          src={backgroundImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-50"
        />
        <div className="lua-page-hero__overlay absolute inset-0" />
      </div>

      <div className="lua-container relative z-10">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label={isEn ? "Breadcrumb" : "مسار الصفحة"}
            className="mb-5"
          >
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/75">
              <li>
                <Link href="/" className="hover:text-[#f9cc10] transition-colors">
                  {isEn ? "Home" : "الرئيسية"}
                </Link>
              </li>
              {breadcrumbs.map((item, idx) => (
                <li key={idx} className="inline-flex items-center gap-1.5">
                  <Sep className="w-4 h-4 opacity-55" aria-hidden="true" />
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="hover:text-[#f9cc10] transition-colors"
                    >
                      {isEn && item.labelEn ? item.labelEn : item.label}
                    </Link>
                  ) : (
                    <span className="text-white font-medium">
                      {isEn && item.labelEn ? item.labelEn : item.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <p className="lua-eyebrow lua-eyebrow--light">
          {isEn && eyebrowEn ? eyebrowEn : eyebrow}
        </p>
        <h1 className="font-bold text-white text-[clamp(30px,3.8vw,48px)] leading-[1.25] max-w-3xl drop-shadow-sm">
          {isEn && titleEn ? titleEn : title}
        </h1>
        {(description || descriptionEn) && (
          <p className="mt-4 text-white/85 text-[16.5px] leading-[1.8] max-w-2xl">
            {isEn && descriptionEn ? descriptionEn : description}
          </p>
        )}
      </div>
    </section>
  );
}
