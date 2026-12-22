"use client";

import { useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";
import { buildAutoRentalJsonLd } from "@/lib/seo";
import type { SeoPageKey } from "@/types";

const PATH_TO_PAGE_KEY: Array<[string, SeoPageKey]> = [
  ["/fleet", "fleet"],
  ["/about", "about"],
  ["/services", "services"],
  ["/booking", "booking"],
  ["/compare", "compare"],
  ["/faq", "faq"],
  ["/contact", "contact"],
  ["/privacy", "privacy"],
  ["/terms", "terms"],
];

export function SeoHeadManager() {
  const pathname = usePathname();
  const { isEn } = useLanguage();
  const { site, seo, cities } = useSiteData();

  const isAdmin = pathname?.startsWith("/admin");

  const pageKey: SeoPageKey | null = useMemo(() => {
    if (!pathname || isAdmin) return null;
    if (pathname === "/") return "home";
    for (const [prefix, key] of PATH_TO_PAGE_KEY) {
      if (pathname === prefix) return key;
    }
    return null;
  }, [pathname, isAdmin]);

  useEffect(() => {
    if (!pageKey) return;
    const entry = seo.pages[pageKey];
    if (!entry) return;
    const title = isEn ? entry.titleEn : entry.titleAr;
    const description = isEn ? entry.descriptionEn : entry.descriptionAr;

    if (title) {
      document.title =
        pageKey === "home"
          ? title
          : `${title} | ${isEn ? site.englishName : site.name}`;
    }

    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute("content", description);
      }
    }
  }, [pageKey, isEn, seo.pages, site.name, site.englishName]);

  const orgJsonLd = useMemo(
    () => buildAutoRentalJsonLd(site, seo, cities),
    [site, seo, cities]
  );

  if (isAdmin) return null;

  const { ga4Id, gtmId, metaPixelId } = seo.global;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {ga4Id?.trim() && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
              ga4Id.trim()
            )}`}
            strategy="afterInteractive"
          />
          <Script id="lua-ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} window.gtag = gtag; gtag('js', new Date()); gtag('config', '${ga4Id.trim()}');`}
          </Script>
        </>
      )}

      {gtmId?.trim() && (
        <Script id="lua-gtm-init" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId.trim()}');`}
        </Script>
      )}

      {metaPixelId?.trim() && (
        <Script id="lua-meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId.trim()}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
