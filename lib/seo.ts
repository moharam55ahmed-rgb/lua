import type { Metadata } from "next";
import { SITE } from "@/data/site";
import { API_BASE_URL } from "@/lib/api";
import type {
  BootstrapPayload,
  CityItem,
  FaqGroup,
  SeoPageKey,
  SeoSettingsData,
  SiteConfig,
  Vehicle,
  VehicleRatingBundle,
} from "@/types";

export const DEFAULT_SEO: SeoSettingsData = {
  global: {
    siteUrl: SITE.url,
    titleTemplate: `%s | ${SITE.name}`,
    defaultTitle: `${SITE.name} — رحلتك تستحق الأفضل`,
    defaultTitleEn: `${SITE.englishName} — Your Journey Deserves the Finest`,
    defaultDescription: SITE.description,
    defaultDescriptionEn: SITE.descriptionEn,
    defaultKeywords: [
      "تأجير سيارات فاخرة السعودية",
      "تأجير سيارات الرياض",
      "تأجير سيارات جدة",
      "سيارة مع سائق",
      "لوا لتأجير السيارات",
      "LUA Car Rental",
      "Luxury car rental Saudi Arabia",
    ],
    ogImage: SITE.assets.hero,
    twitterHandle: "@luacar2030",
    allowIndexing: true,
    googleVerification: "",
    bingVerification: "",
    ga4Id: "",
    gtmId: "",
    metaPixelId: "",
    snapPixelId: "",
    tiktokPixelId: "",
    priceRange: "SAR 380 - SAR 1,800",
    openingHours: "Mo-Su 08:00-23:00",
  },
  pages: {
    home: {
      titleAr: "لوا لتأجير السيارات — رحلتك تستحق الأفضل",
      titleEn: "LUA Car Rental — Luxury & Family Car Rental in Saudi Arabia",
      descriptionAr:
        "لوا لتأجير السيارات — حلول تأجير السيارات الفاخرة والعائلية للأفراد والشركات والجهات الحكومية في الرياض وجدة والدمام والعلا مع تقسيط تابي وتمارا.",
      descriptionEn:
        "Luxury and family car rental in Riyadh, Jeddah, Dammam & AlUla with chauffeur service, airport transfers, and Tabby & Tamara installments.",
      keywords:
        "تأجير سيارات فاخرة, تأجير سيارات الرياض, سيارة مع سائق, LUA Car Rental",
      ogImage: SITE.assets.hero,
      noIndex: false,
    },
    fleet: {
      titleAr: "أسطولنا — سيارات فاخرة وعائلية للإيجار",
      titleEn: "Our Fleet — Luxury, Executive & SUV Rentals",
      descriptionAr:
        "استعرض أسطول لوا لتأجير السيارات الفاخرة والعائلية في السعودية — مرسيدس S-Class، بي إم دبليو الفئة السابعة، جمس يوكن، وتاهو بأفضل الأسعار اليومية والشهرية.",
      descriptionEn:
        "Explore LUA luxury sedans, SUVs, and VIP vans including Mercedes S-Class, BMW 7 Series, and GMC Yukon.",
      keywords: "أسطول لوا, ايجار مرسيدس الرياض, ايجار جمس يوكن, luxury fleet KSA",
      ogImage: SITE.assets.corporate,
      noIndex: false,
    },
    about: {
      titleAr: "من نحن — قصة ورؤية لوا لتأجير السيارات",
      titleEn: "About Us — LUA Car Rental Saudi Arabia",
      descriptionAr:
        "تعرّف على لوا لتأجير السيارات — رؤيتنا، رسالتنا، قيمنا في الجودة والشفافية والابتكار، وتغطيتنا لأبرز مدن المملكة.",
      descriptionEn:
        "Discover LUA Car Rental vision, mission, core values, and nationwide presence across major Saudi cities and airports.",
      keywords: "من نحن لوا, شركة لوا لتأجير السيارات, about LUA Car Rental",
      ogImage: SITE.assets.corporate,
      noIndex: false,
    },
    services: {
      titleAr: "خدماتنا — استقبال المطار، سائق خاص، وتوصيل للموقع",
      titleEn: "Services — Airport Transfers, Chauffeur & Doorstep Delivery",
      descriptionAr:
        "خدمات لوا المتكاملة: استقبال مطارات 24/7، سيارة مع سائق محترف، عقود قصيرة وطويلة الأجل، وتوصيل السيارة لباب منزلك أو فندقك.",
      descriptionEn:
        "24/7 Saudi airport meet & greet, uniformed chauffeur service, flexible monthly rentals, and doorstep car delivery.",
      keywords:
        "خدمة المطار الرياض, سيارة مع سائق جدة, توصيل سيارة, airport chauffeur KSA",
      ogImage: "/images/site/service-airport.webp",
      noIndex: false,
    },
    booking: {
      titleAr: "احجز سيارتك الآن — حجز فوري وتقسيط تابي وتمارا",
      titleEn: "Book Your Car — Instant Reservation & Installments",
      descriptionAr:
        "احجز سيارتك الفاخرة أو العائلية من لوا لتأجير السيارات في خطوات بسيطة مع تقسيط تابي وتمارا بدون فوائد.",
      descriptionEn:
        "Reserve your luxury or family car online in minutes with Tabby, Tamara, Tap, and Moyasar payment options.",
      keywords: "حجز سيارة الرياض, ايجار سيارات تابي تمارا, book car Saudi Arabia",
      ogImage: "/images/site/service-delivery.webp",
      noIndex: false,
    },
    compare: {
      titleAr: "مقارنة السيارات — قارن المواصفات والأسعار",
      titleEn: "Compare Vehicles — Specs & Rates Side by Side",
      descriptionAr:
        "قارن بين سيارات أسطول لوا لتأجير السيارات من حيث الأسعار، المواصفات، السعة، والتقييمات لاختيار السيارة الأنسب لرحلتك.",
      descriptionEn:
        "Compare specifications, seating capacity, daily and monthly rates, and features across LUA fleet vehicles.",
      keywords:
        "مقارنة سيارات الايجار, مقارنة مرسيدس وبي ام دبليو, compare rental cars",
      ogImage: SITE.assets.corporate,
      noIndex: false,
    },
    faq: {
      titleAr: "الأسئلة الشائعة — شروط التأجير والدفع والتأمين",
      titleEn: "FAQ — Rental Documents, Deposits & Payments",
      descriptionAr:
        "إجابات واضحة حول شروط التأجير، العمر المطلوب، الدفع والتقسيط عبر تابي وتمارا، مبلغ الضمان المسترد، وخدمة المطار.",
      descriptionEn:
        "Answers about required documents, age limits, Tabby & Tamara installments, refundable deposits, and airport pickups.",
      keywords: "اسئلة تاجير السيارات السعودية, مبلغ الضمان, شروط الايجار لوا",
      ogImage: "/images/site/service-chauffeur.webp",
      noIndex: false,
    },
    contact: {
      titleAr: "تواصل معنا — خدمة العملاء والحجوزات 24/7",
      titleEn: "Contact Us — LUA Reservations & Support",
      descriptionAr:
        "تواصل مع فريق لوا لتأجير السيارات عبر الواتساب أو الهاتف أو نموذج التواصل السريع في الرياض وجدة والدمام والعلا.",
      descriptionEn:
        "Get in touch with LUA Car Rental via WhatsApp, phone, or inquiry form for individual and corporate bookings.",
      keywords: "رقم لوا لتاجير السيارات, تواصل مع لوا, حجز واتساب سيارات",
      ogImage: SITE.assets.mapDark,
      noIndex: false,
    },
    privacy: {
      titleAr: "سياسة الخصوصية — حماية البيانات الشخصية",
      titleEn: "Privacy Policy — LUA Car Rental",
      descriptionAr:
        "سياسة الخصوصية لشركة لوا لتأجير السيارات وحماية البيانات وفق نظام حماية البيانات الشخصية السعودي PDPL.",
      descriptionEn:
        "How LUA Car Rental protects personal information in compliance with Saudi PDPL.",
      keywords: "سياسة الخصوصية لوا, PDPL السعودية",
      ogImage: "/images/site/service-flexible.webp",
      noIndex: false,
    },
    terms: {
      titleAr: "الشروط والأحكام — ضوابط الإيجار والتأمين",
      titleEn: "Terms & Conditions — LUA Car Rental",
      descriptionAr:
        "الشروط والأحكام المنظمة للحجز واستخدام المركبات والتأمين والإلغاء لدى لوا لتأجير السيارات.",
      descriptionEn:
        "Rental terms, eligibility, insurance, mileage, and cancellation policies at LUA Car Rental.",
      keywords: "شروط تاجير السيارات لوا, شروط واحكام",
      ogImage: "/images/site/service-flexible.webp",
      noIndex: false,
    },
  },
};

export function mergeSeoSettings(
  partial?: Partial<SeoSettingsData> | null
): SeoSettingsData {
  if (!partial) return DEFAULT_SEO;
  const pages = { ...DEFAULT_SEO.pages };
  if (partial.pages) {
    (Object.keys(DEFAULT_SEO.pages) as SeoPageKey[]).forEach((k) => {
      if (partial.pages?.[k]) {
        pages[k] = { ...DEFAULT_SEO.pages[k], ...partial.pages[k] };
      }
    });
  }
  return {
    global: { ...DEFAULT_SEO.global, ...partial.global },
    pages,
  };
}

export async function getServerSeoData(): Promise<{
  seo: SeoSettingsData;
  siteName: string;
  siteUrl: string;
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${API_BASE_URL}/bootstrap`, {
      signal: controller.signal,
      next: { revalidate: 60 },
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as Partial<BootstrapPayload>;
      const merged = mergeSeoSettings(json.seo);
      return {
        seo: merged,
        siteName: json.site?.name || SITE.name,
        siteUrl: merged.global.siteUrl || json.site?.url || SITE.url,
      };
    }
  } catch {
    // Graceful static fallback when Laravel isn't reachable during SSG/offline
  }

  return {
    seo: DEFAULT_SEO,
    siteName: SITE.name,
    siteUrl: DEFAULT_SEO.global.siteUrl,
  };
}

export async function buildPageMetadata(
  pageKey: SeoPageKey,
  pathname: string
): Promise<Metadata> {
  const { seo, siteName, siteUrl } = await getServerSeoData();
  const page = seo.pages[pageKey] ?? DEFAULT_SEO.pages.home;
  const allowIndex = seo.global.allowIndexing && !page.noIndex;
  const ogImg = page.ogImage || seo.global.ogImage || SITE.assets.hero;

  const keywords = page.keywords
    ? page.keywords
        .split(/[,،]/)
        .map((k) => k.trim())
        .filter(Boolean)
    : seo.global.defaultKeywords;

  const canonical = `${siteUrl.replace(/\/$/, "")}${
    pathname === "/" ? "" : pathname
  }`;

  return {
    title:
      pageKey === "home"
        ? { absolute: page.titleAr || seo.global.defaultTitle }
        : page.titleAr,
    description: page.descriptionAr || seo.global.defaultDescription,
    keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      locale: "ar_SA",
      url: canonical,
      siteName,
      title: page.titleAr || seo.global.defaultTitle,
      description: page.descriptionAr || seo.global.defaultDescription,
      images: [{ url: ogImg, width: 1200, height: 630, alt: page.titleAr }],
    },
    twitter: {
      card: "summary_large_image",
      site: seo.global.twitterHandle || undefined,
      title: page.titleAr || seo.global.defaultTitle,
      description: page.descriptionAr || seo.global.defaultDescription,
      images: [ogImg],
    },
    robots: {
      index: allowIndex,
      follow: allowIndex,
    },
  };
}

export function resolveAbsoluteUrl(siteUrl: string, pathOrUrl: string): string {
  if (!pathOrUrl) return siteUrl;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = siteUrl.replace(/\/$/, "");
  const clean = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${clean}`;
}

export function buildAutoRentalJsonLd(
  site: SiteConfig,
  seo: SeoSettingsData,
  cities: CityItem[]
) {
  const baseUrl = (seo.global.siteUrl || site.url || SITE.url).replace(
    /\/$/,
    ""
  );
  return {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: site.name,
    alternateName: site.englishName,
    description: seo.global.defaultDescription || site.description,
    url: baseUrl,
    logo: resolveAbsoluteUrl(baseUrl, site.assets.logoHorizontal),
    image: resolveAbsoluteUrl(baseUrl, seo.global.ogImage || site.assets.hero),
    telephone: `+${site.contact.whatsapp.replace(/[^\d]/g, "")}`,
    email: site.contact.email,
    priceRange: seo.global.priceRange || "SAR 380 - SAR 1,800",
    openingHours: seo.global.openingHours || "Mo-Su 08:00-23:00",
    address: {
      "@type": "PostalAddress",
      addressLocality: site.contact.hq || "Riyadh",
      addressCountry: "SA",
    },
    areaServed: cities.map((c) => ({
      "@type": "City",
      name: c.name,
    })),
    sameAs: site.social.map((s) => s.href).filter(Boolean),
  };
}

export function buildVehicleJsonLd(
  vehicle: Vehicle,
  reviewBundle: VehicleRatingBundle,
  siteUrl: string
) {
  const baseUrl = (siteUrl || SITE.url).replace(/\/$/, "");
  const canonical =
    vehicle.seo?.canonicalUrl || `${baseUrl}/fleet/${vehicle.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": ["Product", "Car"],
    name: vehicle.name,
    description: vehicle.seo?.metaDescriptionAr || vehicle.tagline,
    image: resolveAbsoluteUrl(baseUrl, vehicle.seo?.ogImage || vehicle.image),
    url: canonical,
    brand: {
      "@type": "Brand",
      name: vehicle.make,
    },
    model: vehicle.model,
    vehicleModelDate: String(vehicle.specs.year),
    seatingCapacity: vehicle.specs.seats,
    bodyType: vehicle.body,
    offers: {
      "@type": "Offer",
      priceCurrency: "SAR",
      price: vehicle.pricePerDay,
      availability:
        vehicle.availability === "available"
          ? "https://schema.org/InStock"
          : "https://schema.org/LimitedAvailability",
      url: `${baseUrl}/booking?vehicle=${vehicle.slug}`,
    },
    ...(reviewBundle.count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: reviewBundle.rating,
            reviewCount: reviewBundle.count,
            bestRating: 5,
            worstRating: 1,
          },
          review: reviewBundle.reviews.slice(0, 5).map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.author },
            reviewRating: {
              "@type": "Rating",
              ratingValue: r.rating,
              bestRating: 5,
            },
            reviewBody: r.comment,
          })),
        }
      : {}),
  };
}

export function buildFaqJsonLd(faqGroups: FaqGroup[]) {
  const mainEntity = faqGroups.flatMap((g) =>
    g.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    }))
  );

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity,
  };
}
