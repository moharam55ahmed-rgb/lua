"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  Armchair,
  Box,
  ChevronLeft,
  ChevronRight,
  Images,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { GalleryImage, VehicleShowcase360 } from "@/types";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

interface Vehicle360ViewerProps {
  vehicleName: string;
  studioImage: string;
  studioAlt: string;
  gallery: GalleryImage[];
  frames360?: string[];
  showcase360?: VehicleShowcase360;
  features?: string[];
}

type ViewerMode = "exterior" | "interior" | "gallery";
type AmbientMood = "natural" | "purple" | "gold" | "blue";

const AMBIENT_MOODS: {
  id: AmbientMood;
  labelAr: string;
  labelEn: string;
  swatch: string;
  overlayStyle: string;
}[] = [
  {
    id: "natural",
    labelAr: "طبيعي",
    labelEn: "Natural",
    swatch: "#f3f4f6",
    overlayStyle: "none",
  },
  {
    id: "purple",
    labelAr: "بنفسجي لوا",
    labelEn: "LUA Purple",
    swatch: "#a855f7",
    overlayStyle:
      "radial-gradient(70% 60% at 50% 45%, rgba(168,85,247,0.14) 0%, rgba(130,54,144,0.08) 60%, transparent 100%)",
  },
  {
    id: "gold",
    labelAr: "ذهبي دافئ",
    labelEn: "Warm Gold",
    swatch: "#f9cc10",
    overlayStyle:
      "radial-gradient(70% 60% at 50% 45%, rgba(249,204,16,0.12) 0%, rgba(217,119,6,0.06) 60%, transparent 100%)",
  },
  {
    id: "blue",
    labelAr: "أزرق ملكي",
    labelEn: "Royal Blue",
    swatch: "#38bdf8",
    overlayStyle:
      "radial-gradient(70% 60% at 50% 45%, rgba(56,189,248,0.14) 0%, rgba(37,99,235,0.06) 60%, transparent 100%)",
  },
];

export function Vehicle360Viewer({
  vehicleName,
  studioImage,
  studioAlt,
  gallery,
  showcase360,
}: Vehicle360ViewerProps) {
  const { isEn } = useLanguage();
  const [mode, setMode] = useState<ViewerMode>("exterior");
  const [galleryIndex, setGalleryIndex] = useState(0);

  // Interactive 3D WebGL Viewer state
  const [autoSpin, setAutoSpin] = useState(true);
  const [resetTick, setResetTick] = useState(0);
  const [modelLoaded, setModelLoaded] = useState(false);

  // Full-frame interior state (default 1x uncropped natural view)
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [interiorZoomed, setInteriorZoomed] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [ambientMood, setAmbientMood] = useState<AmbientMood>("natural");

  const panStartRef = useRef<{
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const sketchfabUid = showcase360?.sketchfabUid;
  const hasInterior = Boolean(showcase360?.interior);
  const currentGallery = gallery[galleryIndex] ?? gallery[0];
  const currentAmbient =
    AMBIENT_MOODS.find((m) => m.id === ambientMood) ?? AMBIENT_MOODS[0];

  const embedUrl = sketchfabUid
    ? `https://sketchfab.com/models/${sketchfabUid}/embed?autostart=1&autospin=${
        autoSpin ? 0.16 : 0
      }&ui_theme=dark&ui_infos=0&ui_stop=0&ui_inspector=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_annotations=0&ui_hint=2&preload=1&dnt=1`
    : null;

  // Interior pan handlers (active only when zoomed in)
  const handleInteriorPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== "interior" || !interiorZoomed) return;
    if ((e.target as HTMLElement).closest("button")) return;
    setIsPanning(true);
    panStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: pan.x,
      startY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleInteriorPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning || !panStartRef.current) return;
    const dx = e.clientX - panStartRef.current.clientX;
    const dy = e.clientY - panStartRef.current.clientY;
    const nextX = Math.max(-16, Math.min(16, panStartRef.current.startX + dx * 0.06));
    const nextY = Math.max(-12, Math.min(12, panStartRef.current.startY + dy * 0.05));
    setPan({ x: nextX, y: nextY });
  };

  const handleInteriorPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    setIsPanning(false);
    panStartRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative mb-10 sm:mb-12">
      {/* Main Dark Showroom Stage */}
      <div
        className={cn(
          "relative flex flex-col rounded-[20px] overflow-hidden border border-[rgba(130,54,144,0.28)] shadow-[0_24px_60px_-28px_rgba(24,8,28,0.65)]",
          "bg-[radial-gradient(ellipse_at_50%_22%,#301438_0%,#16091a_56%,#0a040c_100%)]"
        )}
      >
        {/* Top Glassmorphism Controls HUD */}
        <div className="relative z-30 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 bg-[#120616]/90 border-b border-white/10 backdrop-blur-md">
          {/* 3-Mode Pill Switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#1b0b20] text-white border border-white/12 shadow-md">
            <button
              type="button"
              onClick={() => setMode("exterior")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer",
                mode === "exterior"
                  ? "bg-[#f9cc10] text-[#321537]"
                  : "text-white/80 hover:text-white"
              )}
            >
              <Box className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? "360° 3D Model" : "360° مجسم 3D"}</span>
            </button>

            {hasInterior && (
              <button
                type="button"
                onClick={() => {
                  setPan({ x: 0, y: 0 });
                  setInteriorZoomed(false);
                  setMode("interior");
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer",
                  mode === "interior"
                    ? "bg-[#f9cc10] text-[#321537]"
                    : "text-white/85 hover:text-white"
                )}
              >
                <Armchair className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isEn ? "Interior" : "المقصورة الداخلية"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMode("gallery")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer",
                mode === "gallery"
                  ? "bg-[#f9cc10] text-[#321537]"
                  : "text-white/80 hover:text-white"
              )}
            >
              <Images className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isEn
                  ? `Gallery (${gallery.length})`
                  : `المعرض (${gallery.length})`}
              </span>
            </button>
          </div>

          {/* Context-Aware Action Toolbar */}
          {mode === "exterior" && embedUrl && (
            <div className="flex items-center gap-1.5">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-white/90 border border-white/15">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#f9cc10]" aria-hidden="true" />
                <span>{isEn ? "Real-Time 3D Orbit" : "مجسم 3D تفاعلي حقيقي"}</span>
              </span>

              <button
                type="button"
                onClick={() => {
                  setModelLoaded(false);
                  setAutoSpin((v) => !v);
                }}
                aria-label={
                  autoSpin
                    ? isEn
                      ? "Pause 3D auto-spin"
                      : "إيقاف الدوران التلقائي"
                    : isEn
                    ? "Start 3D auto-spin"
                    : "تشغيل الدوران التلقائي"
                }
                title={autoSpin ? (isEn ? "Pause Spin" : "إيقاف الدوران") : isEn ? "Auto Spin" : "دوران تلقائي"}
                className={cn(
                  "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer",
                  autoSpin
                    ? "bg-[#823690] text-white border-[#823690]"
                    : "bg-white/10 text-white border-white/15 hover:bg-[#f9cc10] hover:text-[#321537]"
                )}
              >
                {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">
                  {autoSpin ? (isEn ? "Spinning" : "دوران تلقائي") : isEn ? "Spin" : "تدوير"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setModelLoaded(false);
                  setResetTick((t) => t + 1);
                }}
                aria-label={isEn ? "Reset 3D Camera" : "إعادة ضبط زاوية المجسم"}
                title={isEn ? "Reset View" : "إعادة الضبط"}
                className="grid place-items-center w-8 h-8 rounded-full bg-white/10 text-white border border-white/15 hover:bg-[#f9cc10] hover:text-[#321537] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {mode === "interior" && (
            <div className="flex items-center gap-1.5">
              {/* Optional subtle ambient mood swatches (Natural is default clear view) */}
              <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
                <Sparkles className="w-3 h-3 text-[#f9cc10]" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-white/85">
                  {isEn ? "Lighting" : "الإضاءة"}:
                </span>
                {AMBIENT_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setAmbientMood(m.id)}
                    title={isEn ? m.labelEn : m.labelAr}
                    aria-label={isEn ? m.labelEn : m.labelAr}
                    className={cn(
                      "w-3.5 h-3.5 rounded-full border transition-transform cursor-pointer",
                      ambientMood === m.id
                        ? "border-white scale-125 ring-2 ring-[#f9cc10]/60"
                        : "border-white/30 opacity-75 hover:opacity-100"
                    )}
                    style={{ backgroundColor: m.swatch }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setInteriorZoomed((z) => {
                    if (z) setPan({ x: 0, y: 0 });
                    return !z;
                  });
                }}
                title={interiorZoomed ? (isEn ? "Fit Full Cabin" : "عرض كامل") : isEn ? "Zoom In" : "تكبير"}
                className={cn(
                  "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer",
                  interiorZoomed
                    ? "bg-[#f9cc10] text-[#321537] border-[#f9cc10]"
                    : "bg-white/10 text-white border-white/15 hover:bg-[#f9cc10] hover:text-[#321537]"
                )}
              >
                {interiorZoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                <span>{interiorZoomed ? (isEn ? "1x View" : "عرض كامل") : isEn ? "Zoom" : "تقريب"}</span>
              </button>

              {(interiorZoomed || pan.x !== 0 || pan.y !== 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setInteriorZoomed(false);
                    setPan({ x: 0, y: 0 });
                  }}
                  title={isEn ? "Reset view" : "إعادة التمركز"}
                  className="grid place-items-center w-8 h-8 rounded-full bg-white/10 text-white border border-white/15 hover:bg-[#f9cc10] hover:text-[#321537] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Viewport: REAL INTERACTIVE 3D WEBGL MODEL */}
        {mode === "exterior" && (
          <div className="relative h-[340px] sm:h-[410px] lg:h-[460px] w-full bg-[#120616]">
            {embedUrl ? (
              <>
                <iframe
                  key={`${sketchfabUid}-${autoSpin}-${resetTick}`}
                  title={
                    isEn
                      ? `${vehicleName} Interactive 3D Model`
                      : `مجسم ثلاثي الأبعاد تفاعلي — ${vehicleName}`
                  }
                  src={embedUrl}
                  allow="autoplay; fullscreen; xr-spatial-tracking"
                  allowFullScreen
                  loading="eager"
                  onLoad={() => setModelLoaded(true)}
                  className="w-full h-full border-0 block"
                />

                {/* Smooth Studio Loading Overlay until WebGL scene initializes */}
                <div
                  className={cn(
                    "absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_50%_35%,#2b1133_0%,#120616_75%)] transition-opacity duration-500",
                    modelLoaded ? "opacity-0 pointer-events-none" : "opacity-100"
                  )}
                >
                  <div className="relative w-44 h-28 opacity-45">
                    <Image
                      src={studioImage}
                      alt={studioAlt}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1c0b22]/90 border border-[#f9cc10]/40 text-white text-xs font-semibold shadow-lg">
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-[#f9cc10] border-t-transparent animate-spin" />
                    <span>
                      {isEn
                        ? "Loading 3D vehicle..."
                        : "جارٍ تحميل المجسم ثلاثي الأبعاد..."}
                    </span>
                  </div>
                </div>

                {/* Non-blocking Orbit Hint */}
                <div className="pointer-events-none absolute bottom-10 sm:bottom-11 start-4 z-20">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#120616]/85 text-white/90 border border-white/15 backdrop-blur-md shadow-md">
                    <MoveHorizontal className="w-3.5 h-3.5 text-[#f9cc10]" aria-hidden="true" />
                    <span>
                      {isEn
                        ? "Drag to orbit 360° freely • Scroll to zoom"
                        : "اسحب لتدوير السيارة 360° بحرية • مرّر للتكبير"}
                    </span>
                  </span>
                </div>
              </>
            ) : (
              /* Fallback if sketchfabUid is absent */
              <div className="w-full h-full flex items-center justify-center p-6 pb-12">
                <Image
                  src={studioImage}
                  alt={studioAlt}
                  width={1200}
                  height={800}
                  className="w-full h-full max-h-[300px] object-contain"
                />
              </div>
            )}
          </div>
        )}

        {/* Viewport: FULL-FRAME UNCROPPED INTERIOR VIEW */}
        {mode === "interior" && showcase360?.interior && (
          <div
            onDragStart={(e) => e.preventDefault()}
            onPointerDown={handleInteriorPointerDown}
            onPointerMove={handleInteriorPointerMove}
            onPointerUp={handleInteriorPointerUp}
            onPointerCancel={handleInteriorPointerUp}
            className={cn(
              "relative h-[340px] sm:h-[410px] lg:h-[460px] bg-[#0d0510] overflow-hidden select-none touch-none flex items-center justify-center",
              interiorZoomed
                ? isPanning
                  ? "cursor-grabbing"
                  : "cursor-grab"
                : "cursor-default"
            )}
          >
            {/* Full-Frame 1x Uncropped Interior Photo (zoom & pan only when user zooms in) */}
            <div
              className="relative w-full h-full flex items-center justify-center"
              style={{
                transform: `scale(${interiorZoomed ? 1.45 : 1}) translate3d(${
                  pan.x
                }%, ${pan.y}%, 0)`,
                transition: isPanning ? "none" : "transform 0.25s ease-out",
                transformOrigin: "center center",
              }}
            >
              <Image
                src={showcase360.interior}
                alt={`${vehicleName} — ${isEn ? "Interior Cabin" : "المقصورة الداخلية"}`}
                fill
                priority
                draggable={false}
                sizes="(max-width: 1023px) 100vw, 1100px"
                className="object-contain pointer-events-none"
              />

              {currentAmbient.overlayStyle !== "none" && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-all duration-300"
                  style={{ background: currentAmbient.overlayStyle }}
                />
              )}
            </div>

            {/* Minimal Clean Caption Pill */}
            <div className="absolute bottom-11 sm:bottom-12 inset-x-4 z-20 flex items-center justify-between gap-2 pointer-events-none">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#16091a]/88 text-white backdrop-blur-sm border border-white/10">
                {isEn
                  ? `${vehicleName} — Interior Cabin`
                  : `المقصورة الداخلية — ${vehicleName}`}
              </span>
              {interiorZoomed && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#16091a]/88 text-[#f9cc10] backdrop-blur-sm">
                  {isEn ? "Drag to pan" : "اسحب للتحريك"}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Viewport: PHOTO GALLERY (100% same vehicle photos only) */}
        {mode === "gallery" && (
          <div className="relative h-[340px] sm:h-[410px] lg:h-[460px] flex items-center justify-center pb-11 sm:pb-12">
            <Image
              src={currentGallery.src}
              alt={currentGallery.alt}
              width={1536}
              height={1024}
              sizes="(max-width: 1023px) 100vw, 1000px"
              className={cn(
                "w-full h-full max-h-[340px] sm:max-h-[370px]",
                currentGallery.kind === "studio"
                  ? "object-contain p-5 sm:p-8 drop-shadow-[0_14px_20px_rgba(0,0,0,0.6)]"
                  : "object-contain px-4"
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
                  className="absolute top-1/2 -translate-y-1/2 start-3 sm:start-4 z-10 grid place-items-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/92 text-[#321537] shadow-lg hover:bg-[#f9cc10] transition-colors cursor-pointer"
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
                  className="absolute top-1/2 -translate-y-1/2 end-3 sm:end-4 z-10 grid place-items-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/92 text-[#321537] shadow-lg hover:bg-[#f9cc10] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="absolute bottom-11 sm:bottom-12 inset-x-4 flex items-center justify-between gap-2 pointer-events-none">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#16091a]/88 text-white backdrop-blur-sm">
                {currentGallery.caption}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#16091a]/88 text-white backdrop-blur-sm">
                {galleryIndex + 1} / {gallery.length}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Compact Overlapping Bottom Thumbnail Strip */}
      <div className="relative z-20 -mt-7 sm:-mt-8 px-4 flex justify-center">
        <div className="inline-flex items-center gap-2 p-1.5 sm:p-2 rounded-[14px] bg-white/95 backdrop-blur-md border border-[rgba(50,21,55,0.12)] shadow-[0_14px_38px_-14px_rgba(30,10,34,0.35)] overflow-x-auto max-w-full">
          {/* Interactive 3D 360° Tile */}
          <button
            type="button"
            onClick={() => setMode("exterior")}
            aria-pressed={mode === "exterior"}
            className={cn(
              "relative w-[76px] sm:w-[94px] aspect-[3/2] rounded-[10px] overflow-hidden border-2 shrink-0 flex flex-col items-center justify-center gap-0.5 bg-[#230e29] text-white transition-all cursor-pointer",
              mode === "exterior"
                ? "border-[#f9cc10] ring-2 ring-[#f9cc10]/40"
                : "border-transparent opacity-85 hover:opacity-100"
            )}
          >
            <Box className="w-4 h-4 text-[#f9cc10]" aria-hidden="true" />
            <span className="text-[11px] font-bold tracking-wider">3D 360°</span>
          </button>

          {/* Vehicle Gallery Thumbnails */}
          {gallery.map((img, idx) => {
            const isInteriorThumb =
              hasInterior && img.src === showcase360?.interior;
            const active = isInteriorThumb
              ? mode === "interior"
              : mode === "gallery" && galleryIndex === idx;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (isInteriorThumb) {
                    setPan({ x: 0, y: 0 });
                    setInteriorZoomed(false);
                    setMode("interior");
                  } else {
                    setGalleryIndex(idx);
                    setMode("gallery");
                  }
                }}
                aria-label={img.caption}
                aria-pressed={active}
                className={cn(
                  "relative w-[76px] sm:w-[94px] aspect-[3/2] rounded-[10px] overflow-hidden border-2 shrink-0 transition-all cursor-pointer",
                  img.kind === "studio" ? "bg-[#220e28]" : "bg-[#16091a]",
                  active
                    ? "border-[#823690] ring-2 ring-[#823690]/35"
                    : "border-transparent opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={224}
                  height={150}
                  className={cn(
                    "w-full h-full",
                    img.kind === "studio" ? "object-contain p-1" : "object-cover"
                  )}
                />
                {isInteriorThumb && (
                  <span className="absolute bottom-0.5 inset-x-0.5 text-center rounded bg-[#16091a]/85 text-white text-[9px] font-bold py-0.5">
                    {isEn ? "Interior" : "المقصورة"}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
