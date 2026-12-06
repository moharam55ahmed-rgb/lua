import type { Metadata } from "next";
import { ServicesContent } from "@/components/sections/ServicesContent";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("services", "/services");
}

export default function ServicesPage() {
  return <ServicesContent />;
}
