import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SITE } from "@/data/site";
import { getServerSeoData } from "@/lib/seo";
import { SiteDataProvider } from "@/components/SiteDataProvider";
import { CustomerAuthProvider } from "@/components/CustomerAuthProvider";
import { SiteShell } from "@/components/SiteShell";
import { MotionProvider } from "@/components/MotionProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { CompareProvider } from "@/components/CompareProvider";

export async function generateMetadata(): Promise<Metadata> {
  const { seo, siteName, siteUrl } = await getServerSeoData();
  const g = seo.global;
  const ogImg = g.ogImage || SITE.assets.hero;

  let safeBase: URL;
  try {
    safeBase = new URL(siteUrl || SITE.url);
  } catch {
    safeBase = new URL(SITE.url);
  }

  return {
    metadataBase: safeBase,
    title: {
      default: g.defaultTitle || `${SITE.name} — ${SITE.englishName}`,
      template: g.titleTemplate || `%s | ${siteName}`,
    },
    description: g.defaultDescription || SITE.description,
    keywords: g.defaultKeywords?.length ? g.defaultKeywords : undefined,
    openGraph: {
      type: "website",
      locale: "ar_SA",
      siteName,
      title: g.defaultTitle || `${SITE.name} — رحلتك تستحق الأفضل`,
      description: g.defaultDescription || SITE.description,
      images: [
        {
          url: ogImg,
          width: 1942,
          height: 809,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: g.twitterHandle || undefined,
      title: g.defaultTitle || `${SITE.name} — رحلتك تستحق الأفضل`,
      description: g.defaultDescription || SITE.description,
      images: [ogImg],
    },
    verification:
      g.googleVerification || g.bingVerification
        ? {
            google: g.googleVerification || undefined,
            other: g.bingVerification
              ? { "msvalidate.01": g.bingVerification }
              : undefined,
          }
        : undefined,
    robots: {
      index: g.allowIndexing,
      follow: g.allowIndexing,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#321537",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <LanguageProvider>
          <SiteDataProvider>
            <CustomerAuthProvider>
              <CompareProvider>
                <MotionProvider>
                  <SiteShell>{children}</SiteShell>
                </MotionProvider>
              </CompareProvider>
            </CustomerAuthProvider>
          </SiteDataProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
