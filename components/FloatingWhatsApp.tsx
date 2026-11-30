"use client";

import { motion } from "framer-motion";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { buildWhatsAppUrl } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

export function FloatingWhatsApp() {
  const { isEn } = useLanguage();
  const waUrl = buildWhatsAppUrl([
    isEn
      ? "Hello LUA Car Rental Team, I would like to inquire about booking a car."
      : "مرحبًا فريق لوا لتأجير السيارات، أرغب في الاستفسار عن حجز سيارة.",
  ]);

  return (
    <motion.a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={isEn ? "Chat with LUA on WhatsApp" : "تواصل مع لوا عبر واتساب"}
      initial={{ opacity: 0, scale: 0.7, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
      whileHover={{ scale: 1.07, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-5 end-5 z-[150] group flex items-center gap-2.5 rounded-full bg-[#128c4a] text-white px-4 py-3 shadow-[0_14px_34px_-10px_rgba(18,140,74,0.75)] hover:bg-[#0f7a40] transition-colors"
    >
      <span
        className="absolute inset-0 rounded-full bg-[#128c4a] animate-ping opacity-20 pointer-events-none"
        aria-hidden="true"
      />
      <WhatsAppIcon className="w-6 h-6 relative z-10 shrink-0" />
      <span className="relative z-10 text-sm font-semibold hidden sm:inline">
        {isEn ? "WhatsApp Us" : "تواصل واتساب"}
      </span>
    </motion.a>
  );
}
