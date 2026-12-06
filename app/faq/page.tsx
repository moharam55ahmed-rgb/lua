import type { Metadata } from "next";
import { FaqPageContent } from "@/components/sections/FaqPageContent";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("faq", "/faq");
}

export default function FaqPage() {
  return <FaqPageContent />;
}
