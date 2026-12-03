"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { GalleryImage } from "@/types";
import { cn } from "@/lib/utils";

interface VehicleGalleryProps {
  images: GalleryImage[];
  vehicleName: string;
}

export function VehicleGallery({ images, vehicleName }: VehicleGalleryProps) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  const prev = () => setActive((i) => (i === 0 ? images.length - 1 : i - 1));
  const next = () => setActive((i) => (i === images.length - 1 ? 0 : i + 1));

  return (
    <div className="space-y-3.5">
      <div
        className={cn(
          "relative aspect-[3/2] rounded-[16px] overflow-hidden border border-[rgba(50,21,55,0.1)]",
          current.kind === "studio" ? "bg-[#f7f6f8]" : "bg-[#321537]"
        )}
      >
        <Image
          src={current.src}
          alt={current.alt}
          width={1536}
          height={1024}
          priority={active === 0}
          sizes="(max-width: 1023px) 100vw, 60vw"
          className={cn(
            "w-full h-full",
            current.kind === "studio"
              ? "object-contain p-6 drop-shadow-[0_14px_20px_rgba(30,10,34,0.22)]"
              : "object-cover"
          )}
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label={`الصورة السابقة لـ ${vehicleName}`}
              className="absolute top-1/2 -translate-y-1/2 start-3 grid place-items-center w-10 h-10 rounded-full bg-white/90 text-[#321537] shadow-md hover:bg-[#f9cc10] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={`الصورة التالية لـ ${vehicleName}`}
              className="absolute top-1/2 -translate-y-1/2 end-3 grid place-items-center w-10 h-10 rounded-full bg-white/90 text-[#321537] shadow-md hover:bg-[#f9cc10] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </>
        )}

        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#1d0c21]/80 text-white backdrop-blur-sm">
            {current.caption}
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#1d0c21]/80 text-white backdrop-blur-sm">
            {active + 1} / {images.length}
          </span>
        </div>
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-3">
          {images.map((img, idx) => {
            const isSelected = idx === active;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`عرض الصورة ${idx + 1}: ${img.caption}`}
                aria-pressed={isSelected}
                className={cn(
                  "relative aspect-[3/2] rounded-[10px] overflow-hidden border-2 transition-all cursor-pointer",
                  img.kind === "studio" ? "bg-[#f7f6f8]" : "bg-[#321537]",
                  isSelected
                    ? "border-[#823690] ring-2 ring-[#823690]/20"
                    : "border-transparent opacity-70 hover:opacity-100"
                )}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={360}
                  height={240}
                  className={cn(
                    "w-full h-full",
                    img.kind === "studio" ? "object-contain p-1.5" : "object-cover"
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
