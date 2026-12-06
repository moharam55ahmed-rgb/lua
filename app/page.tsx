import type { Metadata } from "next";
import { HomeClient } from "@/components/sections/HomeClient";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("home", "/");
}

export default function HomePage() {
  return <HomeClient />;
}
