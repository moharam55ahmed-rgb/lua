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
}

export interface VehicleShowcase360 {
  sketchfabUid?: string;
  front?: string;
  front34: string;
  side?: string;
  rear34?: string;
  rear?: string;
  doorsOpen?: string;
  interior: string;
}

export interface Vehicle {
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
  chauffeurAvailable: boolean;
  frames360?: string[];
  showcase360?: VehicleShowcase360;
}

export interface Service {
  id: "airport" | "chauffeur" | "flexible" | "delivery";
  title: string;
  summary: string;
  details: string[];
  includes: string[];
  steps: { title: string; text: string }[];
  image: string;
  alt: string;
}

export interface City {
  id: string;
  name: string;
  region: string;
  locations: string[];
}

export interface Brand {
  name: string;
  logo: string;
  height: number;
  width: number;
  intrinsicHeight: number;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqGroup {
  id: string;
  title: string;
  items: FaqItem[];
}

export interface LegalSection {
  id: string;
  title: string;
  paragraphs?: string[];
  list?: string[];
}
