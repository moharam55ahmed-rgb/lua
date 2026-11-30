import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { FleetCatalog } from "@/components/sections/FleetCatalog";
import { BrandsSection } from "@/components/sections/BrandsSection";
import { CorporateSection } from "@/components/sections/CorporateSection";

export const metadata: Metadata = {
  title: "أسطولنا",
  description:
    "استعرض أسطول لوا لتأجير السيارات الفاخرة والعائلية في السعودية — سيارات الدرجة الأولى، درجة الأعمال، الدفع الرباعي، الراحة، والميني فان.",
};

export default function FleetPage() {
  return (
    <>
      <PageHero
        eyebrow="أسطولنا"
        eyebrowEn="Our Fleet"
        title="سيارة تناسب كل رحلة."
        titleEn="A car for every journey."
        description="مجموعة منتقاة بعناية من أحدث سيارات السيدان الفاخرة، الدفع الرباعي العائلي، والميني فان — مجهزة بأعلى معايير الراحة والنظافة."
        descriptionEn="A curated collection of modern luxury sedans, family SUVs, and executive minivans—prepared to the highest standards of comfort and cleanliness."
        breadcrumbs={[{ label: "أسطولنا", labelEn: "Our Fleet" }]}
        backgroundImage="/images/site/corporate.webp"
      />
      <BrandsSection />
      <FleetCatalog />
      <CorporateSection />
    </>
  );
}
