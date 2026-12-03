"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Images,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { GalleryImage } from "@/types";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

interface Vehicle360ViewerProps {
  vehicleName: string;
  studioImage: string;
  studioAlt: string;
  gallery: GalleryImage[];
  frames360?: string[];
}

export function Vehicle360Viewer({
  vehicleName,
  studioImage,
  studioAlt,
  gallery,
  frames360,
}: Vehicle360ViewerProps) {
  const { isEn } = useLanguage();
  const [mode, setMode] = useState<"360" | "gallery">("360");
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [angle, setAngle] = useState(28);
  const [autoRotate, setAutoRotate] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; startAngle: number } | null>(null);

  useEffect(() => {
    if (!autoRotate || mode !== "360" || isDragging) return;
    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      setAngle((prev) => (prev + dt * 0.055) % 360);
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [autoRotate, mode, isDragging]);

  const normalizedAngle = ((angle % 360) + 360) % 360;
  const rad = (normalizedAngle * Math.PI) / 180;

  // Orbit dot along the 360 turntable ellipse (cx=300, cy=62, rx=268, ry=38)
  const dotX = 300 + 268 * Math.cos(rad);
  const dotY = 62 + 38 * Math.sin(rad);

  // Smooth 3D turntable illusion for single studio render when multi-frame sequence isn't provided
  const isMirrored = normalizedAngle > 90 && normalizedAngle < 270;
  const yawTilt = Math.sin(rad) * 20;
  const shiftX = Math.sin(rad) * 14;
  const frameSrc =
    frames360 && frames360.length > 0
      ? frames360[
          Math.floor((normalizedAngle / 360) * frames360.length) %
            frames360.length
        ]
      : studioImage;

  const currentGallery = gallery[galleryIndex] ?? gallery[0];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== "360") return;
    setAutoRotate(false);
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, startAngle: angle };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const deltaX = e.clientX - dragStartRef.current.x;
    setAngle(dragStartRef.current.startAngle + deltaX * 0.65);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative mb-12 sm:mb-16">
      {/* Main Showcase Stage */}
      <div
        className={cn(
          "relative rounded-[20px] overflow-hidden border border-[rgba(50,21,55,0.12)] shadow-[0_24px_60px_-30px_rgba(50,21,55,0.28)]",
          mode === "360"
            ? "bg-gradient-to-b from-[#f6f3f8] via-[#fcfbfd] to-[#ebe2f0]"
            : currentGallery.kind === "studio"
            ? "bg-[#f7f6f8]"
            : "bg-[#1d0c21]"
        )}
      >
        {/* Top Mode & Controls HUD */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2.5 p-3.5 sm:p-5">
          {/* Mode Switcher */}
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#321537]/92 text-white backdrop-blur-md shadow-md">
            <button
              type="button"
              onClick={() => setMode("360")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer",
                mode === "360"
                  ? "bg-[#f9cc10] text-[#321537]"
                  : "text-white/80 hover:text-white"
              )}
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? "360° Interactive" : "عرض 360° تفاعلي"}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("gallery")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer",
                mode === "gallery"
                  ? "bg-[#f9cc10] text-[#321537]"
                  : "text-white/80 hover:text-white"
              )}
            >
              <Images className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isEn
                  ? `Gallery (${gallery.length})`
                  : `معرض الصور (${gallery.length})`}
              </span>
            </button>
          </div>

          {/* 360° Action Toolbar */}
          {mode === "360" && (
            <div className="flex items-center gap-1.5">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/90 text-[#321537] border border-[rgba(50,21,55,0.12)] shadow-xs">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#823690]" aria-hidden="true" />
                <span>{isEn ? "Drag to spin 360°" : "اسحب للتدوير 360°"}</span>
                <strong className="text-[#823690] tabular-nums" dir="ltr">
                  {Math.round(normalizedAngle)}°
                </strong>
              </span>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                aria-label={
                  autoRotate
                    ? isEn
                      ? "Pause 360° rotation"
                      : "إيقاف الدوران التلقائي"
                    : isEn
                    ? "Auto rotate 360°"
                    : "تشغيل الدوران التلقائي"
                }
                title={
                  autoRotate
                    ? isEn
                      ? "Pause"
                      : "إيقاف"
                    : isEn
                    ? "Auto Spin"
                    : "دوران تلقائي"
                }
                className={cn(
                  "grid place-items-center w-9 h-9 rounded-full border transition-colors cursor-pointer shadow-xs",
                  autoRotate
                    ? "bg-[#823690] text-white border-[#823690]"
                    : "bg-white/90 text-[#321537] border-[rgba(50,21,55,0.12)] hover:bg-[#f9cc10]"
                )}
              >
                {autoRotate ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={isEn ? "Toggle zoom" : "تكبير / تصغير"}
                title={isEn ? "Zoom" : "تكبير"}
                className={cn(
                  "grid place-items-center w-9 h-9 rounded-full border transition-colors cursor-pointer shadow-xs",
                  zoomed
                    ? "bg-[#321537] text-[#f9cc10] border-[#321537]"
                    : "bg-white/90 text-[#321537] border-[rgba(50,21,55,0.12)] hover:bg-[#f9cc10]"
                )}
              >
                {zoomed ? (
                  <ZoomOut className="w-4 h-4" />
                ) : (
                  <ZoomIn className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoRotate(false);
                  setZoomed(false);
                  setAngle(28);
                }}
                aria-label={isEn ? "Reset view" : "إعادة ضبط الزاوية"}
                title={isEn ? "Reset" : "إعادة ضبط"}
                className="grid place-items-center w-9 h-9 rounded-full bg-white/90 text-[#321537] border border-[rgba(50,21,55,0.12)] hover:bg-[#f9cc10] transition-colors cursor-pointer shadow-xs"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Viewport */}
        {mode === "360" ? (
          <div
            role="slider"
            tabIndex={0}
            aria-label={
              isEn
                ? `360 degree view of ${vehicleName}`
                : `عرض 360 درجة لسيارة ${vehicleName}`
            }
            aria-valuemin={0}
            aria-valuemax={359}
            aria-valuenow={Math.round(normalizedAngle)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setAngle((a) => a - 18);
              if (e.key === "ArrowRight") setAngle((a) => a + 18);
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={cn(
              "relative h-[300px] sm:h-[420px] lg:h-[470px] flex flex-col items-center justify-center select-none touch-pan-y pb-12 sm:pb-16",
              isDragging ? "cursor-grabbing" : "cursor-grab"
            )}
          >
            {/* Studio Overhead Spotlight */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(65% 55% at ${
                  50 + Math.sin(rad) * 14
                }% 45%, rgba(255,255,255,0.95) 0%, rgba(185,138,195,0.12) 55%, transparent 100%)`,
              }}
            />

            {/* 3D Vehicle Turntable Container */}
            <div
              className="relative z-10 w-full max-w-[740px] px-6 transition-transform duration-150 ease-out"
              style={{
                perspective: "1200px",
                transform: `scale(${zoomed ? 1.18 : 1})`,
              }}
            >
              <div
                style={{
                  transform: frames360?.length
                    ? "none"
                    : `translateX(${shiftX}px) rotateY(${yawTilt}deg) scaleX(${
                        isMirrored ? -1 : 1
                      })`,
                  transition: isDragging ? "none" : "transform 0.12s ease-out",
                  transformStyle: "preserve-3d",
                }}
              >
                <Image
                  src={frameSrc}
                  alt={studioAlt}
                  width={1200}
                  height={800}
                  priority
                  draggable={false}
                  sizes="(max-width: 1023px) 100vw, 820px"
                  className="w-full h-auto max-h-[300px] sm:max-h-[360px] object-contain mx-auto mix-blend-multiply pointer-events-none"
                />
              </div>
            </div>

            {/* 360° Turntable Elliptical Ring with Orbiting Gold Marker */}
            <div
              aria-hidden="true"
              className="relative z-0 w-full max-w-[660px] px-6 -mt-8 sm:-mt-12 pointer-events-none"
            >
              <svg viewBox="0 0 600 110" className="w-full h-auto overflow-visible">
                <defs>
                  <linearGradient id="lua-ring-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(50,21,55,0.15)" />
                    <stop offset="50%" stopColor="rgba(130,54,144,0.65)" />
                    <stop offset="100%" stopColor="rgba(50,21,55,0.15)" />
                  </linearGradient>
                </defs>
                <ellipse
                  cx="300"
                  cy="62"
                  rx="268"
                  ry="38"
                  fill="none"
                  stroke="url(#lua-ring-grad)"
                  strokeWidth="2.2"
                />
                <ellipse
                  cx="300"
                  cy="62"
                  rx="235"
                  ry="28"
                  fill="none"
                  stroke="rgba(50,21,55,0.08)"
                  strokeWidth="1"
                  strokeDasharray="6 6"
                />
                {/* Orbiting Indicator */}
                <circle
                  cx={dotX}
                  cy={dotY}
                  r="9"
                  fill="rgba(249,204,16,0.35)"
                />
                <circle
                  cx={dotX}
                  cy={dotY}
                  r="5.5"
                  fill="#f9cc10"
                  stroke="#321537"
                  strokeWidth="2"
                />
              </svg>
              <div className="flex items-center justify-center gap-2 -mt-3">
                <span className="px-3 py-0.5 rounded-full bg-[#321537] text-[#f9cc10] text-[11px] font-bold tracking-wider shadow-xs">
                  360° VIEW • {Math.round(normalizedAngle)}°
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative h-[300px] sm:h-[420px] lg:h-[470px] flex items-center justify-center pb-12 sm:pb-16">
            <Image
              src={currentGallery.src}
              alt={currentGallery.alt}
              width={1536}
              height={1024}
              sizes="(max-width: 1023px) 100vw, 1100px"
              className={cn(
                "w-full h-full object-contain sm:object-cover",
                currentGallery.kind === "studio" && "mix-blend-multiply !object-contain p-6"
              )}
            />

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setGalleryIndex((i) =>
                      i === 0 ? gallery.length - 1 : i - 1
                    )
                  }
                  aria-label={isEn ? "Previous photo" : "الصورة السابقة"}
                  className="absolute top-1/2 -translate-y-1/2 start-4 z-10 grid place-items-center w-11 h-11 rounded-full bg-white/92 text-[#321537] shadow-lg hover:bg-[#f9cc10] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGalleryIndex((i) =>
                      i === gallery.length - 1 ? 0 : i + 1
                    )
                  }
                  aria-label={isEn ? "Next photo" : "الصورة التالية"}
                  className="absolute top-1/2 -translate-y-1/2 end-4 z-10 grid place-items-center w-11 h-11 rounded-full bg-white/92 text-[#321537] shadow-lg hover:bg-[#f9cc10] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="absolute bottom-14 sm:bottom-16 inset-x-4 flex items-center justify-between gap-2 pointer-events-none">
              <span className="px-3.5 py-1 rounded-full text-xs font-medium bg-[#1d0c21]/85 text-white backdrop-blur-sm">
                {currentGallery.caption}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#1d0c21]/85 text-white backdrop-blur-sm">
                {galleryIndex + 1} / {gallery.length}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Overlapping Bottom Thumbnail Strip (matching reference Image 1) */}
      <div className="relative z-20 -mt-9 sm:-mt-11 px-4 flex justify-center">
        <div className="inline-flex items-center gap-2.5 p-2 rounded-[14px] bg-white/95 backdrop-blur-md border border-[rgba(50,21,55,0.12)] shadow-[0_14px_38px_-14px_rgba(30,10,34,0.35)] overflow-x-auto max-w-full">
          {/* 360° Tile */}
          <button
            type="button"
            onClick={() => setMode("360")}
            aria-pressed={mode === "360"}
            className={cn(
              "relative w-[88px] sm:w-[112px] aspect-[3/2] rounded-[10px] overflow-hidden border-2 shrink-0 flex flex-col items-center justify-center gap-0.5 bg-[#321537] text-white transition-all cursor-pointer",
              mode === "360"
                ? "border-[#f9cc10] ring-2 ring-[#f9cc10]/40"
                : "border-transparent opacity-80 hover:opacity-100"
            )}
          >
            <RotateCw className="w-4 h-4 text-[#f9cc10]" aria-hidden="true" />
            <span className="text-[11px] font-bold tracking-wider">360°</span>
          </button>

          {/* Gallery Thumbnails */}
          {gallery.map((img, idx) => {
            const active = mode === "gallery" && galleryIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setGalleryIndex(idx);
                  setMode("gallery");
                }}
                aria-label={img.caption}
                aria-pressed={active}
                className={cn(
                  "relative w-[88px] sm:w-[112px] aspect-[3/2] rounded-[10px] overflow-hidden border-2 shrink-0 transition-all cursor-pointer",
                  img.kind === "studio" ? "bg-[#f7f6f8]" : "bg-[#321537]",
                  active
                    ? "border-[#823690] ring-2 ring-[#823690]/25"
                    : "border-transparent opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={224}
                  height={150}
                  className={cn(
                    "w-full h-full object-cover",
                    img.kind === "studio" && "mix-blend-multiply"
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
