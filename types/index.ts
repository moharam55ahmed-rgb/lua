export type FleetCategoryId = "business" | "first" | "suv" | "comfort" | "minivan";

export type Availability = "available" | "limited" | "on-request";

export interface FleetCategory {
  id: FleetCategoryId | "all";
  label: string;
}

export interface VehicleSpecs {
  year: number;
  seats: number;
  doors: number;
  luggage: number;
  transmission: string;
  fuel: string;
  engine: string;
  power: string;
  drive: string;
}

export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  /** Studio shots sit on a light card with multiply blending; lifestyle shots fill the frame. */
  kind: "studio" | "scene";
}

export interface VehicleReview {
  id: string;
  author: string;
  authorEn: string;
  city: string;
  cityEn: string;
  rating: number;
  date: string;
  dateEn: string;
  comment: string;
  commentEn: string;
  verified?: boolean;
  isApproved?: boolean;
  vehicleId?: number;
}

export interface VehicleShowcase360 {
  sketchfabUid?: string;
  videoUrl?: string;
  displayMode?: "photos" | "video" | "3d";
  front?: string;
  front34?: string;
  side?: string;
  rear34?: string;
  rear?: string;
  doorsOpen?: string;
  interior?: string;
}

export interface VehicleSeoData {
  metaTitleAr?: string;
  metaTitleEn?: string;
  metaDescriptionAr?: string;
  metaDescriptionEn?: string;
  keywords?: string;
  ogImage?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
}

export interface VehicleColorOption {
  id: string;
  name: string;
  nameEn: string;
  hex: string;
  image: string;
}

export interface Vehicle {
  id?: number;
  slug: string;
  name: string;
  make: string;
  model: string;
  category: FleetCategoryId;
  body: string;
  image: string;
  alt: string;
  tagline: string;
  description: string[];
  pricePerDay: number;
  pricePerWeek: number;
  pricePerMonth: number;
  deposit: number;
  dailyKm: number;
  minAge: number;
  availability: Availability;
  specs: VehicleSpecs;
  features: string[];
  gallery: GalleryImage[];
  colors?: VehicleColorOption[];
  chauffeurAvailable: boolean;
  frames360?: string[];
  showcase360?: VehicleShowcase360;
  seo?: VehicleSeoData | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface Service {
  id: string;
  dbId?: number;
  title: string;
  summary: string;
  details: string[];
  includes: string[];
  steps: { title: string; text: string }[];
  image: string;
  alt: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface City {
  dbId?: number;
  id: string;
  name: string;
  nameEn?: string;
  region: string;
  regionEn?: string;
  locations: string[];
  locationsEn?: string[];
  sortOrder?: number;
  isActive?: boolean;
}

export interface CityItem extends City {
  nameEn: string;
  regionEn: string;
  locationsEn: string[];
}

export interface Brand {
  id?: number;
  name: string;
  logo: string;
  height: number;
  width: number;
  intrinsicHeight: number;
  sortOrder?: number;
  isActive?: boolean;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqGroup {
  dbId?: number;
  id: string;
  title: string;
  items: FaqItem[];
  sortOrder?: number;
  isActive?: boolean;
}

export interface LegalSection {
  id: string;
  title: string;
  paragraphs?: string[];
  list?: string[];
}

export interface SiteSocialLink {
  id: string;
  name: string;
  nameEn: string;
  href: string;
}

export interface SiteAssets {
  logoHorizontal: string;
  logoSymbol: string;
  hero: string;
  heroSlides?: string[];
  about: string;
  mapDark: string;
  corporate: string;
}

export interface SiteContact {
  whatsapp: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  hours: string;
  hoursEn: string;
  hq: string;
  hqEn: string;
}

export interface SiteConfig {
  name: string;
  englishName: string;
  tagline: string;
  taglineEn: string;
  description: string;
  descriptionEn: string;
  url: string;
  linktree: string;
  assets: SiteAssets;
  contact: SiteContact;
  social: SiteSocialLink[];
}

export interface HeroCmsData {
  eyebrow: string;
  eyebrowEn: string;
  titleLine1: string;
  titleLine2: string;
  titleLine1En: string;
  titleLine2En: string;
  subtitle: string;
  subtitleEn: string;
  pills: string[];
  pillsEn: string[];
}

export interface AboutCmsData {
  eyebrow: string;
  eyebrowEn: string;
  titleLine1: string;
  titleLine2: string;
  titleLine1En: string;
  titleLine2En: string;
  text: string;
  textEn: string;
  visionTitle: string;
  visionTitleEn: string;
  visionText: string;
  visionTextEn: string;
  missionTitle: string;
  missionTitleEn: string;
  missionText: string;
  missionTextEn: string;
}

export interface CoreValueItem {
  id: string;
  title: string;
  titleEn: string;
  text: string;
  textEn: string;
}

export interface FooterCmsData {
  aboutText: string;
  aboutTextEn: string;
  ctaBadge: string;
  ctaBadgeEn: string;
  ctaTitle: string;
  ctaTitleEn: string;
  ctaSubtitle: string;
  ctaSubtitleEn: string;
}

export interface LegalCmsData {
  termsUpdated: string;
  termsUpdatedEn: string;
  terms: LegalSection[];
  termsEn: LegalSection[];
  privacyUpdated: string;
  privacyUpdatedEn: string;
  privacy: LegalSection[];
  privacyEn: LegalSection[];
}

export interface AboutPageHighlight {
  target: number;
  suffix: string;
  suffixEn: string;
  label: string;
  labelEn: string;
}

export interface AboutPagePillar {
  id: string;
  title: string;
  titleEn: string;
  text: string;
  textEn: string;
}

export interface AboutPageCmsData {
  heroEyebrow: string;
  heroEyebrowEn: string;
  heroTitle: string;
  heroTitleEn: string;
  heroDescription: string;
  heroDescriptionEn: string;
  heroImage: string;
  highlights: AboutPageHighlight[];
  pillars: AboutPagePillar[];
  citiesEyebrow: string;
  citiesEyebrowEn: string;
  citiesTitle: string;
  citiesTitleEn: string;
}

export interface ContactPageCmsData {
  heroEyebrow: string;
  heroEyebrowEn: string;
  heroTitle: string;
  heroTitleEn: string;
  heroDescription: string;
  heroDescriptionEn: string;
  heroImage: string;
  channelsEyebrow: string;
  channelsEyebrowEn: string;
  channelsTitle: string;
  channelsTitleEn: string;
  formTitle: string;
  formTitleEn: string;
  formSubtitle: string;
  formSubtitleEn: string;
}

export interface ServicesPageCmsData {
  heroEyebrow: string;
  heroEyebrowEn: string;
  heroTitle: string;
  heroTitleEn: string;
  heroDescription: string;
  heroDescriptionEn: string;
  heroImage: string;
  citiesEyebrow: string;
  citiesEyebrowEn: string;
  citiesTitle: string;
  citiesTitleEn: string;
  citiesText: string;
  citiesTextEn: string;
  citiesHint: string;
  citiesHintEn: string;
}

export interface PublicPaymentGateway {
  id: string;
  enabled: boolean;
  mode: "sandbox" | "live";
  publicKey: string;
  labelAr: string;
  labelEn: string;
  subAr: string;
  subEn: string;
  badge: string;
  installments: boolean;
}

export interface PaymentGatewayConfig extends PublicPaymentGateway {
  merchantCode: string;
  secretKey: string;
}

export interface CmsContent {
  hero: HeroCmsData;
  about: AboutCmsData;
  values: CoreValueItem[];
  footer: FooterCmsData;
  aboutPage: AboutPageCmsData;
  contactPage: ContactPageCmsData;
  servicesPage: ServicesPageCmsData;
}

export interface VehicleEnTranslation {
  body: string;
  tagline: string;
  description: string[];
  transmission: string;
  fuel: string;
  engine: string;
  power: string;
  drive: string;
  features: string[];
  captions: string[];
}

export interface ServiceEnTranslation {
  title: string;
  summary: string;
  details: string[];
  includes: string[];
  steps: { title: string; text: string }[];
}

export interface VehicleRatingBundle {
  rating: number;
  count: number;
  reviews: VehicleReview[];
}

export type SeoPageKey =
  | "home"
  | "fleet"
  | "about"
  | "services"
  | "booking"
  | "compare"
  | "faq"
  | "contact"
  | "privacy"
  | "terms";

export interface SeoPageEntry {
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  keywords: string;
  ogImage: string;
  noIndex: boolean;
}

export interface SeoGlobalConfig {
  siteUrl: string;
  titleTemplate: string;
  defaultTitle: string;
  defaultTitleEn: string;
  defaultDescription: string;
  defaultDescriptionEn: string;
  defaultKeywords: string[];
  ogImage: string;
  twitterHandle: string;
  allowIndexing: boolean;
  googleVerification: string;
  bingVerification: string;
  ga4Id: string;
  gtmId: string;
  metaPixelId: string;
  snapPixelId: string;
  tiktokPixelId: string;
  priceRange: string;
  openingHours: string;
}

export interface SeoSettingsData {
  global: SeoGlobalConfig;
  pages: Record<SeoPageKey, SeoPageEntry>;
}

export interface BootstrapPayload {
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
  bookingPricing?: BookingPricingConfig;
}

export interface BookingAddonConfig {
  id: string;
  label: string;
  labelEn: string;
  desc: string;
  descEn: string;
  price: number;
  flat: boolean;
  enabled: boolean;
}

export interface BookingPricingConfig {
  vatEnabled: boolean;
  vatRate: number;
  vatLabelAr: string;
  vatLabelEn: string;
  differentCityFee: number;
  addons: BookingAddonConfig[];
}

export type CustomerIdentityType =
  | "saudi"
  | "resident"
  | "visitor"
  | "gcc"
  | "other";

export interface CustomerProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  idType?: CustomerIdentityType | null;
  idNumber?: string | null;
  dateOfBirth?: string | null;
  licenseNumber?: string | null;
  role?: string;
}

export interface NotificationChannelSettings {
  whatsappEnabled: boolean;
  whatsappFromNumber: string;
  whatsappProvider: "meta_cloud" | "webhook" | "log";
  whatsappApiUrl: string;
  whatsappPhoneNumberId: string;
  whatsappToken: string;
  whatsappTemplateAr: string;
  emailEnabled: boolean;
  emailFromName: string;
  emailFromAddress: string;
  smtpHost: string;
  smtpPort: number;
  smtpEncryption: "tls" | "ssl" | "none";
  smtpUsername: string;
  smtpPassword: string;
  emailSubjectAr: string;
}

export type AdminPermission =
  | "dashboard"
  | "vehicles"
  | "bookings"
  | "branch_tasks"
  | "analytics"
  | "coupons"
  | "inquiries"
  | "reviews"
  | "services"
  | "catalog"
  | "pages"
  | "payments"
  | "seo"
  | "settings"
  | "users";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  branchCity?: string | null;
  branchLocation?: string | null;
  permissions: AdminPermission[];
}

export interface AdminUserRecord extends AdminUser {
  createdAt?: string;
}

export interface DashboardStats {
  vehiclesCount: number;
  availableVehiclesCount: number;
  bookingsCount: number;
  pendingBookingsCount: number;
  confirmedBookingsCount: number;
  unreadInquiriesCount: number;
  reviewsCount: number;
  estimatedRevenue: number;
}

export interface AdminVehicleRecord {
  id: number;
  vehicle: Vehicle;
  en: VehicleEnTranslation;
  rawSpecs: Record<string, unknown>;
  rawGallery: Array<{
    src: string;
    alt?: string;
    caption?: string;
    captionEn?: string;
    kind?: "studio" | "scene";
  }>;
  reviewsCount: number;
}

export interface AdminServiceRecord {
  ar: Service;
  en: ServiceEnTranslation;
}

export interface AdminFaqGroupRecord {
  ar: FaqGroup;
  en: FaqGroup;
  rawItems: Array<{
    q: string;
    qEn?: string;
    a: string;
    aEn?: string;
  }>;
}

export interface AdminReviewRecord {
  id: number;
  vehicleId: number;
  vehicleSlug: string;
  vehicleName: string;
  author: string;
  authorEn: string;
  city: string;
  cityEn: string;
  rating: number;
  comment: string;
  commentEn: string;
  dateLabel: string;
  dateLabelEn: string;
  verified: boolean;
  isApproved: boolean;
  createdAt?: string;
}

export interface BookingAddonRecord {
  id: string;
  title: string;
  pricePerDay?: number;
  flat?: boolean;
}

export interface BookingNotificationEntry {
  event: string;
  at: string;
  whatsapp?: {
    status: string;
    from?: string;
    to?: string;
    detail?: string;
  };
  email?: {
    status: string;
    to?: string | null;
    detail?: string;
  };
}

export interface BookingRecord {
  id: number;
  reference: string;
  vehicleId?: number | null;
  userId?: number | null;
  vehicleSlug: string;
  vehicleName: string;
  city: string;
  pickupLocation?: string | null;
  assignedBranch?: string | null;
  pickupDate: string;
  dropoffDate: string;
  days: number;
  withChauffeur: boolean;
  addons: BookingAddonRecord[];
  paymentMethod: string;
  paymentStatus?: "unpaid" | "pending" | "paid" | "failed" | "refunded";
  paymentGateway?: string | null;
  paymentTransactionId?: string | null;
  subtotal: number;
  couponCode?: string | null;
  discountAmount?: number;
  vatRate?: number;
  vat: number;
  total: number;
  deposit: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  idType?: CustomerIdentityType | null;
  idNumber?: string | null;
  dateOfBirth?: string | null;
  licenseNumber?: string | null;
  flightNumber?: string | null;
  notes?: string | null;
  status: "abandoned" | "pending" | "confirmed" | "completed" | "cancelled";
  handoverStatus?: "pending" | "preparing" | "ready" | "handed_over" | "returned";
  adminNotes?: string | null;
  abandonedAt?: string | null;
  confirmedAt?: string | null;
  paidAt?: string | null;
  returnedAt?: string | null;
  notificationLog?: BookingNotificationEntry[];
  createdAt?: string;
}

export interface InquiryRecord {
  id: number;
  type: string;
  name: string;
  phone: string;
  email?: string | null;
  subject?: string | null;
  message: string;
  vehicleSlug?: string | null;
  status: "new" | "read" | "replied" | "archived";
  createdAt?: string;
}

export interface SketchfabSearchResult {
  uid: string;
  name: string;
  thumbnail: string | null;
  faceCount: number;
  likeCount: number;
  embedUrl: string;
}

export interface CouponRecord {
  id: number;
  code: string;
  title?: string | null;
  discountType: "percentage" | "fixed";
  discountValue: number;
  maxDiscountAmount?: number | null;
  minOrderAmount: number;
  maxUses?: number | null;
  usedCount: number;
  customerName?: string | null;
  customerPhone?: string | null;
  customerEmail?: string | null;
  startsAt?: string | null;
  expiresAt?: string | null;
  isActive: boolean;
  notes?: string | null;
  createdAt?: string;
}

export interface AnalyticsVehicleItem {
  vehicleSlug: string;
  vehicleName: string;
  bookingsCount: number;
  confirmedCount: number;
  totalDays: number;
  totalRevenue: number;
  sharePercent: number;
}

export interface AnalyticsCustomerItem {
  key: string;
  name: string;
  phone: string;
  email?: string | null;
  bookingsCount: number;
  confirmedCount: number;
  totalSpent: number;
  lastBookingDate: string;
  favoriteVehicle: string;
  isRepeat: boolean;
  couponsCount: number;
}

export interface AnalyticsPayload {
  range: {
    from: string | null;
    to: string | null;
    dateBy: "pickup_date" | "created_at";
  };
  summary: {
    totalBookings: number;
    activeBookings: number;
    pendingBookings: number;
    cancelledBookings: number;
    confirmedRevenue: number;
    pipelineRevenue: number;
    avgBookingValue: number;
    totalDaysBooked: number;
    conversionRate: number;
    totalUniqueCustomers: number;
    repeatCustomersCount: number;
    totalDiscountGiven: number;
    couponsUsedCount: number;
  };
  topVehicles: AnalyticsVehicleItem[];
  byCity: Array<{
    city: string;
    bookingsCount: number;
    totalRevenue: number;
  }>;
  byStatus: {
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  byPaymentMethod: Array<{
    method: string;
    count: number;
    totalRevenue: number;
  }>;
  addonsPopularity: Array<{
    id: string;
    title: string;
    count: number;
  }>;
  monthlyTrend: Array<{
    month: string;
    bookingsCount: number;
    revenue: number;
  }>;
  customers: AnalyticsCustomerItem[];
}
