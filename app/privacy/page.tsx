import type { Metadata } from "next";
import { LegalPageContent } from "@/components/sections/LegalPageContent";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("privacy", "/privacy");
}

export default function PrivacyPage() {
  return <LegalPageContent kind="privacy" />;
}
