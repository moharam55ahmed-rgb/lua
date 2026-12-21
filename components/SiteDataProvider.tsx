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
import { DEFAULT_SEO, mergeSeoSettings } from "@/lib/seo";
import type {
  AboutPageCmsData,
  BookingPricingConfig,
  BootstrapPayload,
  Brand,
  CityItem,
  CmsContent,
  ContactPageCmsData,
  FaqGroup,
  LegalCmsData,
  PublicPaymentGateway,
  SeoSettingsData,
  Service,
  ServiceEnTranslation,
  ServicesPageCmsData,
  SiteConfig,
  Vehicle,
  VehicleEnTranslation,
  VehicleRatingBundle,
} from "@/types";

const DEFAULT_ABOUT_PAGE: AboutPageCmsData = {
  heroEyebrow: "من نحن",
  heroEyebrowEn: "About Us",
  heroTitle: "قصة لوا في عالم التنقّل الفاخر.",
  heroTitleEn: "The LUA Story in Luxury Mobility.",
  heroDescription:
    "شركة سعودية متخصصة ترتقي بمعايير تأجير السيارات للأفراد والشركات والجهات الحكومية — بدقة المواعيد وحداثة الأسطول وشفافية التجربة.",
  heroDescriptionEn:
    "A Saudi mobility brand elevating car rental standards for individuals, corporations, and government entities through punctuality, modern luxury vehicles, and transparency.",
  heroImage: "/images/site/corporate.webp",
  highlights: [
    {
      target: 6,
      suffix: " مدن",
      suffixEn: " Cities",
      label: "تغطية في أبرز مدن ومطارات المملكة",
      labelEn: "Coverage across major Saudi cities & airports",
    },
    {
      target: 24,
      suffix: "/7",
      suffixEn: "/7",
      label: "دعم متواصل لخدمة المطار والطوارئ",
      labelEn: "Round-the-clock airport & roadside support",
    },
    {
      target: 100,
      suffix: "%",
      suffixEn: "%",
      label: "أسطول حديث ومفحوص قبل كل تسليم",
      labelEn: "Modern fleet inspected before every handover",
    },
    {
      target: 3,
      suffix: " قطاعات",
      suffixEn: " Sectors",
      label: "الأفراد، الشركات، والجهات الحكومية",
      labelEn: "Individuals, Corporate, and Government",
    },
  ],
  pillars: [
    {
      id: "inspection",
      title: "فحص وتعقيم شامل",
      titleEn: "Full Inspection & Sanitization",
      text: "تخضع كل مركبة لفحص فني دقيق وتعقيم كامل قبل كل عملية تسليم لضمان أعلى مستويات السلامة والراحة.",
      textEn:
        "Every vehicle undergoes a strict technical inspection and thorough sanitization prior to every handover.",
    },
    {
      id: "punctual",
      title: "الالتزام بالمواعيد",
      titleEn: "Punctual Delivery",
      text: "سواء في خدمة المطار أو توصيل السيارة إلى موقعك، نلتزم بالوصول في الموعد المحدد دون تأخير.",
      textEn:
        "Whether for airport arrivals or doorstep deliveries, we arrive right on schedule.",
    },
    {
      id: "corporate",
      title: "خبرة في قطاع الأعمال",
      titleEn: "Corporate & Government Expertise",
      text: "نوفر حلولًا مخصصة للوفود والمؤتمرات والشركات والجهات الحكومية مع إدارة مرنة للعقود والفواتير.",
      textEn:
        "Tailored fleet solutions for delegations, summits, corporations, and government entities.",
    },
  ],
  citiesEyebrow: "مدن الخدمة",
  citiesEyebrowEn: "Service Cities",
  citiesTitle: "نتواجد في أبرز مدن المملكة.",
  citiesTitleEn: "Present across Saudi Arabia's key cities.",
};

const DEFAULT_CONTACT_PAGE: ContactPageCmsData = {
  heroEyebrow: "تواصل معنا",
  heroEyebrowEn: "Contact Us",
  heroTitle: "فريقنا جاهز لخدمتك في كل وقت.",
  heroTitleEn: "Our team is ready to assist you.",
  heroDescription:
    "سواء كان لديك استفسار عن توفر سيارة، خدمة المطار، أو عقود الشركات والجهات الحكومية — يسعدنا تواصلك معنا.",
  heroDescriptionEn:
    "Whether you have a question about availability, airport transfers, or corporate contracts—we're here to help.",
  heroImage: "/images/site/map-dark.webp",
  channelsEyebrow: "قنوات التواصل",
  channelsEyebrowEn: "Direct Channels",
  channelsTitle: "تواصل مباشر وسريع",
  channelsTitleEn: "Fast & Direct Support",
  formTitle: "أرسل رسالتك",
  formTitleEn: "Send Your Message",
  formSubtitle: "املأ النموذج التالي وسيتواصل معك المختص في أسرع وقت.",
  formSubtitleEn:
    "Fill out the form below and our specialist will contact you promptly.",
};

const DEFAULT_SERVICES_PAGE: ServicesPageCmsData = {
  heroEyebrow: "خدماتنا",
  heroEyebrowEn: "Our Services",
  heroTitle: "خدمات صُممت لراحتك.",
  heroTitleEn: "Services designed for your comfort.",
  heroDescription:
    "من الاستقبال الفوري في المطار إلى السائق المحترف وتوصيل السيارة لباب موقعك — كل تفصيلة في لوا مصممة لتجعل تنقلاتك أسهل وأرقى.",
  heroDescriptionEn:
    "From VIP airport reception to professional chauffeurs and doorstep delivery—every detail at LUA is crafted for effortless mobility.",
  heroImage: "/images/site/service-airport.webp",
  citiesEyebrow: "مدن الخدمة",
  citiesEyebrowEn: "Service Cities",
  citiesTitle: "أقرب إليك، أينما كانت وجهتك.",
  citiesTitleEn: "Closer to you, wherever you go.",
  citiesText:
    "نقدّم خدمات لوا لتأجير السيارات في عدد من أبرز مدن ومطارات المملكة، لنكون دائمًا بالقرب منك.",
  citiesTextEn:
    "We provide LUA Car Rental services across major Saudi cities and airports so we are always within reach.",
  citiesHint: "اختر مدينتك للانتقال مباشرة إلى صفحة الحجز.",
  citiesHintEn: "Select a city to start booking right away.",
};

const DEFAULT_PAYMENTS: PublicPaymentGateway[] = [
  {
    id: "tabby",
    enabled: true,
    mode: "sandbox",
    publicKey: "",
    labelAr: "تقسيط عبر تابي (Tabby)",
    labelEn: "Installments via Tabby",
    subAr: "4 دفعات شهرية بدون فوائد",
    subEn: "4 interest-free monthly payments",
    badge: "tabby",
    installments: true,
  },
  {
    id: "tamara",
    enabled: true,
    mode: "sandbox",
    publicKey: "",
    labelAr: "تقسيط عبر تمارا (Tamara)",
    labelEn: "Installments via Tamara",
    subAr: "قسّم المبلغ على 4 دفعات ميسّرة",
    subEn: "Split into 4 easy payments",
    badge: "tamara",
    installments: true,
  },
  {
    id: "tap",
    enabled: true,
    mode: "sandbox",
    publicKey: "",
    labelAr: "الدفع الإلكتروني عبر تاب (Tap)",
    labelEn: "Online Payment via Tap",
    subAr: "مدى • فيزا • ماستركارد • Apple Pay",
    subEn: "Mada • Visa • Mastercard • Apple Pay",
    badge: "Tap",
    installments: false,
  },
  {
    id: "moyasar",
    enabled: true,
    mode: "sandbox",
    publicKey: "",
    labelAr: "الدفع الإلكتروني عبر ميسر (Moyasar)",
    labelEn: "Online Payment via Moyasar",
    subAr: "مدى • فيزا • ماستركارد • Apple Pay",
    subEn: "Mada • Visa • Mastercard • Apple Pay",
    badge: "Moyasar",
    installments: false,
  },
];

const DEFAULT_BOOKING_PRICING: BookingPricingConfig = {
  vatEnabled: true,
  vatRate: 15,
  vatLabelAr: "ضريبة القيمة المضافة",
  vatLabelEn: "VAT",
  differentCityFee: 350,
  addons: [
    {
      id: "chauffeur",
      label: "سائق محترف",
      labelEn: "Professional Chauffeur",
      desc: "سائق بزي رسمي طوال مدة الحجز",
      descEn: "Uniformed chauffeur throughout your booking",
      price: 450,
      flat: false,
      enabled: true,
    },
    {
      id: "fullInsurance",
      label: "تغطية تأمينية شاملة",
      labelEn: "Full Comprehensive Insurance",
      desc: "حماية إضافية وتقليل نسبة التحمل",
      descEn: "Extra protection and reduced deductible",
      price: 120,
      flat: false,
      enabled: true,
    },
    {
      id: "airportMeet",
      label: "استقبال وتوصيل المطار VIP",
      labelEn: "VIP Airport Meet & Greet",
      desc: "استقبال من صالة الوصول مع المساعدة في الأمتعة",
      descEn: "Arrival hall reception with luggage assistance",
      price: 250,
      flat: true,
      enabled: true,
    },
    {
      id: "gps",
      label: "نظام ملاحة GPS",
      labelEn: "GPS Navigation",
      desc: "نظام ملاحة محدّث لمدن المملكة",
      descEn: "Built-in KSA navigation",
      price: 35,
      flat: false,
      enabled: false,
    },
    {
      id: "childSeat",
      label: "مقعد أطفال آمن",
      labelEn: "Child Safety Seat",
      desc: "مقعد أطفال معتمد ومثبت مسبقًا",
      descEn: "Certified child seat pre-installed",
      price: 45,
      flat: false,
      enabled: false,
    },
  ],
};

export { DEFAULT_BOOKING_PRICING };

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
  aboutPage: DEFAULT_ABOUT_PAGE,
  contactPage: DEFAULT_CONTACT_PAGE,
  servicesPage: DEFAULT_SERVICES_PAGE,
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
  assets: { ...SITE.assets, heroSlides: [] },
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
  payments: DEFAULT_PAYMENTS,
  seo: DEFAULT_SEO,
  bookingPricing: DEFAULT_BOOKING_PRICING,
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
  payments: PublicPaymentGateway[];
  seo: SeoSettingsData;
  bookingPricing: BookingPricingConfig;
  apiConnected: boolean;
  initialLoaded: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  getVehicleReviews: (slug: string) => VehicleRatingBundle;
}

const SiteDataContext = createContext<SiteDataContextValue>({
  ...DEFAULT_BOOTSTRAP,
  bookingPricing: DEFAULT_BOOKING_PRICING,
  apiConnected: false,
  initialLoaded: false,
  loading: false,
  refresh: async () => {},
  getVehicleReviews: (slug: string) =>
    VEHICLE_REVIEWS[slug] ?? { rating: 4.9, count: 0, reviews: [] },
});

function mergeBootstrapPayload(
  live?: Partial<BootstrapPayload> | null
): BootstrapPayload {
  if (!live || !Array.isArray(live.vehicles)) {
    return DEFAULT_BOOTSTRAP;
  }

  return {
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
      values: live.cms?.values?.length ? live.cms.values : DEFAULT_CMS.values,
      footer: { ...DEFAULT_CMS.footer, ...live.cms?.footer },
      aboutPage: { ...DEFAULT_ABOUT_PAGE, ...live.cms?.aboutPage },
      contactPage: { ...DEFAULT_CONTACT_PAGE, ...live.cms?.contactPage },
      servicesPage: { ...DEFAULT_SERVICES_PAGE, ...live.cms?.servicesPage },
    },
    vehicles: live.vehicles.length ? live.vehicles : DEFAULT_BOOTSTRAP.vehicles,
    vehiclesEn: {
      ...DEFAULT_BOOTSTRAP.vehiclesEn,
      ...live.vehiclesEn,
    },
    services: live.services?.length ? live.services : DEFAULT_BOOTSTRAP.services,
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
    payments: live.payments?.length ? live.payments : DEFAULT_PAYMENTS,
    seo: mergeSeoSettings(live.seo),
    bookingPricing: {
      ...DEFAULT_BOOKING_PRICING,
      ...live.bookingPricing,
      addons:
        Array.isArray(live.bookingPricing?.addons) &&
        live.bookingPricing.addons.length > 0
          ? live.bookingPricing.addons
          : DEFAULT_BOOKING_PRICING.addons,
    },
  };
}

export function SiteDataProvider({
  children,
  initialData,
}: {
  children: ReactNode;
  initialData?: Partial<BootstrapPayload> | null;
}) {
  const hasInitialLive = Boolean(
    initialData && Array.isArray(initialData.vehicles)
  );
  const [data, setData] = useState<BootstrapPayload>(() =>
    mergeBootstrapPayload(initialData)
  );
  const [apiConnected, setApiConnected] = useState(hasInitialLive);
  const [initialLoaded, setInitialLoaded] = useState(hasInitialLive);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const live = await fetchBootstrap();
      if (live && Array.isArray(live.vehicles)) {
        setData(mergeBootstrapPayload(live));
        setApiConnected(true);
      }
    } catch {
      setApiConnected(false);
    } finally {
      setLoading(false);
      setInitialLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!hasInitialLive) {
      void refresh();
    }
  }, [hasInitialLive, refresh]);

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
      bookingPricing: data.bookingPricing ?? DEFAULT_BOOKING_PRICING,
      apiConnected,
      initialLoaded,
      loading,
      refresh,
      getVehicleReviews,
    }),
    [data, apiConnected, initialLoaded, loading, refresh, getVehicleReviews]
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
