"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { BRANDS, CITIES, CORE_VALUES, SITE } from "@/data/site";
import { VEHICLES } from "@/data/vehicles";
import { SERVICES } from "@/data/services";
import { FAQ_GROUPS } from "@/data/faq";
import {
  PRIVACY_SECTIONS,
  PRIVACY_UPDATED,
  TERMS_SECTIONS,
  TERMS_UPDATED,
} from "@/data/legal";
import { VEHICLE_REVIEWS } from "@/data/reviews";
import {
  FAQ_GROUPS_EN,
  PRIVACY_SECTIONS_EN,
  SERVICES_EN,
  TERMS_SECTIONS_EN,
  VEHICLE_EN,
} from "@/data/translations";
import { fetchBootstrap } from "@/lib/api";
import type {
  BootstrapPayload,
  Brand,
  CityItem,
  CmsContent,
  FaqGroup,
  LegalCmsData,
  Service,
  ServiceEnTranslation,
  SiteConfig,
  Vehicle,
  VehicleEnTranslation,
  VehicleRatingBundle,
} from "@/types";

const DEFAULT_CMS: CmsContent = {
  hero: {
    eyebrow: "لوا لتأجير السيارات",
    eyebrowEn: "LUA Car Rental",
    titleLine1: "رحلتك تستحق",
    titleLine2: "الأفضل.",
    titleLine1En: "Your journey deserves",
    titleLine2En: "the finest.",
    subtitle: "تجربة تأجير تجمع الفخامة والراحة،\nأينما كانت وجهتك.",
    subtitleEn:
      "A rental experience uniting luxury and comfort,\nwherever your destination leads.",
    pills: [
      "تقسيط تابي وتمارا بدون فوائد",
      "استقبال مطارات 24/7",
      "توصيل السيارة لموقعك",
    ],
    pillsEn: [
      "Tabby & Tamara 0% Installments",
      "24/7 Airport Reception",
      "Doorstep Car Delivery",
    ],
  },
  about: {
    eyebrow: "من نحن",
    eyebrowEn: "About Us",
    titleLine1: "فخامة في الاختيار.",
    titleLine2: "راحة في كل التفاصيل.",
    titleLine1En: "Luxury in every choice.",
    titleLine2En: "Comfort in every detail.",
    text: "لوا لتأجير السيارات شركة متخصصة في تقديم حلول تأجير السيارات للأفراد والشركات والجهات الحكومية في المملكة العربية السعودية، بأسطول متنوع من السيارات الفاخرة والعائلية مع التركيز على الجودة والاحترافية وسهولة تجربة العميل.",
    textEn:
      "LUA Car Rental specializes in luxury and family car rental solutions for individuals, corporations, and government entities across the Kingdom of Saudi Arabia—delivering a diverse modern fleet with unmatched professionalism and ease.",
    visionTitle: "رؤيتنا",
    visionTitleEn: "Our Vision",
    visionText:
      "أن نكون الخيار الأول لتأجير السيارات الفاخرة والعائلية وحلول التنقل الاحترافية في المملكة العربية السعودية، عبر الجمع بين جودة الخدمة وسلاسة التجربة الرقمية والميدانية.",
    visionTextEn:
      "To be the premier choice for luxury and family car rentals and executive mobility in Saudi Arabia, uniting service excellence with effortless digital and on-ground experiences.",
    missionTitle: "رسالتنا",
    missionTitleEn: "Our Mission",
    missionText:
      "تمكين عملائنا من الأفراد والشركات والجهات الحكومية من الاستمتاع برحلات مريحة وآمنة، من خلال أسطول متجدد من أبرز العلامات التجارية العالمية، وفريق متخصص يعتني بأدق التفاصيل.",
    missionTextEn:
      "Empowering individuals, corporations, and government entities with comfortable, dependable journeys through an ever-refreshed fleet of leading global automotive brands.",
  },
  values: CORE_VALUES.map((v) => ({ ...v })),
  footer: {
    aboutText:
      "نقدّم تجربة تأجير سيارات فاخرة وعائلية بمعايير استثنائية للأفراد والشركات والجهات الحكومية في أنحاء المملكة.",
    aboutTextEn:
      "Luxury and family car rental solutions for individuals, businesses, and government entities across Saudi Arabia.",
    ctaBadge: "حجز فوري ومباشر",
    ctaBadgeEn: "Instant Reservation",
    ctaTitle: "رحلتك القادمة تبدأ مع لوا.",
    ctaTitleEn: "Your next journey starts with LUA.",
    ctaSubtitle:
      "سيارات فاخرة تصلك أينما كنت مع خيارات تقسيط تابي وتمارا.",
    ctaSubtitleEn:
      "Luxury vehicles delivered to your doorstep with Tabby & Tamara installments.",
  },
};

const DEFAULT_LEGAL: LegalCmsData = {
  termsUpdated: TERMS_UPDATED,
  termsUpdatedEn: "November 2026",
  terms: TERMS_SECTIONS,
  termsEn: TERMS_SECTIONS_EN,
  privacyUpdated: PRIVACY_UPDATED,
  privacyUpdatedEn: "November 2026",
  privacy: PRIVACY_SECTIONS,
  privacyEn: PRIVACY_SECTIONS_EN,
};

const DEFAULT_SITE: SiteConfig = {
  name: SITE.name,
  englishName: SITE.englishName,
  tagline: SITE.tagline,
  taglineEn: SITE.taglineEn,
  description: SITE.description,
  descriptionEn: SITE.descriptionEn,
  url: SITE.url,
  linktree: SITE.linktree,
  assets: { ...SITE.assets },
  contact: { ...SITE.contact },
  social: SITE.social.map((s) => ({ ...s })),
};

const DEFAULT_BOOTSTRAP: BootstrapPayload = {
  site: DEFAULT_SITE,
  cms: DEFAULT_CMS,
  vehicles: VEHICLES,
  vehiclesEn: VEHICLE_EN,
  services: SERVICES,
  servicesEn: SERVICES_EN,
  cities: CITIES,
  brands: BRANDS,
  faq: FAQ_GROUPS,
  faqEn: FAQ_GROUPS_EN,
  reviews: VEHICLE_REVIEWS,
  legal: DEFAULT_LEGAL,
};

interface SiteDataContextValue {
  site: SiteConfig;
  cms: CmsContent;
  vehicles: Vehicle[];
  vehiclesEn: Record<string, VehicleEnTranslation>;
  services: Service[];
  servicesEn: Record<string, ServiceEnTranslation>;
  cities: CityItem[];
  brands: Brand[];
  faq: FaqGroup[];
  faqEn: FaqGroup[];
  reviews: Record<string, VehicleRatingBundle>;
  legal: LegalCmsData;
  apiConnected: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  getVehicleReviews: (slug: string) => VehicleRatingBundle;
}

const SiteDataContext = createContext<SiteDataContextValue>({
  ...DEFAULT_BOOTSTRAP,
  apiConnected: false,
  loading: false,
  refresh: async () => {},
  getVehicleReviews: (slug: string) =>
    VEHICLE_REVIEWS[slug] ?? { rating: 4.9, count: 0, reviews: [] },
});

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<BootstrapPayload>(DEFAULT_BOOTSTRAP);
  const [apiConnected, setApiConnected] = useState(false);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const live = await fetchBootstrap();
      if (live && Array.isArray(live.vehicles)) {
        setData({
          site: {
            ...DEFAULT_SITE,
            ...live.site,
            assets: { ...DEFAULT_SITE.assets, ...live.site?.assets },
            contact: { ...DEFAULT_SITE.contact, ...live.site?.contact },
            social: live.site?.social?.length
              ? live.site.social
              : DEFAULT_SITE.social,
          },
          cms: {
            hero: { ...DEFAULT_CMS.hero, ...live.cms?.hero },
            about: { ...DEFAULT_CMS.about, ...live.cms?.about },
            values: live.cms?.values?.length
              ? live.cms.values
              : DEFAULT_CMS.values,
            footer: { ...DEFAULT_CMS.footer, ...live.cms?.footer },
          },
          vehicles: live.vehicles.length ? live.vehicles : DEFAULT_BOOTSTRAP.vehicles,
          vehiclesEn: {
            ...DEFAULT_BOOTSTRAP.vehiclesEn,
            ...live.vehiclesEn,
          },
          services: live.services?.length
            ? live.services
            : DEFAULT_BOOTSTRAP.services,
          servicesEn: {
            ...DEFAULT_BOOTSTRAP.servicesEn,
            ...live.servicesEn,
          },
          cities: live.cities?.length ? live.cities : DEFAULT_BOOTSTRAP.cities,
          brands: live.brands?.length ? live.brands : DEFAULT_BOOTSTRAP.brands,
          faq: live.faq?.length ? live.faq : DEFAULT_BOOTSTRAP.faq,
          faqEn: live.faqEn?.length ? live.faqEn : DEFAULT_BOOTSTRAP.faqEn,
          reviews: live.reviews ?? DEFAULT_BOOTSTRAP.reviews,
          legal: { ...DEFAULT_LEGAL, ...live.legal },
        });
        setApiConnected(true);
      }
    } catch {
      setApiConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const getVehicleReviews = useCallback(
    (slug: string): VehicleRatingBundle => {
      return (
        data.reviews[slug] ??
        VEHICLE_REVIEWS[slug] ?? {
          rating: 4.9,
          count: 0,
          reviews: [],
        }
      );
    },
    [data.reviews]
  );

  const value = useMemo<SiteDataContextValue>(
    () => ({
      ...data,
      apiConnected,
      loading,
      refresh,
      getVehicleReviews,
    }),
    [data, apiConnected, loading, refresh, getVehicleReviews]
  );

  return (
    <SiteDataContext.Provider value={value}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
