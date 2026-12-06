import type { Metadata } from "next";
import { ContactContent } from "@/components/sections/ContactContent";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("contact", "/contact");
}

export default function ContactPage() {
  return <ContactContent />;
}
