import type { Brand, City, FleetCategory } from "@/types";

export const SITE = {
  name: "لوا لتأجير السيارات",
  englishName: "LUA Car Rental",
  tagline: "شريكك في كل وجهة.",
  taglineEn: "Your partner at every destination.",
  description:
    "لوا لتأجير السيارات — حلول تأجير السيارات الفاخرة والعائلية للأفراد والشركات والجهات الحكومية في المملكة العربية السعودية.",
  descriptionEn:
    "LUA Car Rental — Luxury and family car rental solutions for individuals, businesses, and government entities across Saudi Arabia.",
  url: "https://lua.sa",
  linktree: "https://linktr.ee/luacar",
  assets: {
    logoHorizontal: "/images/brand/logo-horizontal.webp",
    logoSymbol: "/images/brand/logo-symbol.webp",
    hero: "/images/site/hero.webp",
    about: "/images/site/about.webp",
    mapDark: "/images/site/map-dark.webp",
    corporate: "/images/site/corporate.webp",
  },
  contact: {
    whatsapp: "966920019209",
    phoneDisplay: "+966 9200 19209",
    phoneHref: "tel:+966920019209",
    email: "info@lua.sa",
    hours: "يوميًا من 8:00 صباحًا حتى 11:00 مساءً — ودعم المطار على مدار الساعة",
    hoursEn: "Daily from 8:00 AM to 11:00 PM — 24/7 airport support",
    hq: "طريق الدمام الفرعي، حي غرناطة، الرياض 13242، السعودية",
    hqEn: "Dammam Branch Rd, Ghirnatah, Riyadh 13242, Saudi Arabia",
  },
  social: [
    {
      id: "instagram",
      name: "إنستغرام",
      nameEn: "Instagram",
      href: "https://instagram.com/luacar2030",
    },
    {
      id: "tiktok",
      name: "تيك توك",
      nameEn: "TikTok",
      href: "https://tiktok.com/@luacar2030",
    },
    {
      id: "x",
      name: "X",
      nameEn: "X",
      href: "https://x.com/luacar2030",
    },
    {
      id: "whatsapp",
      name: "واتساب",
      nameEn: "WhatsApp",
      href: "https://api.whatsapp.com/send?phone=966920019209",
    },
    {
      id: "snapchat",
      name: "سناب شات",
      nameEn: "Snapchat",
      href: "https://www.snapchat.com/@lua.cars",
    },
    {
      id: "linkedin",
      name: "لينكدإن",
      nameEn: "LinkedIn",
      href: "https://www.linkedin.com/in/lua-car-rebtal-9b9296434/",
    },
  ],
} as const;

export const NAV_ITEMS = [
  { href: "/", label: "الرئيسية", labelEn: "Home" },
  { href: "/about", label: "من نحن", labelEn: "About Us" },
  { href: "/fleet", label: "أسطولنا", labelEn: "Our Fleet" },
  { href: "/services", label: "خدماتنا", labelEn: "Services" },
  { href: "/faq", label: "الأسئلة الشائعة", labelEn: "FAQ" },
  { href: "/contact", label: "تواصل معنا", labelEn: "Contact" },
] as const;

export const CITIES: (City & {
  nameEn: string;
  regionEn: string;
  locationsEn: string[];
})[] = [
  {
    id: "riyadh",
    name: "الرياض",
    nameEn: "Riyadh",
    region: "المنطقة الوسطى",
    regionEn: "Central Region",
    locations: [
      "مطار الملك خالد الدولي",
      "حي العليا — المقر الرئيسي",
      "مركز الملك عبدالله المالي (كافد)",
      "فرع الفلاح",
      "فرع غرناطة",
      "توصيل إلى الموقع داخل الرياض",
    ],
    locationsEn: [
      "King Khalid International Airport",
      "Al Olaya — Head Office",
      "King Abdullah Financial District (KAFD)",
      "Al-Falah Branch",
      "Ghirnatah Branch",
      "Doorstep Delivery in Riyadh",
    ],
  },
  {
    id: "dammam",
    name: "الدمام",
    nameEn: "Dammam",
    region: "المنطقة الشرقية",
    regionEn: "Eastern Province",
    locations: [
      "مطار الملك فهد الدولي",
      "كورنيش الدمام والخبر",
      "الظهران — منطقة الأعمال",
      "توصيل إلى الموقع في الشرقية",
    ],
    locationsEn: [
      "King Fahd International Airport",
      "Dammam & Al Khobar Corniche",
      "Dhahran Business District",
      "Doorstep Delivery in Eastern Province",
    ],
  },
  {
    id: "madinah",
    name: "المدينة المنورة",
    nameEn: "Madinah",
    region: "منطقة المدينة المنورة",
    regionEn: "Madinah Region",
    locations: [
      "مطار الأمير محمد بن عبدالعزيز الدولي",
      "المنطقة المركزية",
      "محطة قطار الحرمين",
      "توصيل إلى الفندق أو الموقع",
    ],
    locationsEn: [
      "Prince Mohammad Bin Abdulaziz Airport",
      "Central Area",
      "Haramain High-Speed Rail Station",
      "Hotel or Location Delivery",
    ],
  },
  {
    id: "jeddah",
    name: "جدة",
    nameEn: "Jeddah",
    region: "منطقة مكة المكرمة",
    regionEn: "Makkah Region",
    locations: [
      "مطار الملك عبدالعزيز الدولي (الصالة الجديدة)",
      "طريق الملك عبدالعزيز — الشاطئ",
      "حي الروضة والتحلية",
      "توصيل إلى الموقع داخل جدة",
    ],
    locationsEn: [
      "King Abdulaziz International Airport (Terminal 1)",
      "King Abdulaziz Rd — Al Shati",
      "Al Rawdah & Tahlia District",
      "Doorstep Delivery in Jeddah",
    ],
  },
  {
    id: "alula",
    name: "العلا",
    nameEn: "AlUla",
    region: "منطقة المدينة المنورة",
    regionEn: "Madinah Region",
    locations: [
      "مطار العلا الدولي",
      "المنتجعات الفاخرة في العلا",
      "البلدة القديمة ومرايا",
      "توصيل إلى مقر الإقامة",
    ],
    locationsEn: [
      "AlUla International Airport",
      "Luxury Resorts in AlUla",
      "Old Town & Maraya",
      "Delivery to Accommodation",
    ],
  },
  {
    id: "makkah",
    name: "مكة المكرمة",
    nameEn: "Makkah",
    region: "منطقة مكة المكرمة",
    regionEn: "Makkah Region",
    locations: [
      "المنطقة المركزية — الفنادق المحيطة بالحرم",
      "محطة قطار الحرمين",
      "حي العزيزية والنسيم",
      "توصيل إلى الفندق أو الموقع",
    ],
    locationsEn: [
      "Central Area — Haram Hotels",
      "Haramain High-Speed Rail Station",
      "Al Aziziyah & Al Naseem",
      "Hotel or Location Delivery",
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
  {
    name: "Rolls-Royce",
    logo: "/images/brands/rollsroyce.svg",
    height: 26,
    width: 64,
    intrinsicHeight: 64,
  },
  {
    name: "Bentley",
    logo: "/images/brands/bentley.svg",
    height: 28,
    width: 96,
    intrinsicHeight: 64,
  },
  {
    name: "Land Rover",
    logo: "/images/brands/landrover.svg",
    height: 30,
    width: 96,
    intrinsicHeight: 64,
  },
  {
    name: "Porsche",
    logo: "/images/brands/porsche.svg",
    height: 28,
    width: 64,
    intrinsicHeight: 64,
  },
  {
    name: "Audi",
    logo: "/images/brands/audi.svg",
    height: 28,
    width: 96,
    intrinsicHeight: 64,
  },
  {
    name: "Cadillac",
    logo: "/images/brands/cadillac.svg",
    height: 26,
    width: 64,
    intrinsicHeight: 64,
  },
  {
    name: "Toyota",
    logo: "/images/brands/toyota.svg",
    height: 26,
    width: 64,
    intrinsicHeight: 64,
  },
  {
    name: "Nissan",
    logo: "/images/brands/nissan.svg",
    height: 26,
    width: 64,
    intrinsicHeight: 64,
  },
  {
    name: "Hyundai",
    logo: "/images/brands/hyundai.svg",
    height: 24,
    width: 64,
    intrinsicHeight: 64,
  },
  {
    name: "Kia",
    logo: "/images/brands/kia.svg",
    height: 22,
    width: 96,
    intrinsicHeight: 64,
  },
];

export const FLEET_CATEGORIES: (FleetCategory & { labelEn: string })[] = [
  { id: "all", label: "الكل", labelEn: "All" },
  { id: "business", label: "درجة الأعمال", labelEn: "Business Class" },
  { id: "first", label: "الدرجة الأولى", labelEn: "First Class" },
  { id: "suv", label: "الدفع الرباعي", labelEn: "SUV" },
  { id: "comfort", label: "الراحة", labelEn: "Comfort" },
  { id: "minivan", label: "الميني فان", labelEn: "Minivan" },
];

export const CORE_VALUES = [
  {
    id: "quality",
    title: "الجودة",
    titleEn: "Quality",
    text: "نحرص على تقديم سيارات وخدمات بمعايير عالية تضمن تجربة تليق بعملائنا.",
    textEn:
      "We maintain the highest fleet and service standards to deliver an experience worthy of our clients.",
  },
  {
    id: "transparency",
    title: "الشفافية",
    titleEn: "Transparency",
    text: "نبني علاقتنا مع عملائنا على الوضوح والمصداقية في جميع مراحل تجربة التأجير.",
    textEn:
      "We build lasting trust through clear pricing and honest communication at every step.",
  },
  {
    id: "innovation",
    title: "الابتكار",
    titleEn: "Innovation",
    text: "نواكب التطور ونبحث باستمرار عن حلول حديثة تجعل تجربة التأجير أكثر سهولة ومرونة.",
    textEn:
      "We continuously adopt modern mobility solutions to make renting effortless and flexible.",
  },
] as const;
