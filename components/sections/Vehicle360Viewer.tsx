"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Armchair,
  ChevronLeft,
  ChevronRight,
  Compass,
  DoorOpen,
  Images,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
  X,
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

type ViewerMode = "exterior" | "doors" | "interior" | "gallery";
type AmbientMood = "purple" | "gold" | "blue" | "natural";

interface SectorFrame {
  kind: "cutout" | "photo";
  src: string;
  mirrored: boolean;
  yawDeg: number;
  shiftX: number;
  labelAr: string;
  labelEn: string;
  canEnterDoor: boolean;
}

const AMBIENT_MOODS: {
  id: AmbientMood;
  labelAr: string;
  labelEn: string;
  swatch: string;
  overlayStyle: string;
}[] = [
  {
    id: "purple",
    labelAr: "بنفسجي لوا",
    labelEn: "LUA Purple",
    swatch: "#a855f7",
    overlayStyle:
      "radial-gradient(65% 55% at 50% 42%, rgba(168,85,247,0.22) 0%, rgba(130,54,144,0.14) 55%, rgba(16,6,20,0.45) 100%)",
  },
  {
    id: "gold",
    labelAr: "ذهبي دافئ",
    labelEn: "Warm Gold",
    swatch: "#f9cc10",
    overlayStyle:
      "radial-gradient(65% 55% at 50% 42%, rgba(249,204,16,0.2) 0%, rgba(217,119,6,0.12) 55%, rgba(20,10,6,0.42) 100%)",
  },
  {
    id: "blue",
    labelAr: "أزرق ملكي",
    labelEn: "Royal Blue",
    swatch: "#38bdf8",
    overlayStyle:
      "radial-gradient(65% 55% at 50% 42%, rgba(56,189,248,0.22) 0%, rgba(37,99,235,0.12) 55%, rgba(6,12,24,0.45) 100%)",
  },
  {
    id: "natural",
    labelAr: "طبيعي",
    labelEn: "Natural",
    swatch: "#f3f4f6",
    overlayStyle:
      "radial-gradient(70% 60% at 50% 50%, rgba(255,255,255,0) 45%, rgba(10,4,12,0.28) 100%)",
  },
];

export function Vehicle360Viewer({
  vehicleName,
  studioImage,
  studioAlt,
  gallery,
  frames360,
  showcase360,
  features = [],
}: Vehicle360ViewerProps) {
  const { isEn } = useLanguage();
  const [mode, setMode] = useState<ViewerMode>("exterior");
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [angle, setAngle] = useState(45);
  const [autoRotate, setAutoRotate] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [enteringCabin, setEnteringCabin] = useState(false);

  // Interior panorama state
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [interiorZoomed, setInteriorZoomed] = useState(false);
  const [autoPan, setAutoPan] = useState(false);
  const [autoPanDir, setAutoPanDir] = useState<1 | -1>(1);
  const [isPanning, setIsPanning] = useState(false);
  const [ambientMood, setAmbientMood] = useState<AmbientMood>("purple");
  const [activeHotspot, setActiveHotspot] = useState<number | null>(0);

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

  const hasDoorsCutout = Boolean(showcase360?.doorsOpen);
  const hasInterior = Boolean(showcase360?.interior);
  const rearPreviewSrc =
    showcase360?.rear ?? showcase360?.rear34 ?? showcase360?.rearPhoto;

  // Preload all exterior & interior assets on mount so 360° spinning is flicker-free
  useEffect(() => {
    if (typeof window === "undefined") return;
    const urls = [
      studioImage,
      showcase360?.front,
      showcase360?.front34,
      showcase360?.side,
      showcase360?.rear34,
      showcase360?.rear,
      showcase360?.rearPhoto,
      showcase360?.doorsOpen,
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

  // Gentle auto-pan sweep in interior cabin mode
  useEffect(() => {
    if (!autoPan || mode !== "interior" || isPanning) return;
    let raf = 0;
    let last = performance.now();
    let dir = autoPanDir;

    const step = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      setPan((prev) => {
        let nextX = prev.x + dir * dt * 0.0085;
        if (nextX >= 15) {
          nextX = 15;
          dir = -1;
          setAutoPanDir(-1);
        } else if (nextX <= -15) {
          nextX = -15;
          dir = 1;
          setAutoPanDir(1);
        }
        return { ...prev, x: nextX };
      });
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [autoPan, mode, isPanning, autoPanDir]);

  // Cancel animations on unmount
  useEffect(() => {
    return () => {
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      if (inertiaRafRef.current) cancelAnimationFrame(inertiaRafRef.current);
    };
  }, []);

  const normalizedAngle = ((angle % 360) + 360) % 360;
  const rad = (normalizedAngle * Math.PI) / 180;

  // Orbit dot along the 360 turntable ellipse (cx=300, cy=56, rx=268, ry=34)
  const dotX = 300 + 268 * Math.cos(rad);
  const dotY = 56 + 34 * Math.sin(rad);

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

  const triggerDoorEntry = useCallback(() => {
    if (!hasInterior && !hasDoorsCutout) return;
    setAutoRotate(false);
    if (inertiaRafRef.current) cancelAnimationFrame(inertiaRafRef.current);
    setEnteringCabin(true);
    setTimeout(() => {
      setEnteringCabin(false);
      if (hasDoorsCutout && mode === "exterior") {
        setMode("doors");
      } else if (hasInterior) {
        setPan({ x: 0, y: 0 });
        setMode("interior");
      }
    }, 420);
  }, [hasInterior, hasDoorsCutout, mode]);

  // 8-Sector Multi-Angle Resolution (0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°)
  const currentSector: SectorFrame = useMemo(() => {
    if (frames360 && frames360.length > 0) {
      const idx =
        Math.floor((normalizedAngle / 360) * frames360.length) %
        frames360.length;
      return {
        kind: "cutout",
        src: frames360[idx],
        mirrored: false,
        yawDeg: 0,
        shiftX: 0,
        labelAr: "عرض 360°",
        labelEn: "360° View",
        canEnterDoor: true,
      };
    }

    const front34Src = showcase360?.front34 ?? studioImage;
    const frontSrc = showcase360?.front;
    const sideSrc = showcase360?.side;
    const rear34Src = showcase360?.rear34;
    const rearSrc = showcase360?.rear;
    const rearPhotoSrc = showcase360?.rearPhoto;

    // 8 sectors starting at -22.5° .. +22.5° for Front (0°)
    const sector = Math.floor(((normalizedAngle + 22.5) % 360) / 45);
    const sectorCenter = sector * 45;
    const rawOffset = (((normalizedAngle - sectorCenter + 540) % 360) - 180) / 22.5;
    const sectorOffset = Math.max(-1, Math.min(1, rawOffset));
    const yawDeg = sectorOffset * 16;
    const shiftX = sectorOffset * 10;

    switch (sector) {
      case 0: // 0° Front
        if (frontSrc) {
          return {
            kind: "cutout",
            src: frontSrc,
            mirrored: false,
            yawDeg,
            shiftX,
            labelAr: "الواجهة الأمامية",
            labelEn: "Front View",
            canEnterDoor: false,
          };
        }
        return {
          kind: "cutout",
          src: front34Src,
          mirrored: false,
          yawDeg: yawDeg - 8,
          shiftX,
          labelAr: "الواجهة الأمامية",
          labelEn: "Front View",
          canEnterDoor: false,
        };

      case 1: // 45° Front-Left 3/4
        return {
          kind: "cutout",
          src: front34Src,
          mirrored: false,
          yawDeg,
          shiftX,
          labelAr: "أمامي جانبي (يسار)",
          labelEn: "Front 3/4 Left",
          canEnterDoor: true,
        };

      case 2: // 90° Left Side
        if (sideSrc) {
          return {
            kind: "cutout",
            src: sideSrc,
            mirrored: false,
            yawDeg,
            shiftX,
            labelAr: "المنظر الجانبي",
            labelEn: "Side Profile",
            canEnterDoor: true,
          };
        }
        return {
          kind: "cutout",
          src: front34Src,
          mirrored: false,
          yawDeg: yawDeg + 10,
          shiftX,
          labelAr: "المنظر الجانبي",
          labelEn: "Side Profile",
          canEnterDoor: true,
        };

      case 3: // 135° Rear-Left 3/4
        if (rear34Src) {
          return {
            kind: "cutout",
            src: rear34Src,
            mirrored: false,
            yawDeg,
            shiftX,
            labelAr: "خلفي جانبي (يسار)",
            labelEn: "Rear 3/4 Left",
            canEnterDoor: true,
          };
        }
        if (rearPhotoSrc) {
          return {
            kind: "photo",
            src: rearPhotoSrc,
            mirrored: false,
            yawDeg: sectorOffset * 6,
            shiftX: sectorOffset * 6,
            labelAr: "الواجهة الخلفية",
            labelEn: "Rear View",
            canEnterDoor: false,
          };
        }
        return {
          kind: "cutout",
          src: sideSrc ?? front34Src,
          mirrored: false,
          yawDeg: yawDeg + 8,
          shiftX,
          labelAr: "خلفي جانبي",
          labelEn: "Rear 3/4",
          canEnterDoor: true,
        };

      case 4: // 180° Direct Rear / Back
        if (rearSrc) {
          return {
            kind: "cutout",
            src: rearSrc,
            mirrored: false,
            yawDeg,
            shiftX,
            labelAr: "الواجهة الخلفية",
            labelEn: "Direct Rear",
            canEnterDoor: false,
          };
        }
        if (rear34Src) {
          return {
            kind: "cutout",
            src: rear34Src,
            mirrored: false,
            yawDeg: yawDeg + 6,
            shiftX,
            labelAr: "الواجهة الخلفية",
            labelEn: "Rear Angle",
            canEnterDoor: true,
          };
        }
        if (rearPhotoSrc) {
          return {
            kind: "photo",
            src: rearPhotoSrc,
            mirrored: false,
            yawDeg: sectorOffset * 6,
            shiftX: sectorOffset * 6,
            labelAr: "الواجهة الخلفية",
            labelEn: "Rear View",
            canEnterDoor: false,
          };
        }
        return {
          kind: "cutout",
          src: front34Src,
          mirrored: true,
          yawDeg,
          shiftX,
          labelAr: "الواجهة الخلفية",
          labelEn: "Rear Angle",
          canEnterDoor: true,
        };

      case 5: // 225° Rear-Right 3/4
        if (rear34Src) {
          return {
            kind: "cutout",
            src: rear34Src,
            mirrored: true,
            yawDeg,
            shiftX,
            labelAr: "خلفي جانبي (يمين)",
            labelEn: "Rear 3/4 Right",
            canEnterDoor: true,
          };
        }
        if (rearPhotoSrc) {
          return {
            kind: "photo",
            src: rearPhotoSrc,
            mirrored: false,
            yawDeg: sectorOffset * 6,
            shiftX: sectorOffset * 6,
            labelAr: "الواجهة الخلفية",
            labelEn: "Rear View",
            canEnterDoor: false,
          };
        }
        return {
          kind: "cutout",
          src: sideSrc ?? front34Src,
          mirrored: true,
          yawDeg: yawDeg - 8,
          shiftX,
          labelAr: "خلفي جانبي (يمين)",
          labelEn: "Rear 3/4 Right",
          canEnterDoor: true,
        };

      case 6: // 270° Right Side
        if (sideSrc) {
          return {
            kind: "cutout",
            src: sideSrc,
            mirrored: true,
            yawDeg,
            shiftX,
            labelAr: "الجانب الأيمن",
            labelEn: "Right Profile",
            canEnterDoor: true,
          };
        }
        return {
          kind: "cutout",
          src: front34Src,
          mirrored: true,
          yawDeg: yawDeg - 10,
          shiftX,
          labelAr: "الجانب الأيمن",
          labelEn: "Right Profile",
          canEnterDoor: true,
        };

      case 7: // 315° Front-Right 3/4
      default:
        return {
          kind: "cutout",
          src: front34Src,
          mirrored: true,
          yawDeg,
          shiftX,
          labelAr: "أمامي جانبي (يمين)",
          labelEn: "Front 3/4 Right",
          canEnterDoor: true,
        };
    }
  }, [frames360, normalizedAngle, showcase360, studioImage]);

  const currentGallery = gallery[galleryIndex] ?? gallery[0];
  const currentAmbient =
    AMBIENT_MOODS.find((m) => m.id === ambientMood) ?? AMBIENT_MOODS[0];

  const cabinHotspots = useMemo(
    () => [
      {
        id: 0,
        left: "34%",
        top: "56%",
        titleAr: "مقود القيادة ولوحة العدادات",
        titleEn: "Cockpit & Driver Display",
        text:
          features[0] ??
          (isEn
            ? "Digital driver cluster and leather-wrapped steering controls."
            : "لوحة عدادات رقمية متطورة وعجلة قيادة متعددة الوظائف."),
      },
      {
        id: 1,
        left: "52%",
        top: "49%",
        titleAr: "الكونسول والشاشة الترفيهية",
        titleEn: "Center Infotainment & Climate",
        text:
          features[3] ??
          features[1] ??
          (isEn
            ? "High-resolution infotainment screen with Apple CarPlay & climate control."
            : "شاشة مركزية عالية الدقة مع Apple CarPlay وتكييف متعدد المناطق."),
      },
      {
        id: 2,
        left: "72%",
        top: "64%",
        titleAr: "راحة المقصورة والمقاعد",
        titleEn: "Executive Leather Seating",
        text:
          features[2] ??
          features[0] ??
          (isEn
            ? "Premium quilted leather upholstery with ambient cabin lighting."
            : "مقاعد جلدية فاخرة مجهزة للراحة القصوى مع إضاءة محيطية ذكية."),
      },
    ],
    [features, isEn]
  );

  // Exterior pointer handlers with high sensitivity & smooth inertial momentum glide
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

  // Interior panoramic pointer handlers
  const handleInteriorPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== "interior") return;
    if ((e.target as HTMLElement).closest("button")) return;
    setAutoPan(false);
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
    const maxPanX = interiorZoomed ? 24 : 17;
    const maxPanY = interiorZoomed ? 15 : 9;
    const nextX = Math.max(-maxPanX, Math.min(maxPanX, panStartRef.current.startX + dx * 0.055));
    const nextY = Math.max(-maxPanY, Math.min(maxPanY, panStartRef.current.startY + dy * 0.045));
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
    <div className="relative mb-12 sm:mb-16">
      {/* Main Dark Luxury Showroom Stage */}
      <div
        className={cn(
          "relative flex flex-col rounded-[22px] overflow-hidden border border-[rgba(130,54,144,0.28)] shadow-[0_28px_70px_-28px_rgba(24,8,28,0.65)]",
          "bg-[radial-gradient(ellipse_at_50%_22%,#301438_0%,#16091a_54%,#0a040c_100%)]"
        )}
      >
        {/* Top Glassmorphism Controls HUD (clean header row with zero car overlap) */}
        <div className="relative z-30 flex flex-wrap items-center justify-between gap-2.5 px-3.5 pt-3.5 pb-1 sm:px-5 sm:pt-4">
          {/* Mode Switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#1b0b20]/88 text-white border border-white/12 backdrop-blur-md shadow-lg">
            <button
              type="button"
              onClick={() => setMode("exterior")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer",
                mode === "exterior"
                  ? "bg-[#f9cc10] text-[#321537]"
                  : "text-white/80 hover:text-white"
              )}
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? "360° Exterior" : "360° خارجي"}</span>
            </button>

            {hasDoorsCutout && (
              <button
                type="button"
                onClick={() => {
                  setAutoRotate(false);
                  setMode("doors");
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer",
                  mode === "doors"
                    ? "bg-[#f9cc10] text-[#321537]"
                    : "text-white/80 hover:text-white"
                )}
              >
                <DoorOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isEn ? "Open Doors" : "فتح الأبواب"}</span>
              </button>
            )}

            {hasInterior && (
              <button
                type="button"
                onClick={() => {
                  if (mode === "exterior") {
                    triggerDoorEntry();
                  } else {
                    setPan({ x: 0, y: 0 });
                    setMode("interior");
                  }
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer",
                  mode === "interior"
                    ? "bg-[#f9cc10] text-[#321537]"
                    : "text-white/85 hover:text-white"
                )}
              >
                <Armchair className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isEn ? "Interior 360°" : "المقصورة 360°"}</span>
              </button>
            )}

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
                  : `المعرض (${gallery.length})`}
              </span>
            </button>
          </div>

          {/* Context-Aware Action Toolbar */}
          {mode === "exterior" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-white border border-white/15 backdrop-blur-md">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#f9cc10]" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {isEn ? currentSector.labelEn : currentSector.labelAr}
                </span>
                <strong className="text-[#f9cc10] tabular-nums" dir="ltr">
                  {Math.round(normalizedAngle)}°
                </strong>
              </span>

              {hasInterior && (
                <button
                  type="button"
                  onClick={triggerDoorEntry}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#f9cc10] text-[#321537] hover:bg-[#ffe04b] transition-colors shadow-md cursor-pointer"
                >
                  <DoorOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isEn ? "Open Door & Enter" : "افتح السيارة وادخل"}</span>
                </button>
              )}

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
                title={autoRotate ? (isEn ? "Pause" : "إيقاف") : isEn ? "Auto Spin" : "دوران تلقائي"}
                className={cn(
                  "grid place-items-center w-9 h-9 rounded-full border transition-colors cursor-pointer",
                  autoRotate
                    ? "bg-[#823690] text-white border-[#823690]"
                    : "bg-white/10 text-white border-white/15 hover:bg-[#f9cc10] hover:text-[#321537]"
                )}
              >
                {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={isEn ? "Toggle zoom" : "تكبير / تصغير"}
                title={isEn ? "Zoom" : "تكبير"}
                className={cn(
                  "grid place-items-center w-9 h-9 rounded-full border transition-colors cursor-pointer",
                  zoomed
                    ? "bg-[#f9cc10] text-[#321537] border-[#f9cc10]"
                    : "bg-white/10 text-white border-white/15 hover:bg-[#f9cc10] hover:text-[#321537]"
                )}
              >
                {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  animateToAngle(45);
                }}
                aria-label={isEn ? "Reset view" : "إعادة ضبط الزاوية"}
                title={isEn ? "Reset" : "إعادة ضبط"}
                className="grid place-items-center w-9 h-9 rounded-full bg-white/10 text-white border border-white/15 hover:bg-[#f9cc10] hover:text-[#321537] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}

          {mode === "doors" && hasInterior && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPan({ x: 0, y: 0 });
                  setMode("interior");
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#f9cc10] text-[#321537] hover:bg-[#ffe04b] transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isEn ? "Step Inside 360°" : "ادخل المقصورة 360°"}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("exterior")}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-white border border-white/15 hover:bg-white/20 transition-colors cursor-pointer"
              >
                <span>{isEn ? "Close Doors" : "إغلاق الأبواب"}</span>
              </button>
            </div>
          )}

          {mode === "interior" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Ambient Lighting Switcher */}
              <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-[#f9cc10]" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-white/85">
                  {isEn ? "Ambient" : "إضاءة"}:
                </span>
                {AMBIENT_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setAmbientMood(m.id)}
                    title={isEn ? m.labelEn : m.labelAr}
                    aria-label={isEn ? m.labelEn : m.labelAr}
                    className={cn(
                      "w-4 h-4 rounded-full border transition-transform cursor-pointer",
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
                onClick={() => setAutoPan((v) => !v)}
                title={isEn ? "Auto Pan" : "تجول تلقائي"}
                className={cn(
                  "grid place-items-center w-9 h-9 rounded-full border transition-colors cursor-pointer",
                  autoPan
                    ? "bg-[#823690] text-white border-[#823690]"
                    : "bg-white/10 text-white border-white/15 hover:bg-[#f9cc10] hover:text-[#321537]"
                )}
              >
                {autoPan ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setInteriorZoomed((z) => !z)}
                title={isEn ? "Zoom Cabin" : "تكبير المقصورة"}
                className={cn(
                  "grid place-items-center w-9 h-9 rounded-full border transition-colors cursor-pointer",
                  interiorZoomed
                    ? "bg-[#f9cc10] text-[#321537] border-[#f9cc10]"
                    : "bg-white/10 text-white border-white/15 hover:bg-[#f9cc10] hover:text-[#321537]"
                )}
              >
                {interiorZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoPan(false);
                  setInteriorZoomed(false);
                  setPan({ x: 0, y: 0 });
                }}
                title={isEn ? "Center Cabin" : "إعادة التمركز"}
                className="grid place-items-center w-9 h-9 rounded-full bg-white/10 text-white border border-white/15 hover:bg-[#f9cc10] hover:text-[#321537] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setMode("exterior")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#f9cc10] text-[#321537] hover:bg-[#ffe04b] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isEn ? "Exit Cabin" : "إغلاق والخروج"}</span>
              </button>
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
              "relative flex-1 min-h-[360px] sm:min-h-[430px] lg:min-h-[465px] flex flex-col items-center justify-center px-4 sm:px-14 pt-1 pb-16 sm:pb-20 select-none touch-none",
              isDragging ? "cursor-grabbing" : "cursor-grab"
            )}
          >
            {/* Dynamic Studio Overhead Softbox Spotlight */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none transition-all duration-150"
              style={{
                background: `radial-gradient(62% 52% at ${
                  50 + Math.sin(rad) * 16
                }% 42%, rgba(255,255,255,0.16) 0%, rgba(168,85,247,0.12) 44%, transparent 78%)`,
              }}
            />

            {/* Door-Open Cinematic Cabin Light Burst Transition */}
            <div
              aria-hidden="true"
              className={cn(
                "absolute inset-0 z-25 pointer-events-none transition-opacity duration-300",
                enteringCabin ? "opacity-100" : "opacity-0"
              )}
              style={{
                background:
                  "radial-gradient(circle at 50% 48%, rgba(249,204,16,0.45) 0%, rgba(130,54,144,0.65) 45%, rgba(10,4,12,0.92) 85%)",
              }}
            />

            {/* Side Spin Arrow Buttons (< / >) */}
            <button
              type="button"
              onClick={() => animateToAngle(normalizedAngle - 45)}
              aria-label={isEn ? "Rotate left 45 degrees" : "تدوير لليسار 45 درجة"}
              className="absolute left-2.5 sm:left-5 top-[44%] -translate-y-1/2 z-20 grid place-items-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-[#f9cc10] text-white hover:text-[#321537] border border-white/20 backdrop-blur-md transition-colors cursor-pointer shadow-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => animateToAngle(normalizedAngle + 45)}
              aria-label={isEn ? "Rotate right 45 degrees" : "تدوير لليمين 45 درجة"}
              className="absolute right-2.5 sm:right-5 top-[44%] -translate-y-1/2 z-20 grid place-items-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-[#f9cc10] text-white hover:text-[#321537] border border-white/20 backdrop-blur-md transition-colors cursor-pointer shadow-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Centered 3D Vehicle Turntable Stage */}
            <div
              className="relative z-10 w-full max-w-[700px] h-[220px] sm:h-[290px] lg:h-[330px] flex items-center justify-center transition-transform duration-300 ease-out"
              style={{
                perspective: "1300px",
                transform: `scale(${enteringCabin ? 1.32 : zoomed ? 1.18 : 1})`,
              }}
            >
              {currentSector.kind === "cutout" ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  {/* Grounded Elliptical Contact Shadow + Soft Floor Glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[74%] h-[42px] rounded-full blur-md"
                    style={{
                      background:
                        "radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, rgba(130,54,144,0.22) 48%, transparent 78%)",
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
                        sizes="(max-width: 1023px) 100vw, 820px"
                        className="w-full h-full max-h-[215px] sm:max-h-[285px] lg:max-h-[325px] object-contain mx-auto pointer-events-none drop-shadow-[0_18px_24px_rgba(0,0,0,0.62)]"
                      />
                    </div>
                  </div>

                  {/* Interactive Pulsing Door Hotspot on the Car Door */}
                  {hasInterior && currentSector.canEnterDoor && !isDragging && (
                    <button
                      type="button"
                      onClick={triggerDoorEntry}
                      className="group/door absolute top-[38%] left-[56%] -translate-x-1/2 -translate-y-1/2 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a0b1f]/88 hover:bg-[#f9cc10] text-white hover:text-[#321537] border border-[#f9cc10]/75 backdrop-blur-md shadow-[0_8px_24px_rgba(249,204,16,0.28)] transition-all cursor-pointer"
                    >
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f9cc10] opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#f9cc10] group-hover/door:bg-[#321537]" />
                      </span>
                      <DoorOpen className="w-3.5 h-3.5 text-[#f9cc10] group-hover/door:text-[#321537]" />
                      <span className="text-[11px] font-bold">
                        {isEn ? "Open Door & Enter" : "افتح الباب وادخل"}
                      </span>
                    </button>
                  )}
                </div>
              ) : (
                /* Real Rear Photo Framed Card (for vehicles whose studio rear angle fell past quota) */
                <div className="relative w-full max-w-[540px] mx-auto rounded-[18px] overflow-hidden border border-white/20 shadow-[0_24px_60px_rgba(0,0,0,0.7)] bg-[#120616]">
                  <div className="relative aspect-[3/2] w-full">
                    <Image
                      src={currentSector.src}
                      alt={`${vehicleName} — ${isEn ? "Rear View" : "الواجهة الخلفية"}`}
                      fill
                      draggable={false}
                      sizes="(max-width: 768px) 92vw, 540px"
                      className="object-cover pointer-events-none"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0410]/85 via-transparent to-[#0d0410]/25" />
                    <div className="absolute bottom-3 inset-x-4 flex items-center justify-between gap-2 pointer-events-none">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f9cc10] text-[#321537] text-xs font-extrabold">
                        {isEn ? "Rear View • 180°" : "الواجهة الخلفية • 180°"}
                      </span>
                      <span className="text-xs text-white/80 font-medium">
                        {isEn ? "Keep dragging to spin" : "اسحب للاستمرار بالدوران"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Luminous 360° Turntable Elliptical Ring + Orbiting Gold Dot right under tires */}
            <div
              aria-hidden="true"
              className="relative z-0 w-full max-w-[680px] -mt-10 sm:-mt-12 pointer-events-none"
            >
              <svg viewBox="0 0 600 96" className="w-full h-auto overflow-visible">
                <defs>
                  <linearGradient id="lua-showroom-ring" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(168,85,247,0.12)" />
                    <stop offset="50%" stopColor="rgba(249,204,16,0.8)" />
                    <stop offset="100%" stopColor="rgba(168,85,247,0.12)" />
                  </linearGradient>
                </defs>
                <ellipse
                  cx="300"
                  cy="56"
                  rx="268"
                  ry="34"
                  fill="none"
                  stroke="url(#lua-showroom-ring)"
                  strokeWidth="2.2"
                />
                <ellipse
                  cx="300"
                  cy="56"
                  rx="232"
                  ry="25"
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1"
                  strokeDasharray="6 6"
                />
                <circle cx={dotX} cy={dotY} r="10" fill="rgba(249,204,16,0.34)" />
                <circle
                  cx={dotX}
                  cy={dotY}
                  r="5.5"
                  fill="#f9cc10"
                  stroke="#1c0a22"
                  strokeWidth="2"
                />
              </svg>
            </div>

            {/* Quick-Jump Angle Presets + Clear Drag Hint cleanly right below the ring */}
            <div className="relative z-20 mt-1 flex flex-col items-center gap-2 px-3">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {[
                  { deg: 0, ar: "أمامي 0°", en: "Front" },
                  { deg: 45, ar: "أمامي جانبي", en: "3/4 View" },
                  { deg: 90, ar: "جانبي 90°", en: "Side" },
                  { deg: 180, ar: "خلفي 180°", en: "Rear 180°" },
                ].map((preset) => {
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
                        "px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer border",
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
              <p className="inline-flex items-center gap-1.5 text-[11px] text-white/65 pointer-events-none">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#f9cc10]" aria-hidden="true" />
                <span>
                  {isEn
                    ? "Drag left or right with your mouse to spin 360°"
                    : "اسحب بالماوس يمينًا أو يسارًا لتدوير السيارة 360°"}
                </span>
              </p>
            </div>
          </div>
        )}

        {/* Viewport: OPEN DOORS */}
        {mode === "doors" && showcase360?.doorsOpen && (
          <div className="relative flex-1 min-h-[360px] sm:min-h-[430px] lg:min-h-[465px] flex flex-col items-center justify-center pb-16 sm:pb-20">
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(50% 45% at 50% 48%, rgba(249,204,16,0.22) 0%, rgba(130,54,144,0.16) 55%, transparent 85%)",
              }}
            />
            <div className="relative z-10 w-full max-w-[700px] px-5">
              <Image
                src={showcase360.doorsOpen}
                alt={`${vehicleName} — ${isEn ? "Doors Open" : "الأبواب مفتوحة"}`}
                width={1200}
                height={800}
                className="w-full h-auto max-h-[250px] sm:max-h-[330px] object-contain mx-auto drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)]"
              />
              {hasInterior && (
                <button
                  type="button"
                  onClick={() => {
                    setPan({ x: 0, y: 0 });
                    setMode("interior");
                  }}
                  className="absolute top-[46%] left-1/2 -translate-x-1/2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f9cc10] text-[#321537] text-xs font-extrabold shadow-xl hover:bg-[#ffe04b] transition-transform hover:scale-105 cursor-pointer"
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>{isEn ? "Step Inside 360° Cabin" : "ادخل المقصورة 360°"}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Viewport: INTERIOR 360° PANORAMIC CABIN EXPLORER */}
        {mode === "interior" && showcase360?.interior && (
          <div
            tabIndex={0}
            aria-label={
              isEn
                ? `360° interactive interior of ${vehicleName}`
                : `استكشاف المقصورة الداخلية 360° لسيارة ${vehicleName}`
            }
            onDragStart={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft")
                setPan((p) => ({ ...p, x: Math.max(-17, p.x - 3) }));
              if (e.key === "ArrowRight")
                setPan((p) => ({ ...p, x: Math.min(17, p.x + 3) }));
              if (e.key === "ArrowUp")
                setPan((p) => ({ ...p, y: Math.max(-9, p.y - 2) }));
              if (e.key === "ArrowDown")
                setPan((p) => ({ ...p, y: Math.min(9, p.y + 2) }));
            }}
            onPointerDown={handleInteriorPointerDown}
            onPointerMove={handleInteriorPointerMove}
            onPointerUp={handleInteriorPointerUp}
            onPointerCancel={handleInteriorPointerUp}
            className={cn(
              "relative flex-1 min-h-[360px] sm:min-h-[430px] lg:min-h-[465px] overflow-hidden select-none touch-none",
              isPanning ? "cursor-grabbing" : "cursor-grab"
            )}
          >
            {/* Panoramic Draggable Interior Layer */}
            <div
              className="relative w-full h-full min-h-[360px] sm:min-h-[430px] lg:min-h-[465px]"
              style={{
                transform: `scale(${interiorZoomed ? 1.82 : 1.36}) translate3d(${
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
                sizes="(max-width: 1023px) 100vw, 1200px"
                className="object-cover pointer-events-none"
              />

              {/* Interactive Ambient Lighting Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-all duration-500"
                style={{ background: currentAmbient.overlayStyle }}
              />

              {/* 3 Anchored Cabin Feature Hotspots */}
              {cabinHotspots.map((hs) => {
                const isOpen = activeHotspot === hs.id;
                return (
                  <div
                    key={hs.id}
                    className="absolute z-20"
                    style={{ left: hs.left, top: hs.top }}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveHotspot((prev) => (prev === hs.id ? null : hs.id));
                      }}
                      aria-label={isEn ? hs.titleEn : hs.titleAr}
                      className={cn(
                        "relative grid place-items-center w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-transform cursor-pointer shadow-lg",
                        isOpen
                          ? "bg-[#f9cc10] text-[#321537] border-white scale-110"
                          : "bg-[#321537]/85 text-[#f9cc10] border-[#f9cc10] hover:scale-110"
                      )}
                    >
                      <span className="w-2 h-2 rounded-full bg-current" />
                    </button>

                    {isOpen && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute bottom-5 left-1/2 -translate-x-1/2 w-[210px] sm:w-[240px] p-3 rounded-[12px] bg-[#16091a]/92 text-white border border-[#f9cc10]/45 backdrop-blur-md shadow-2xl pointer-events-auto"
                        style={{
                          transform: `scale(${1 / (interiorZoomed ? 1.82 : 1.36)})`,
                          transformOrigin: "bottom center",
                        }}
                      >
                        <p className="text-[11px] font-extrabold text-[#f9cc10] mb-1">
                          {isEn ? hs.titleEn : hs.titleAr}
                        </p>
                        <p className="text-[11px] leading-relaxed text-white/90">
                          {hs.text}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Interior HUD Bar */}
            <div className="absolute bottom-14 sm:bottom-16 inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#16091a]/85 text-white border border-white/15 backdrop-blur-md">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#f9cc10]" aria-hidden="true" />
                <span>
                  {isEn
                    ? "Drag to look around cabin • Tap dots for specs"
                    : "اسحب للتجول داخل المقصورة • اضغط على النقاط للتفاصيل"}
                </span>
              </span>

              {/* Mobile Ambient Swatches */}
              <div className="sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#16091a]/85 border border-white/15 pointer-events-auto">
                {AMBIENT_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setAmbientMood(m.id)}
                    aria-label={isEn ? m.labelEn : m.labelAr}
                    className={cn(
                      "w-4 h-4 rounded-full border cursor-pointer",
                      ambientMood === m.id ? "border-white scale-110" : "border-white/30"
                    )}
                    style={{ backgroundColor: m.swatch }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Viewport: PHOTO GALLERY */}
        {mode === "gallery" && (
          <div className="relative flex-1 min-h-[360px] sm:min-h-[430px] lg:min-h-[465px] flex items-center justify-center pb-16 sm:pb-20">
            <Image
              src={currentGallery.src}
              alt={currentGallery.alt}
              width={1536}
              height={1024}
              sizes="(max-width: 1023px) 100vw, 1100px"
              className={cn(
                "w-full h-full max-h-[400px]",
                currentGallery.kind === "studio"
                  ? "object-contain p-6 sm:p-10 drop-shadow-[0_18px_24px_rgba(0,0,0,0.65)]"
                  : "object-cover"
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
              <span className="px-3.5 py-1 rounded-full text-xs font-medium bg-[#16091a]/88 text-white backdrop-blur-sm">
                {currentGallery.caption}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#16091a]/88 text-white backdrop-blur-sm">
                {galleryIndex + 1} / {gallery.length}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Overlapping Bottom Quick-Switch Thumbnail Strip */}
      <div className="relative z-20 -mt-9 sm:-mt-11 px-4 flex justify-center">
        <div className="inline-flex items-center gap-2.5 p-2 rounded-[14px] bg-white/95 backdrop-blur-md border border-[rgba(50,21,55,0.12)] shadow-[0_14px_38px_-14px_rgba(30,10,34,0.35)] overflow-x-auto max-w-full">
          {/* 360° Exterior Tile */}
          <button
            type="button"
            onClick={() => animateToAngle(45)}
            aria-pressed={mode === "exterior" && Math.round(normalizedAngle) !== 180}
            className={cn(
              "relative w-[84px] sm:w-[106px] aspect-[3/2] rounded-[10px] overflow-hidden border-2 shrink-0 flex flex-col items-center justify-center gap-0.5 bg-[#230e29] text-white transition-all cursor-pointer",
              mode === "exterior" && Math.abs(normalizedAngle - 180) > 25
                ? "border-[#f9cc10] ring-2 ring-[#f9cc10]/40"
                : "border-transparent opacity-85 hover:opacity-100"
            )}
          >
            <RotateCw className="w-4 h-4 text-[#f9cc10]" aria-hidden="true" />
            <span className="text-[11px] font-bold tracking-wider">360°</span>
          </button>

          {/* Direct Rear 180° Quick Tile */}
          {rearPreviewSrc && (
            <button
              type="button"
              onClick={() => animateToAngle(180)}
              aria-pressed={mode === "exterior" && Math.abs(normalizedAngle - 180) <= 25}
              className={cn(
                "relative w-[84px] sm:w-[106px] aspect-[3/2] rounded-[10px] overflow-hidden border-2 shrink-0 bg-[#1a0a20] transition-all cursor-pointer",
                mode === "exterior" && Math.abs(normalizedAngle - 180) <= 25
                  ? "border-[#f9cc10] ring-2 ring-[#f9cc10]/40"
                  : "border-transparent opacity-85 hover:opacity-100"
              )}
            >
              <Image
                src={rearPreviewSrc}
                alt={isEn ? "Rear View 180°" : "الواجهة الخلفية"}
                width={224}
                height={150}
                className="w-full h-full object-contain p-1"
              />
              <span className="absolute bottom-1 inset-x-1 text-center rounded bg-[#16091a]/85 text-[#f9cc10] text-[10px] font-bold py-0.5">
                {isEn ? "Rear 180°" : "خلفي 180°"}
              </span>
            </button>
          )}

          {/* Interior 360° Cabin Quick Tile */}
          {showcase360?.interior && (
            <button
              type="button"
              onClick={() => {
                if (mode === "exterior") {
                  triggerDoorEntry();
                } else {
                  setPan({ x: 0, y: 0 });
                  setMode("interior");
                }
              }}
              aria-pressed={mode === "interior"}
              className={cn(
                "relative w-[84px] sm:w-[106px] aspect-[3/2] rounded-[10px] overflow-hidden border-2 shrink-0 bg-[#1a0a20] transition-all cursor-pointer",
                mode === "interior"
                  ? "border-[#f9cc10] ring-2 ring-[#f9cc10]/40"
                  : "border-transparent opacity-85 hover:opacity-100"
              )}
            >
              <Image
                src={showcase360.interior}
                alt={isEn ? "Interior 360°" : "المقصورة 360°"}
                width={224}
                height={150}
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-1 inset-x-1 text-center rounded bg-[#16091a]/85 text-white text-[10px] font-bold py-0.5">
                {isEn ? "Interior 360°" : "المقصورة"}
              </span>
            </button>
          )}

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
                  "relative w-[84px] sm:w-[106px] aspect-[3/2] rounded-[10px] overflow-hidden border-2 shrink-0 transition-all cursor-pointer",
                  img.kind === "studio" ? "bg-[#220e28]" : "bg-[#321537]",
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
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
