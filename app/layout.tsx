import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SITE } from "@/data/site";
import { SiteDataProvider } from "@/components/SiteDataProvider";
import { SiteShell } from "@/components/SiteShell";
import { MotionProvider } from "@/components/MotionProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { CompareProvider } from "@/components/CompareProvider";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.englishName}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "تأجير سيارات",
    "لوا لتأجير السيارات",
    "تأجير سيارات فاخرة السعودية",
    "تأجير سيارات الرياض",
    "سيارة مع سائق",
    "خدمة المطار",
    "LUA Car Rental",
  ],
  openGraph: {
    type: "website",
    locale: "ar_SA",
    siteName: SITE.name,
    title: `${SITE.name} — رحلتك تستحق الأفضل`,
    description: SITE.description,
    images: [
      {
        url: SITE.assets.hero,
        width: 1942,
        height: 809,
        alt: "لوا لتأجير السيارات الفاخرة في المملكة العربية السعودية",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — رحلتك تستحق الأفضل`,
    description: SITE.description,
    images: [SITE.assets.hero],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#321537",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <LanguageProvider>
          <SiteDataProvider>
            <CompareProvider>
              <MotionProvider>
                <SiteShell>{children}</SiteShell>
              </MotionProvider>
            </CompareProvider>
          </SiteDataProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
