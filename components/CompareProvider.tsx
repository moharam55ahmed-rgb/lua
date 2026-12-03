"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Scale, Trash2, X } from "lucide-react";
import { VEHICLES } from "@/data/vehicles";
import { useLanguage } from "@/components/LanguageProvider";

const MAX_COMPARE = 3;

interface CompareContextValue {
  slugs: string[];
  toggle: (slug: string) => void;
  remove: (slug: string) => void;
  clear: () => void;
  isSelected: (slug: string) => boolean;
  isFull: boolean;
}

const CompareContext = createContext<CompareContextValue>({
  slugs: [],
  toggle: () => {},
  remove: () => {},
  clear: () => {},
  isSelected: () => false,
  isFull: false,
});

export function CompareProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>([]);
  const pathname = usePathname();
  const { isEn } = useLanguage();
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("lua-compare");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSlugs(
            parsed
              .filter((s) => VEHICLES.some((v) => v.slug === s))
              .slice(0, MAX_COMPARE)
          );
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem("lua-compare", JSON.stringify(slugs));
    } catch {
      // ignore
    }
  }, [slugs]);

  const toggle = (slug: string) => {
    setSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= MAX_COMPARE) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  };

  const remove = (slug: string) => {
    setSlugs((prev) => prev.filter((s) => s !== slug));
  };

  const clear = () => setSlugs([]);
  const isSelected = (slug: string) => slugs.includes(slug);
  const selectedVehicles = slugs
    .map((s) => VEHICLES.find((v) => v.slug === s))
    .filter((v): v is NonNullable<typeof v> => Boolean(v));

  const showDock = selectedVehicles.length > 0 && pathname !== "/compare";

  return (
    <CompareContext.Provider
      value={{
        slugs,
        toggle,
        remove,
        clear,
        isSelected,
        isFull: slugs.length >= MAX_COMPARE,
      }}
    >
      {children}

      <AnimatePresence>
        {showDock && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
            className="fixed bottom-4 inset-x-4 z-[140] pointer-events-none flex justify-center"
          >
            <div className="pointer-events-auto w-full max-w-[720px] rounded-[16px] bg-[#1d0c21]/96 text-white border border-white/15 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.75)] backdrop-blur-md px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f9cc10]">
                  <Scale className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isEn
                      ? `Compare (${selectedVehicles.length}/${MAX_COMPARE})`
                      : `مقارنة (${selectedVehicles.length}/${MAX_COMPARE})`}
                  </span>
                </span>

                <div className="flex items-center gap-2 flex-wrap">
                  {selectedVehicles.map((v) => (
                    <div
                      key={v.slug}
                      className="inline-flex items-center gap-2 ps-2 pe-1.5 py-1 rounded-lg bg-white/10 border border-white/10 text-xs"
                    >
                      <Image
                        src={v.image}
                        alt={v.name}
                        width={36}
                        height={24}
                        className="w-8 h-5 object-cover rounded bg-white"
                      />
                      <span className="font-medium max-sm:hidden">
                        <bdi dir="ltr">{v.name}</bdi>
                      </span>
                      <button
                        type="button"
                        onClick={() => remove(v.slug)}
                        aria-label={isEn ? `Remove ${v.name}` : `إزالة ${v.name}`}
                        className="p-0.5 rounded hover:bg-white/20 text-white/70 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 ms-auto">
                <button
                  type="button"
                  onClick={clear}
                  aria-label={isEn ? "Clear compare list" : "مسح المقارنة"}
                  className="grid place-items-center w-9 h-9 rounded-lg bg-white/10 text-white/75 hover:bg-white/20 hover:text-white transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <Link
                  href={`/compare?cars=${slugs.join(",")}`}
                  className="lua-btn lua-btn--primary !min-h-[40px] !px-4 !text-sm"
                >
                  <span>{isEn ? "Compare Now" : "قارن الآن"}</span>
                  <Arrow className="w-4 h-4 lua-btn__arrow" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}
