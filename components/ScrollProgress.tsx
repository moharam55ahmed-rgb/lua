"use client";

import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[2.5px] z-[120] origin-right pointer-events-none bg-gradient-to-l from-[#f9cc10] via-[#ffd83d] to-[#b98ac3]"
      style={{ scaleX }}
    />
  );
}
