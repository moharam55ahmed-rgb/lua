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
        title="سيارة تناسب كل رحلة."
        description="مجموعة منتقاة بعناية من أحدث سيارات السيدان الفاخرة، الدفع الرباعي العائلي، والميني فان — مجهزة بأعلى معايير الراحة والنظافة."
        breadcrumbs={[{ label: "أسطولنا" }]}
      />
      <BrandsSection />
      <FleetCatalog />
      <CorporateSection ctaHref="/contact?type=corporate" />
    </>
  );
}
