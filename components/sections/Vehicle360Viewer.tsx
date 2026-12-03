"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Armchair,
  ChevronLeft,
  ChevronRight,
  Images,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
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

interface SectorFrame {
  src: string;
  mirrored: boolean;
  yawDeg: number;
  shiftX: number;
  labelAr: string;
  labelEn: string;
}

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
  frames360,
  showcase360,
}: Vehicle360ViewerProps) {
  const { isEn } = useLanguage();
  const [mode, setMode] = useState<ViewerMode>("exterior");
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [angle, setAngle] = useState(45);
  const [autoRotate, setAutoRotate] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Full-frame interior state (default 1x uncropped natural view)
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [interiorZoomed, setInteriorZoomed] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [ambientMood, setAmbientMood] = useState<AmbientMood>("natural");

  const dragStartRef = useRef<{
    x: number;
    startAngle: number;
    lastX: number;
    lastTime: number;
    velocityDegPerFrame: number;
  } | null>(null);
  const panStartRef = useRef<{
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
  } | null>(null);
  const animRafRef = useRef<number | null>(null);
  const inertiaRafRef = useRef<number | null>(null);

  const hasInterior = Boolean(showcase360?.interior);

  // Preload matching studio cutouts & interior so 360° spin has zero flicker
  useEffect(() => {
    if (typeof window === "undefined") return;
    const urls = [
      studioImage,
      showcase360?.front,
      showcase360?.front34,
      showcase360?.side,
      showcase360?.rear34,
      showcase360?.rear,
      showcase360?.interior,
      ...(frames360 ?? []),
    ].filter((u): u is string => Boolean(u));

    urls.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, [studioImage, showcase360, frames360]);

  // Continuous exterior 360° turntable spin
  useEffect(() => {
    if (!autoRotate || mode !== "exterior" || isDragging) return;
    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      setAngle((prev) => (prev + dt * 0.048) % 360);
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [autoRotate, mode, isDragging]);

  useEffect(() => {
    return () => {
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      if (inertiaRafRef.current) cancelAnimationFrame(inertiaRafRef.current);
    };
  }, []);

  const normalizedAngle = ((angle % 360) + 360) % 360;
  const rad = (normalizedAngle * Math.PI) / 180;

  // Orbit dot along the compact 360 turntable ellipse (cx=300, cy=50, rx=268, ry=30)
  const dotX = 300 + 268 * Math.cos(rad);
  const dotY = 50 + 30 * Math.sin(rad);

  const animateToAngle = useCallback(
    (targetAngle: number) => {
      setAutoRotate(false);
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      if (inertiaRafRef.current) cancelAnimationFrame(inertiaRafRef.current);
      setMode("exterior");

      const start = ((angle % 360) + 360) % 360;
      const target = ((targetAngle % 360) + 360) % 360;
      let diff = target - start;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;

      const duration = 360;
      const t0 = performance.now();

      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const ease = 1 - Math.pow(1 - p, 3);
        setAngle(start + diff * ease);
        if (p < 1) {
          animRafRef.current = requestAnimationFrame(tick);
        }
      };
      animRafRef.current = requestAnimationFrame(tick);
    },
    [angle]
  );

  // Same-car-only 8-sector angle resolution (never swaps to street photos or another car)
  const currentSector: SectorFrame = useMemo(() => {
    if (frames360 && frames360.length > 0) {
      const idx =
        Math.floor((normalizedAngle / 360) * frames360.length) %
        frames360.length;
      return {
        src: frames360[idx],
        mirrored: false,
        yawDeg: 0,
        shiftX: 0,
        labelAr: "عرض 360°",
        labelEn: "360° View",
      };
    }

    const front34Src = showcase360?.front34 ?? studioImage;
    const frontSrc = showcase360?.front;
    const sideSrc = showcase360?.side;
    const rear34Src = showcase360?.rear34;
    const rearSrc = showcase360?.rear;

    const sector = Math.floor(((normalizedAngle + 22.5) % 360) / 45);
    const sectorCenter = sector * 45;
    const rawOffset =
      (((normalizedAngle - sectorCenter + 540) % 360) - 180) / 22.5;
    const sectorOffset = Math.max(-1, Math.min(1, rawOffset));
    const yawDeg = sectorOffset * 16;
    const shiftX = sectorOffset * 10;

    switch (sector) {
      case 0: // 0° Front
        return {
          src: frontSrc ?? front34Src,
          mirrored: false,
          yawDeg: frontSrc ? yawDeg : yawDeg - 8,
          shiftX,
          labelAr: "الواجهة الأمامية",
          labelEn: "Front View",
        };

      case 1: // 45° Front-Left 3/4
        return {
          src: front34Src,
          mirrored: false,
          yawDeg,
          shiftX,
          labelAr: "أمامي جانبي (يسار)",
          labelEn: "Front 3/4 Left",
        };

      case 2: // 90° Left Side
        return {
          src: sideSrc ?? front34Src,
          mirrored: false,
          yawDeg: sideSrc ? yawDeg : yawDeg + 10,
          shiftX,
          labelAr: "المنظر الجانبي",
          labelEn: "Side Profile",
        };

      case 3: // 135° Rear-Left 3/4
        return {
          src: rear34Src ?? rearSrc ?? sideSrc ?? front34Src,
          mirrored: false,
          yawDeg: rear34Src ? yawDeg : yawDeg + 8,
          shiftX,
          labelAr: rear34Src || rearSrc ? "خلفي جانبي (يسار)" : "الجانب الأيسر",
          labelEn: rear34Src || rearSrc ? "Rear 3/4 Left" : "Left Profile",
        };

      case 4: // 180° Direct Rear
        return {
          src: rearSrc ?? rear34Src ?? sideSrc ?? front34Src,
          mirrored: !rearSrc && !rear34Src && !sideSrc,
          yawDeg: rearSrc ? yawDeg : yawDeg + 6,
          shiftX,
          labelAr: rearSrc || rear34Src ? "الواجهة الخلفية" : "منظر دائري",
          labelEn: rearSrc || rear34Src ? "Rear View" : "Turntable View",
        };

      case 5: // 225° Rear-Right 3/4
        return {
          src: rear34Src ?? rearSrc ?? sideSrc ?? front34Src,
          mirrored: true,
          yawDeg: rear34Src ? yawDeg : yawDeg - 8,
          shiftX,
          labelAr: rear34Src || rearSrc ? "خلفي جانبي (يمين)" : "الجانب الأيمن",
          labelEn: rear34Src || rearSrc ? "Rear 3/4 Right" : "Right Profile",
        };

      case 6: // 270° Right Side
        return {
          src: sideSrc ?? front34Src,
          mirrored: true,
          yawDeg: sideSrc ? yawDeg : yawDeg - 10,
          shiftX,
          labelAr: "الجانب الأيمن",
          labelEn: "Right Profile",
        };

      case 7: // 315° Front-Right 3/4
      default:
        return {
          src: front34Src,
          mirrored: true,
          yawDeg,
          shiftX,
          labelAr: "أمامي جانبي (يمين)",
          labelEn: "Front 3/4 Right",
        };
    }
  }, [frames360, normalizedAngle, showcase360, studioImage]);

  // Dynamic quick-jump angle presets (only angles that actually exist for this car)
  const anglePresets = useMemo(() => {
    const list: { deg: number; ar: string; en: string }[] = [];
    if (showcase360?.front) {
      list.push({ deg: 0, ar: "أمامي", en: "Front" });
    }
    list.push({ deg: 45, ar: "أمامي جانبي", en: "Front 3/4" });
    if (showcase360?.side) {
      list.push({ deg: 90, ar: "جانبي", en: "Side" });
    }
    if (showcase360?.rear || showcase360?.rear34) {
      list.push({ deg: 180, ar: "خلفي", en: "Rear" });
    }
    list.push({ deg: 315, ar: "الجانب الآخر", en: "Opposite" });
    return list;
  }, [showcase360]);

  const currentGallery = gallery[galleryIndex] ?? gallery[0];
  const currentAmbient =
    AMBIENT_MOODS.find((m) => m.id === ambientMood) ?? AMBIENT_MOODS[0];

  // Exterior mouse/touch drag with inertial glide
  const handleExteriorPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== "exterior") return;
    if ((e.target as HTMLElement).closest("button")) return;
    if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
    if (inertiaRafRef.current) cancelAnimationFrame(inertiaRafRef.current);
    setAutoRotate(false);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      startAngle: angle,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityDegPerFrame: 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleExteriorPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const now = performance.now();
    const dt = Math.max(8, now - dragStartRef.current.lastTime);
    const stepDeltaDeg = (e.clientX - dragStartRef.current.lastX) * 0.95;
    dragStartRef.current.velocityDegPerFrame = (stepDeltaDeg / dt) * 16;
    dragStartRef.current.lastX = e.clientX;
    dragStartRef.current.lastTime = now;

    const totalDeltaX = e.clientX - dragStartRef.current.x;
    setAngle(dragStartRef.current.startAngle + totalDeltaX * 0.95);
  };

  const handleExteriorPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    const initialVelocity = dragStartRef.current?.velocityDegPerFrame ?? 0;
    dragStartRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (Math.abs(initialVelocity) > 0.35) {
      let vel = Math.max(-24, Math.min(24, initialVelocity));
      const glide = () => {
        vel *= 0.91;
        if (Math.abs(vel) < 0.08) {
          inertiaRafRef.current = null;
          return;
        }
        setAngle((prev) => prev + vel);
        inertiaRafRef.current = requestAnimationFrame(glide);
      };
      inertiaRafRef.current = requestAnimationFrame(glide);
    }
  };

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
      {/* Compact Dark Studio Showroom Stage */}
      <div
        className={cn(
          "relative flex flex-col rounded-[20px] overflow-hidden border border-[rgba(130,54,144,0.28)] shadow-[0_24px_60px_-28px_rgba(24,8,28,0.65)]",
          "bg-[radial-gradient(ellipse_at_50%_22%,#301438_0%,#16091a_56%,#0a040c_100%)]"
        )}
      >
        {/* Compact Top Controls HUD */}
        <div className="relative z-30 flex flex-wrap items-center justify-between gap-2 px-3.5 pt-3 pb-1 sm:px-5 sm:pt-3.5">
          {/* 3-Mode Pill Switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#1b0b20]/90 text-white border border-white/12 backdrop-blur-md shadow-md">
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
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? "360° Exterior" : "360° خارجي"}</span>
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
          {mode === "exterior" && (
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-white border border-white/15 backdrop-blur-md">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#f9cc10]" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {isEn ? currentSector.labelEn : currentSector.labelAr}
                </span>
                <strong className="text-[#f9cc10] tabular-nums" dir="ltr">
                  {Math.round(normalizedAngle)}°
                </strong>
              </span>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                aria-label={
                  autoRotate
                    ? isEn
                      ? "Pause rotation"
                      : "إيقاف الدوران التلقائي"
                    : isEn
                    ? "Auto rotate"
                    : "دوران تلقائي"
                }
                title={autoRotate ? (isEn ? "Pause" : "إيقاف") : isEn ? "Auto Spin" : "دوران تلقائي"}
                className={cn(
                  "grid place-items-center w-8 h-8 rounded-full border transition-colors cursor-pointer",
                  autoRotate
                    ? "bg-[#823690] text-white border-[#823690]"
                    : "bg-white/10 text-white border-white/15 hover:bg-[#f9cc10] hover:text-[#321537]"
                )}
              >
                {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={isEn ? "Toggle zoom" : "تكبير / تصغير"}
                title={isEn ? "Zoom" : "تكبير"}
                className={cn(
                  "grid place-items-center w-8 h-8 rounded-full border transition-colors cursor-pointer",
                  zoomed
                    ? "bg-[#f9cc10] text-[#321537] border-[#f9cc10]"
                    : "bg-white/10 text-white border-white/15 hover:bg-[#f9cc10] hover:text-[#321537]"
                )}
              >
                {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  animateToAngle(45);
                }}
                aria-label={isEn ? "Reset angle" : "إعادة ضبط الزاوية"}
                title={isEn ? "Reset" : "إعادة ضبط"}
                className="grid place-items-center w-8 h-8 rounded-full bg-white/10 text-white border border-white/15 hover:bg-[#f9cc10] hover:text-[#321537] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {mode === "interior" && (
            <div className="flex items-center gap-1.5">
              {/* Optional subtle ambient mood swatches (Natural is default clear view) */}
              <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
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

        {/* Viewport: EXTERIOR 360° */}
        {mode === "exterior" && (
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
            onDragStart={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") animateToAngle(normalizedAngle - 45);
              if (e.key === "ArrowRight") animateToAngle(normalizedAngle + 45);
            }}
            onPointerDown={handleExteriorPointerDown}
            onPointerMove={handleExteriorPointerMove}
            onPointerUp={handleExteriorPointerUp}
            onPointerCancel={handleExteriorPointerUp}
            className={cn(
              "relative h-[295px] sm:h-[350px] lg:h-[390px] flex flex-col items-center justify-center px-10 sm:px-16 pb-11 sm:pb-12 select-none touch-none",
              isDragging ? "cursor-grabbing" : "cursor-grab"
            )}
          >
            {/* Dynamic Overhead Studio Spotlight */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none transition-all duration-150"
              style={{
                background: `radial-gradient(60% 52% at ${
                  50 + Math.sin(rad) * 16
                }% 42%, rgba(255,255,255,0.14) 0%, rgba(168,85,247,0.1) 46%, transparent 78%)`,
              }}
            />

            {/* Side Spin Arrow Buttons (< / >) */}
            <button
              type="button"
              onClick={() => animateToAngle(normalizedAngle - 45)}
              aria-label={isEn ? "Rotate left 45 degrees" : "تدوير لليسار 45 درجة"}
              className="absolute left-2 sm:left-4 top-[42%] -translate-y-1/2 z-20 grid place-items-center w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-[#f9cc10] text-white hover:text-[#321537] border border-white/20 backdrop-blur-md transition-colors cursor-pointer shadow-lg"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              type="button"
              onClick={() => animateToAngle(normalizedAngle + 45)}
              aria-label={isEn ? "Rotate right 45 degrees" : "تدوير لليمين 45 درجة"}
              className="absolute right-2 sm:right-4 top-[42%] -translate-y-1/2 z-20 grid place-items-center w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-[#f9cc10] text-white hover:text-[#321537] border border-white/20 backdrop-blur-md transition-colors cursor-pointer shadow-lg"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Compact Simulator Car Container */}
            <div
              className="relative z-10 w-full max-w-[540px] h-[165px] sm:h-[215px] lg:h-[245px] flex items-center justify-center transition-transform duration-200 ease-out"
              style={{
                perspective: "1200px",
                transform: `scale(${zoomed ? 1.15 : 1})`,
              }}
            >
              {/* Grounded Contact Shadow directly under tires */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[74%] h-[32px] rounded-full blur-md"
                style={{
                  background:
                    "radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, rgba(130,54,144,0.2) 50%, transparent 78%)",
                }}
              />

              <div
                className="relative w-full h-full flex items-center justify-center"
                style={{
                  transform: `translateX(${currentSector.shiftX}px) rotateY(${currentSector.yawDeg}deg)`,
                  transition: isDragging ? "none" : "transform 0.16s ease-out",
                }}
              >
                <div
                  className="relative w-full h-full flex items-center justify-center"
                  style={{
                    transform: `scaleX(${currentSector.mirrored ? -1 : 1})`,
                  }}
                >
                  <Image
                    src={currentSector.src}
                    alt={`${studioAlt} — ${isEn ? currentSector.labelEn : currentSector.labelAr}`}
                    width={1200}
                    height={800}
                    priority
                    draggable={false}
                    sizes="(max-width: 1023px) 90vw, 560px"
                    className="w-full h-full max-h-[160px] sm:max-h-[210px] lg:max-h-[240px] object-contain mx-auto pointer-events-none drop-shadow-[0_14px_20px_rgba(0,0,0,0.6)]"
                  />
                </div>
              </div>
            </div>

            {/* Luminous 360° Turntable Elliptical Ring directly beneath tires */}
            <div
              aria-hidden="true"
              className="relative z-0 w-full max-w-[580px] -mt-7 sm:-mt-9 pointer-events-none"
            >
              <svg viewBox="0 0 600 84" className="w-full h-auto overflow-visible">
                <defs>
                  <linearGradient id="lua-showroom-ring" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(168,85,247,0.12)" />
                    <stop offset="50%" stopColor="rgba(249,204,16,0.82)" />
                    <stop offset="100%" stopColor="rgba(168,85,247,0.12)" />
                  </linearGradient>
                </defs>
                <ellipse
                  cx="300"
                  cy="50"
                  rx="268"
                  ry="30"
                  fill="none"
                  stroke="url(#lua-showroom-ring)"
                  strokeWidth="2.2"
                />
                <ellipse
                  cx="300"
                  cy="50"
                  rx="232"
                  ry="22"
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1"
                  strokeDasharray="6 6"
                />
                <circle cx={dotX} cy={dotY} r="9" fill="rgba(249,204,16,0.34)" />
                <circle
                  cx={dotX}
                  cy={dotY}
                  r="5"
                  fill="#f9cc10"
                  stroke="#1c0a22"
                  strokeWidth="2"
                />
              </svg>
            </div>

            {/* Dynamic Angle Presets + Subtle Mouse Spin Hint */}
            <div className="relative z-20 -mt-1 flex flex-wrap items-center justify-center gap-1.5 px-2">
              {anglePresets.map((preset) => {
                const dist = Math.abs(
                  ((normalizedAngle - preset.deg + 540) % 360) - 180
                );
                const active = dist <= 22;
                return (
                  <button
                    key={preset.deg}
                    type="button"
                    onClick={() => animateToAngle(preset.deg)}
                    className={cn(
                      "px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer border",
                      active
                        ? "bg-[#f9cc10] text-[#321537] border-[#f9cc10]"
                        : "bg-[#1a0b1f]/85 text-white/85 border-white/15 hover:text-white hover:border-[#f9cc10]/60"
                    )}
                  >
                    {isEn ? preset.en : preset.ar}
                  </button>
                );
              })}
            </div>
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
              "relative h-[295px] sm:h-[350px] lg:h-[390px] bg-[#0d0510] overflow-hidden select-none touch-none flex items-center justify-center",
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
          <div className="relative h-[295px] sm:h-[350px] lg:h-[390px] flex items-center justify-center pb-11 sm:pb-12">
            <Image
              src={currentGallery.src}
              alt={currentGallery.alt}
              width={1536}
              height={1024}
              sizes="(max-width: 1023px) 100vw, 1000px"
              className={cn(
                "w-full h-full max-h-[305px] sm:max-h-[330px]",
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

      {/* Compact Overlapping Bottom Thumbnail Strip (de-duplicated, same car only) */}
      <div className="relative z-20 -mt-7 sm:-mt-8 px-4 flex justify-center">
        <div className="inline-flex items-center gap-2 p-1.5 sm:p-2 rounded-[14px] bg-white/95 backdrop-blur-md border border-[rgba(50,21,55,0.12)] shadow-[0_14px_38px_-14px_rgba(30,10,34,0.35)] overflow-x-auto max-w-full">
          {/* 360° Interactive Tile */}
          <button
            type="button"
            onClick={() => animateToAngle(45)}
            aria-pressed={mode === "exterior"}
            className={cn(
              "relative w-[76px] sm:w-[94px] aspect-[3/2] rounded-[10px] overflow-hidden border-2 shrink-0 flex flex-col items-center justify-center gap-0.5 bg-[#230e29] text-white transition-all cursor-pointer",
              mode === "exterior"
                ? "border-[#f9cc10] ring-2 ring-[#f9cc10]/40"
                : "border-transparent opacity-85 hover:opacity-100"
            )}
          >
            <RotateCw className="w-4 h-4 text-[#f9cc10]" aria-hidden="true" />
            <span className="text-[11px] font-bold tracking-wider">360°</span>
          </button>

          {/* Vehicle Gallery Thumbnails (all genuine views of this exact car) */}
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
