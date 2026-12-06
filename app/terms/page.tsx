import type { Metadata } from "next";
import { LegalPageContent } from "@/components/sections/LegalPageContent";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("terms", "/terms");
}

export default function TermsPage() {
  return <LegalPageContent kind="terms" />;
}
