import type { Metadata } from "next";
import { AboutContent } from "@/components/sections/AboutContent";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("about", "/about");
}

export default function AboutPage() {
  return <AboutContent />;
}
