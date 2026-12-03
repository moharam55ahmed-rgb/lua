import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SITE } from "@/data/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MotionProvider } from "@/components/MotionProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { CompareProvider } from "@/components/CompareProvider";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Preloader } from "@/components/Preloader";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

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
          <CompareProvider>
            <MotionProvider>
              <Preloader />
              <ScrollProgress />
              <a className="lua-skip" href="#main">
                انتقل إلى المحتوى
              </a>
              <Header />
              <main id="main">{children}</main>
              <Footer />
              <FloatingWhatsApp />
            </MotionProvider>
          </CompareProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
