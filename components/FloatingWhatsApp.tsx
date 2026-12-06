"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { buildWhatsAppUrl } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";

export function FloatingWhatsApp() {
  const { isEn } = useLanguage();
  const { site } = useSiteData();
  const { scrollYProgress } = useScroll();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const waUrl = buildWhatsAppUrl(
    [
      isEn
        ? "Hello LUA Car Rental Team, I would like to inquire about booking a car."
        : "مرحبًا فريق لوا لتأجير السيارات، أرغب في الاستفسار عن حجز سيارة.",
    ],
    site.contact.whatsapp
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="fixed bottom-5 end-5 z-[150] flex flex-col items-center gap-3">
      {/* Scroll To Top Button with Circular Progress Ring */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            onClick={scrollToTop}
            aria-label={isEn ? "Back to top" : "العودة إلى الأعلى"}
            title={isEn ? "Back to top" : "العودة إلى الأعلى"}
            initial={{ opacity: 0, scale: 0.6, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 14 }}
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
            className="relative grid place-items-center w-[48px] h-[48px] rounded-full bg-[#321537] text-[#f9cc10] shadow-[0_12px_28px_-8px_rgba(50,21,55,0.7)] hover:bg-[#431c4a] transition-colors cursor-pointer"
          >
            <svg
              className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r="21.5"
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="2.2"
              />
              <motion.circle
                cx="24"
                cy="24"
                r="21.5"
                fill="none"
                stroke="#f9cc10"
                strokeWidth="2.2"
                strokeLinecap="round"
                style={{ pathLength: scrollYProgress }}
              />
            </svg>
            <ArrowUp className="w-5 h-5 relative z-10" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Icon-Only Floating WhatsApp Button */}
      <motion.a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={
          isEn ? "Chat with LUA on WhatsApp" : "تواصل مع لوا عبر واتساب"
        }
        title={isEn ? "WhatsApp" : "تواصل عبر واتساب"}
        initial={{ opacity: 0, scale: 0.6, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
        whileHover={{ scale: 1.1, y: -2 }}
        whileTap={{ scale: 0.94 }}
        className="relative grid place-items-center w-[54px] h-[54px] rounded-full bg-[#128c4a] text-white shadow-[0_14px_34px_-8px_rgba(18,140,74,0.85)] hover:bg-[#0f7a40] transition-colors"
      >
        <span
          className="absolute inset-0 rounded-full bg-[#128c4a] animate-ping opacity-25 pointer-events-none"
          aria-hidden="true"
        />
        <WhatsAppIcon className="w-[26px] h-[26px] relative z-10" />
      </motion.a>
    </div>
  );
}
