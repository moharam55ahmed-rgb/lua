import type { Metadata } from "next";
import { HomeClient } from "@/components/sections/HomeClient";
import { SITE } from "@/data/site";

export const metadata: Metadata = {
  title: `${SITE.name} — رحلتك تستحق الأفضل`,
  description: SITE.description,
};

export default function HomePage() {
  return <HomeClient />;
}
