"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SITE } from "@/data/site";

export function Preloader() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    try {
      if (sessionStorage.getItem("lua-preloaded")) return;
      sessionStorage.setItem("lua-preloaded", "1");
    } catch {
      return;
    }

    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 1150);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#321537] overflow-hidden"
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{
            clipPath: "inset(0 0 100% 0)",
            transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] },
          }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(130, 54, 144, 0.5) 0%, rgba(50, 21, 55, 0) 58%)",
            }}
          />

          <motion.div
            className="relative flex flex-col items-center gap-4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16, transition: { duration: 0.3 } }}
            transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="relative w-24 h-24 flex items-center justify-center">
              <Image
                src={SITE.assets.logoSymbol}
                alt=""
                width={96}
                height={100}
                priority
                className="w-full h-full object-contain"
              />
            </div>

            <Image
              src={SITE.assets.logoHorizontal}
              alt=""
              width={136}
              height={45}
              priority
              className="w-[136px] h-auto"
            />

            <div className="relative w-36 h-[2.5px] mt-1 rounded-full bg-white/15 overflow-hidden">
              <motion.span
                className="absolute inset-0 bg-[#f9cc10] origin-right"
                initial={{ scaleX: 0.08 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.95, ease: [0.2, 0.7, 0.2, 1] }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
