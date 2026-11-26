import type { Brand, City, FleetCategory } from "@/types";

export const SITE = {
  name: "لوا لتأجير السيارات",
  englishName: "LUA Car Rental",
  tagline: "شريكك في كل وجهة.",
  description:
    "لوا لتأجير السيارات — حلول تأجير السيارات الفاخرة والعائلية للأفراد والشركات والجهات الحكومية في المملكة العربية السعودية.",
  url: "https://luacar.sa",
  assets: {
    logoHorizontal: "/images/brand/logo-horizontal.webp",
    logoSymbol: "/images/brand/logo-symbol.webp",
    hero: "/images/site/hero.webp",
    about: "/images/site/about.webp",
    mapDark: "/images/site/map-dark.webp",
    corporate: "/images/site/corporate.webp",
  },
  contact: {
    whatsapp: "966565039999",
    phoneDisplay: "+966 56 503 9999",
    phoneHref: "tel:+966565039999",
    email: "reservations@luacar.sa",
    hours: "يوميًا من 8:00 صباحًا حتى 11:00 مساءً — ودعم المطار على مدار الساعة",
    hq: "الرياض، المملكة العربية السعودية",
  },
  social: [
    {
      id: "instagram",
      name: "إنستغرام",
      href: "https://instagram.com/luacar2030",
    },
    {
      id: "x",
      name: "X",
      href: "https://x.com/luacar2030",
    },
    {
      id: "linkedin",
      name: "لينكدإن",
      href: "https://www.linkedin.com/in/lua-car-rebtal-9b9296434/",
    },
    {
      id: "tiktok",
      name: "تيك توك",
      href: "https://tiktok.com/@luacar2030",
    },
  ],
} as const;

export const NAV_ITEMS = [
  { href: "/", label: "الرئيسية" },
  { href: "/about", label: "من نحن" },
  { href: "/fleet", label: "أسطولنا" },
  { href: "/services", label: "خدماتنا" },
  { href: "/faq", label: "الأسئلة الشائعة" },
  { href: "/contact", label: "تواصل معنا" },
] as const;

export const CITIES: City[] = [
  {
    id: "riyadh",
    name: "الرياض",
    region: "المنطقة الوسطى",
    locations: [
      "مطار الملك خالد الدولي",
      "حي العليا — المقر الرئيسي",
      "مركز الملك عبدالله المالي (كافد)",
      "توصيل إلى الموقع داخل الرياض",
    ],
  },
  {
    id: "dammam",
    name: "الدمام",
    region: "المنطقة الشرقية",
    locations: [
      "مطار الملك فهد الدولي",
      "كورنيش الدمام والخبر",
      "الظهران — منطقة الأعمال",
      "توصيل إلى الموقع في الشرقية",
    ],
  },
  {
    id: "madinah",
    name: "المدينة المنورة",
    region: "منطقة المدينة المنورة",
    locations: [
      "مطار الأمير محمد بن عبدالعزيز الدولي",
      "المنطقة المركزية",
      "محطة قطار الحرمين",
      "توصيل إلى الفندق أو الموقع",
    ],
  },
  {
    id: "jeddah",
    name: "جدة",
    region: "منطقة مكة المكرمة",
    locations: [
      "مطار الملك عبدالعزيز الدولي (الصالة الجديدة)",
      "طريق الملك عبدالعزيز — الشاطئ",
      "حي الروضة والتحلية",
      "توصيل إلى الموقع داخل جدة",
    ],
  },
  {
    id: "alula",
    name: "العلا",
    region: "منطقة المدينة المنورة",
    locations: [
      "مطار العلا الدولي",
      "المنتجعات الفاخرة في العلا",
      "البلدة القديمة ومرايا",
      "توصيل إلى مقر الإقامة",
    ],
  },
  {
    id: "makkah",
    name: "مكة المكرمة",
    region: "منطقة مكة المكرمة",
    locations: [
      "المنطقة المركزية — الفنادق المحيطة بالحرم",
      "محطة قطار الحرمين",
      "حي العزيزية والنسيم",
      "توصيل إلى الفندق أو الموقع",
    ],
  },
];

export const BRANDS: Brand[] = [
  {
    name: "Mercedes-Benz",
    logo: "/images/brands/mercedes-benz.png",
    height: 42,
    width: 1536,
    intrinsicHeight: 1024,
  },
  {
    name: "BMW",
    logo: "/images/brands/bmw.png",
    height: 40,
    width: 1289,
    intrinsicHeight: 1221,
  },
  {
    name: "Lexus",
    logo: "/images/brands/lexus.png",
    height: 38,
    width: 1774,
    intrinsicHeight: 887,
  },
  {
    name: "GMC",
    logo: "/images/brands/gmc.png",
    height: 22,
    width: 2172,
    intrinsicHeight: 724,
  },
  {
    name: "Chevrolet",
    logo: "/images/brands/chevrolet.png",
    height: 36,
    width: 1774,
    intrinsicHeight: 887,
  },
  {
    name: "Ford",
    logo: "/images/brands/ford.png",
    height: 32,
    width: 1774,
    intrinsicHeight: 887,
  },
];

export const FLEET_CATEGORIES: FleetCategory[] = [
  { id: "all", label: "الكل" },
  { id: "business", label: "درجة الأعمال" },
  { id: "first", label: "الدرجة الأولى" },
  { id: "suv", label: "الدفع الرباعي" },
  { id: "comfort", label: "الراحة" },
  { id: "minivan", label: "الميني فان" },
];

export const CORE_VALUES = [
  {
    id: "quality",
    title: "الجودة",
    text: "نحرص على تقديم سيارات وخدمات بمعايير عالية تضمن تجربة تليق بعملائنا.",
  },
  {
    id: "transparency",
    title: "الشفافية",
    text: "نبني علاقتنا مع عملائنا على الوضوح والمصداقية في جميع مراحل تجربة التأجير.",
  },
  {
    id: "innovation",
    title: "الابتكار",
    text: "نواكب التطور ونبحث باستمرار عن حلول حديثة تجعل تجربة التأجير أكثر سهولة ومرونة.",
  },
] as const;
