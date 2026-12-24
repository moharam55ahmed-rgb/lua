"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Armchair,
  Box,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Images,
  MoveHorizontal,
  Palette,
  RotateCcw,
  Sparkles,
  Video,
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
  overridePhoto?: { src: string; caption: string; alt?: string } | null;
  overrideKey?: string | null;
}

type ViewerMode = "exterior" | "video" | "interior" | "gallery";
type AmbientMood = "natural" | "purple" | "gold" | "blue";
type PresetId = "hero" | "side" | "rear" | "opposite" | "top";

function parseVideoSource(rawUrl?: string): {
  kind: "video" | "iframe";
  src: string;
} | null {
  const url = (rawUrl || "").trim();
  if (!url) return null;

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  if (ytMatch?.[1]) {
    return {
      kind: "iframe",
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`,
    };
  }

  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch?.[1]) {
    return {
      kind: "iframe",
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    };
  }

  return { kind: "video", src: url };
}

interface SketchfabNode {
  instanceID: number;
  name?: string;
  type?: string;
  children?: SketchfabNode[];
}

interface SketchfabMaterialChannel {
  color?: [number, number, number];
  factor?: number;
  texture?: unknown;
}

interface SketchfabMaterial {
  id: string;
  name?: string;
  channels?: {
    AlbedoPBR?: SketchfabMaterialChannel;
    DiffuseColor?: SketchfabMaterialChannel;
  };
}

interface SketchfabApi {
  start: () => void;
  addEventListener: (event: string, cb: () => void) => void;
  getCameraLookAt: (
    cb: (
      err: unknown,
      camera: {
        position: [number, number, number];
        target: [number, number, number];
      }
    ) => void
  ) => void;
  setCameraLookAt: (
    position: [number, number, number],
    target: [number, number, number],
    duration?: number,
    cb?: () => void
  ) => void;
  getNodeMap: (
    cb: (err: unknown, nodes: Record<string, SketchfabNode>) => void
  ) => void;
  rotate: (
    instanceID: number,
    rotation: [number, number, number, number],
    options?: { duration?: number; easing?: string },
    cb?: () => void
  ) => void;
  getMaterialList: (
    cb: (err: unknown, materials: SketchfabMaterial[]) => void
  ) => void;
  setMaterial: (material: SketchfabMaterial, cb?: () => void) => void;
}

interface SketchfabClientConstructor {
  new (version: string, iframe: HTMLIFrameElement): {
    init: (
      uid: string,
      options: Record<string, unknown> & {
        success: (api: SketchfabApi) => void;
        error: () => void;
      }
    ) => void;
  };
}

declare global {
  interface Window {
    Sketchfab?: SketchfabClientConstructor;
  }
}

let sketchfabScriptPromise: Promise<void> | null = null;

function loadSketchfabApi(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window unavailable"));
  }
  if (window.Sketchfab) {
    return Promise.resolve();
  }
  if (sketchfabScriptPromise) {
    return sketchfabScriptPromise;
  }

  sketchfabScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-sketchfab-api="1"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("API load error")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js";
    script.async = true;
    script.dataset.sketchfabApi = "1";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Sketchfab API"));
    document.head.appendChild(script);
  });

  return sketchfabScriptPromise;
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

const PAINT_SWATCHES: {
  id: string;
  labelAr: string;
  labelEn: string;
  hex: string;
  linearRgb: [number, number, number] | null;
}[] = [
  {
    id: "original",
    labelAr: "اللون الأصلي",
    labelEn: "Original",
    hex: "conic-gradient(from 45deg, #2b2f38, #f9cc10, #823690, #2b2f38)",
    linearRgb: null,
  },
  {
    id: "black",
    labelAr: "أسود أوبسيديان",
    labelEn: "Obsidian Black",
    hex: "#0c0c0f",
    linearRgb: [0.012, 0.012, 0.016],
  },
  {
    id: "white",
    labelAr: "أبيض لؤلؤي",
    labelEn: "Pearl White",
    hex: "#eceef2",
    linearRgb: [0.84, 0.85, 0.88],
  },
  {
    id: "slate",
    labelAr: "رمادي معدني",
    labelEn: "Metallic Slate",
    hex: "#4b515c",
    linearRgb: [0.072, 0.082, 0.105],
  },
  {
    id: "plum",
    labelAr: "بنفسجي لوا الملكي",
    labelEn: "LUA Royal Plum",
    hex: "#3a1442",
    linearRgb: [0.048, 0.008, 0.062],
  },
];

const DOOR_NAME_RE =
  /door.*(fl|fr|rl|rr|left|right|front|rear)|^(fl|fr|rl|rr)_?door|door_?(l|r|1|2|3|4)/i;
const DOOR_EXCLUDE_RE = /handle|mirror|glass|window|trim|panel|seal|speaker|hinge/i;

const PAINT_INCLUDE_RE = /paint|carpaint|body_?color|coat|exterior_?body/i;
const PAINT_EXCLUDE_RE =
  /glass|window|tire|tyre|wheel|rim|chrome|light|lamp|interior|seat|leather|plastic|grill|badge|logo|plate|brake|caliper|mirror|trim/i;

export function Vehicle360Viewer({
  vehicleName,
  studioImage,
  studioAlt,
  gallery,
  showcase360,
  overridePhoto,
  overrideKey,
}: Vehicle360ViewerProps) {
  const { isEn } = useLanguage();
  const sketchfabUid = showcase360?.sketchfabUid;
  const parsedVideo = parseVideoSource(showcase360?.videoUrl);
  const activeDisplayMode = showcase360?.displayMode ?? "photos";
  const show3d = activeDisplayMode === "3d" && Boolean(sketchfabUid);
  const showVideo = activeDisplayMode === "video" && Boolean(parsedVideo);
  const defaultMode: ViewerMode = showVideo
    ? "video"
    : show3d
    ? "exterior"
    : "gallery";

  const [mode, setMode] = useState<ViewerMode>(defaultMode);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [showingOverride, setShowingOverride] = useState(false);
  const galleryDragRef = useRef<{ active: boolean; startX: number }>({
    active: false,
    startX: 0,
  });
  const [galleryDragging, setGalleryDragging] = useState(false);

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode, sketchfabUid, showcase360?.videoUrl]);

  useEffect(() => {
    if (overrideKey && overridePhoto?.src) {
      setShowingOverride(true);
      setMode("gallery");
    } else {
      setShowingOverride(false);
    }
  }, [overrideKey, overridePhoto?.src]);

  // Lazy-init & Interactive 3D Viewer API state
  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const apiRef = useRef<SketchfabApi | null>(null);
  const cameraBaseRef = useRef<{
    target: [number, number, number];
    position: [number, number, number];
    radius: number;
    heightOffset: number;
    baseTheta: number;
  } | null>(null);
  const doorNodesRef = useRef<{ instanceID: number; sign: 1 | -1 }[]>([]);
  const paintMaterialsRef = useRef<
    {
      material: SketchfabMaterial;
      origAlbedo?: [number, number, number];
      origDiffuse?: [number, number, number];
    }[]
  >([]);

  const [inView, setInView] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [apiReady, setApiReady] = useState(false);
  const [useFallbackEmbed, setUseFallbackEmbed] = useState(false);
  const [fallbackResetTick, setFallbackResetTick] = useState(0);
  const [activePreset, setActivePreset] = useState<PresetId | null>("hero");
  const [hasOpenableDoors, setHasOpenableDoors] = useState(false);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [hasPaintControl, setHasPaintControl] = useState(false);
  const [activePaint, setActivePaint] = useState("original");
  const [enteringCabin, setEnteringCabin] = useState(false);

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

  const hasInterior = Boolean(showcase360?.interior);
  const baseGallery = gallery[galleryIndex] ??
    gallery[0] ?? {
      src: studioImage,
      alt: studioAlt,
      caption: vehicleName,
      kind: "studio" as const,
    };
  const currentGallery =
    showingOverride && overridePhoto?.src
      ? {
          src: overridePhoto.src,
          alt: overridePhoto.alt || vehicleName,
          caption: overridePhoto.caption,
          kind: "studio" as const,
        }
      : baseGallery;
  const currentAmbient =
    AMBIENT_MOODS.find((m) => m.id === ambientMood) ?? AMBIENT_MOODS[0];

  const fallbackEmbedUrl = sketchfabUid
    ? `https://sketchfab.com/models/${sketchfabUid}/embed?autostart=1&autospin=0.14&ui_theme=dark&ui_infos=0&ui_stop=0&ui_inspector=0&ui_ar=0&ui_vr=0&ui_help=0&ui_settings=0&ui_annotations=0&ui_hint=2&preload=1&dnt=1`
    : null;

  // Observe container visibility so WebGL only mounts when user approaches showcase
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Initialize Sketchfab Viewer API lazily only when 3D showcase is active and visible
  useEffect(() => {
    if (
      !inView ||
      !show3d ||
      mode !== "exterior" ||
      !sketchfabUid ||
      useFallbackEmbed ||
      !iframeRef.current ||
      apiRef.current
    ) {
      return;
    }

    let cancelled = false;
    apiRef.current = null;
    cameraBaseRef.current = null;
    doorNodesRef.current = [];
    paintMaterialsRef.current = [];
    setApiReady(false);
    setModelLoaded(false);
    setHasOpenableDoors(false);
    setDoorsOpen(false);
    setHasPaintControl(false);
    setActivePaint("original");
    setActivePreset("hero");

    loadSketchfabApi()
      .then(() => {
        if (cancelled || !iframeRef.current || !window.Sketchfab) return;
        const client = new window.Sketchfab("1.12.1", iframeRef.current);

        client.init(sketchfabUid, {
          autostart: 1,
          autospin: 0.14,
          ui_theme: "dark",
          ui_infos: 0,
          ui_stop: 0,
          ui_inspector: 0,
          ui_ar: 0,
          ui_vr: 0,
          ui_help: 0,
          ui_settings: 0,
          ui_annotations: 0,
          ui_hint: 2,
          preload: 1,
          dnt: 1,
          success: (api) => {
            if (cancelled) return;
            apiRef.current = api;
            api.start();

            api.addEventListener("camerastart", () => {
              if (!cancelled) setActivePreset(null);
            });

            api.addEventListener("viewerready", () => {
              if (cancelled) return;
              setModelLoaded(true);
              setApiReady(true);

              api.getCameraLookAt((err, cam) => {
                if (cancelled || err || !cam) return;
                const dx = cam.position[0] - cam.target[0];
                const dy = cam.position[1] - cam.target[1];
                const dz = cam.position[2] - cam.target[2];
                const radius = Math.max(1.5, Math.hypot(dx, dz));
                cameraBaseRef.current = {
                  position: [...cam.position] as [number, number, number],
                  target: [...cam.target] as [number, number, number],
                  radius,
                  heightOffset: dy,
                  baseTheta: Math.atan2(dz, dx),
                };
              });

              api.getNodeMap((err, nodes) => {
                if (cancelled || err || !nodes) return;
                const found: { instanceID: number; sign: 1 | -1 }[] = [];
                Object.values(nodes).forEach((node) => {
                  if (!node || !node.name) return;
                  if (
                    node.type !== "MatrixTransform" &&
                    node.type !== "Group"
                  ) {
                    return;
                  }
                  if (
                    DOOR_NAME_RE.test(node.name) &&
                    !DOOR_EXCLUDE_RE.test(node.name)
                  ) {
                    const isRight = /(_r\b|right|fr\b|rr\b)/i.test(node.name);
                    found.push({
                      instanceID: node.instanceID,
                      sign: isRight ? -1 : 1,
                    });
                  }
                });
                if (found.length > 0) {
                  doorNodesRef.current = found;
                  setHasOpenableDoors(true);
                }
              });

              api.getMaterialList((err, materials) => {
                if (cancelled || err || !materials) return;
                const matched: {
                  material: SketchfabMaterial;
                  origAlbedo?: [number, number, number];
                  origDiffuse?: [number, number, number];
                }[] = [];

                materials.forEach((mat) => {
                  const name = mat.name || "";
                  if (
                    PAINT_INCLUDE_RE.test(name) &&
                    !PAINT_EXCLUDE_RE.test(name)
                  ) {
                    const origAlbedo = mat.channels?.AlbedoPBR?.color
                      ? ([...mat.channels.AlbedoPBR.color] as [
                          number,
                          number,
                          number
                        ])
                      : undefined;
                    const origDiffuse = mat.channels?.DiffuseColor?.color
                      ? ([...mat.channels.DiffuseColor.color] as [
                          number,
                          number,
                          number
                        ])
                      : undefined;
                    if (origAlbedo || origDiffuse) {
                      matched.push({ material: mat, origAlbedo, origDiffuse });
                    }
                  }
                });

                if (matched.length > 0) {
                  paintMaterialsRef.current = matched;
                  setHasPaintControl(true);
                }
              });
            });
          },
          error: () => {
            if (!cancelled) setUseFallbackEmbed(true);
          },
        });
      })
      .catch(() => {
        if (!cancelled) setUseFallbackEmbed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [inView, show3d, mode, sketchfabUid, useFallbackEmbed]);

  const moveCameraPreset = useCallback((preset: PresetId) => {
    const api = apiRef.current;
    const base = cameraBaseRef.current;
    if (!api || !base) return;

    setActivePreset(preset);

    if (preset === "hero") {
      api.setCameraLookAt(base.position, base.target, 0.9);
      return;
    }

    let theta = base.baseTheta;
    let r = base.radius;
    let yOff = base.heightOffset;

    if (preset === "side") {
      theta = base.baseTheta + Math.PI / 2;
    } else if (preset === "rear") {
      theta = base.baseTheta + Math.PI;
    } else if (preset === "opposite") {
      theta = base.baseTheta - Math.PI / 2;
    } else if (preset === "top") {
      theta = base.baseTheta + Math.PI / 6;
      r = base.radius * 0.85;
      yOff = Math.max(base.heightOffset * 2.1, base.radius * 0.55);
    }

    const nextPos: [number, number, number] = [
      base.target[0] + r * Math.cos(theta),
      base.target[1] + yOff,
      base.target[2] + r * Math.sin(theta),
    ];
    api.setCameraLookAt(nextPos, base.target, 0.95);
  }, []);

  const handleToggleDoors = useCallback(() => {
    const api = apiRef.current;
    if (!api || doorNodesRef.current.length === 0) return;

    const nextOpen = !doorsOpen;
    setDoorsOpen(nextOpen);
    const angleRad = nextOpen ? 0.95 : 0;

    doorNodesRef.current.forEach((door) => {
      api.rotate(door.instanceID, [angleRad * door.sign, 0, 0, 1], {
        duration: 0.9,
        easing: "easeOutQuad",
      });
    });
  }, [doorsOpen]);

  const handlePaintChange = useCallback(
    (swatch: (typeof PAINT_SWATCHES)[number]) => {
      const api = apiRef.current;
      if (!api || paintMaterialsRef.current.length === 0) return;
      setActivePaint(swatch.id);

      paintMaterialsRef.current.forEach((entry) => {
        const clone: SketchfabMaterial = {
          ...entry.material,
          channels: {
            ...entry.material.channels,
          },
        };

        if (clone.channels?.AlbedoPBR && entry.origAlbedo) {
          clone.channels.AlbedoPBR = {
            ...clone.channels.AlbedoPBR,
            color: swatch.linearRgb ? [...swatch.linearRgb] : [...entry.origAlbedo],
          };
        }
        if (clone.channels?.DiffuseColor && entry.origDiffuse) {
          clone.channels.DiffuseColor = {
            ...clone.channels.DiffuseColor,
            color: swatch.linearRgb ? [...swatch.linearRgb] : [...entry.origDiffuse],
          };
        }

        api.setMaterial(clone);
      });
    },
    []
  );

  const handleEnterCabin = useCallback(() => {
    if (!hasInterior) return;
    const api = apiRef.current;
    const base = cameraBaseRef.current;

    if (api && base) {
      setEnteringCabin(true);
      const cabinApproach: [number, number, number] = [
        base.target[0] + base.radius * 0.48 * Math.cos(base.baseTheta + 0.35),
        base.target[1] + Math.max(base.heightOffset * 0.65, 0.25),
        base.target[2] + base.radius * 0.48 * Math.sin(base.baseTheta + 0.35),
      ];
      api.setCameraLookAt(cabinApproach, base.target, 0.52);
      setTimeout(() => {
        setEnteringCabin(false);
        setPan({ x: 0, y: 0 });
        setInteriorZoomed(false);
        setMode("interior");
      }, 480);
    } else {
      setPan({ x: 0, y: 0 });
      setInteriorZoomed(false);
      setMode("interior");
    }
  }, [hasInterior]);

  // Horizontal drag / swipe rotation across multi-angle gallery photos
  const stepGalleryAngle = (delta: number) => {
    if (gallery.length <= 1) return;
    setShowingOverride(false);
    setGalleryIndex((i) => (i + delta + gallery.length) % gallery.length);
  };

  const handleGalleryPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (gallery.length <= 1) return;
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    galleryDragRef.current = { active: true, startX: e.clientX };
    setGalleryDragging(true);
  };

  const handleGalleryPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!galleryDragRef.current.active || gallery.length <= 1) return;
    const dx = e.clientX - galleryDragRef.current.startX;
    if (Math.abs(dx) >= 65) {
      stepGalleryAngle(dx > 0 ? -1 : 1);
      galleryDragRef.current.startX = e.clientX;
    }
  };

  const handleGalleryPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!galleryDragRef.current.active) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    galleryDragRef.current.active = false;
    setGalleryDragging(false);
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

  const isLightStage = mode === "gallery";

  return (
    <div className="relative mb-10 sm:mb-12" ref={stageRef}>
      {/* Main Showroom Stage (Pure White for Studio Photos, Cinema Dark for Video / 3D / Interior) */}
      <div
        className={cn(
          "relative flex flex-col rounded-[20px] overflow-hidden border transition-colors",
          isLightStage
            ? "bg-white border-[rgba(50,21,55,0.12)] shadow-[0_18px_46px_-26px_rgba(50,21,55,0.22)]"
            : "border-[rgba(130,54,144,0.28)] shadow-[0_24px_60px_-28px_rgba(24,8,28,0.65)] bg-[radial-gradient(ellipse_at_50%_22%,#301438_0%,#16091a_56%,#0a040c_100%)]"
        )}
      >
        {/* Top Controls HUD */}
        <div
          className={cn(
            "relative z-30 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b backdrop-blur-md",
            isLightStage
              ? "bg-white/95 border-[rgba(50,21,55,0.1)]"
              : "bg-[#120616]/90 border-white/10"
          )}
        >
          {/* Mode Pill Switcher */}
          <div
            className={cn(
              "inline-flex flex-wrap items-center gap-1 p-1 rounded-full border shadow-sm",
              isLightStage
                ? "bg-[#f4f0f6] text-[#321537] border-[rgba(50,21,55,0.1)]"
                : "bg-[#1b0b20] text-white border-white/12 shadow-md"
            )}
          >
            {showVideo && (
              <button
                type="button"
                onClick={() => setMode("video")}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer",
                  mode === "video"
                    ? "bg-[#f9cc10] text-[#321537]"
                    : isLightStage
                    ? "text-[#321537]/80 hover:text-[#321537]"
                    : "text-white/85 hover:text-white"
                )}
              >
                <Video className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isEn ? "Vehicle Video" : "فيديو السيارة"}</span>
              </button>
            )}

            {show3d && (
              <button
                type="button"
                onClick={() => setMode("exterior")}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer",
                  mode === "exterior"
                    ? "bg-[#f9cc10] text-[#321537]"
                    : isLightStage
                    ? "text-[#321537]/80 hover:text-[#321537]"
                    : "text-white/80 hover:text-white"
                )}
              >
                <Box className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isEn ? "360° 3D Model" : "360° مجسم 3D"}</span>
              </button>
            )}

            {hasInterior && (
              <button
                type="button"
                onClick={() => {
                  if (mode === "exterior") {
                    handleEnterCabin();
                  } else {
                    setPan({ x: 0, y: 0 });
                    setInteriorZoomed(false);
                    setMode("interior");
                  }
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer",
                  mode === "interior"
                    ? "bg-[#f9cc10] text-[#321537]"
                    : isLightStage
                    ? "text-[#321537]/80 hover:text-[#321537]"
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
                  ? "bg-[#321537] text-[#f9cc10]"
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
          {mode === "exterior" && sketchfabUid && (
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Body Paint Picker (only when paint material detected on model) */}
              {hasPaintControl && (
                <div className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
                  <Palette className="w-3 h-3 text-[#f9cc10]" aria-hidden="true" />
                  <span className="text-[11px] font-semibold text-white/85">
                    {isEn ? "Paint" : "اللون"}:
                  </span>
                  {PAINT_SWATCHES.map((sw) => (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => handlePaintChange(sw)}
                      title={isEn ? sw.labelEn : sw.labelAr}
                      aria-label={isEn ? sw.labelEn : sw.labelAr}
                      className={cn(
                        "w-3.5 h-3.5 rounded-full border transition-transform cursor-pointer",
                        activePaint === sw.id
                          ? "border-white scale-125 ring-2 ring-[#f9cc10]/70"
                          : "border-white/35 opacity-80 hover:opacity-100"
                      )}
                      style={{ background: sw.hex }}
                    />
                  ))}
                </div>
              )}

              {/* Open Doors button (only when actual door mesh nodes detected) */}
              {hasOpenableDoors && (
                <button
                  type="button"
                  onClick={handleToggleDoors}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer",
                    doorsOpen
                      ? "bg-[#f9cc10] text-[#321537] border-[#f9cc10]"
                      : "bg-[#823690] text-white border-[#823690] hover:bg-[#9943a9]"
                  )}
                >
                  <DoorOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {doorsOpen
                      ? isEn
                        ? "Close Doors"
                        : "إغلاق الأبواب"
                      : isEn
                      ? "Open Doors"
                      : "فتح الأبواب"}
                  </span>
                </button>
              )}

              {/* Smooth 3D Enter Cabin CTA */}
              {hasInterior && (
                <button
                  type="button"
                  onClick={handleEnterCabin}
                  disabled={enteringCabin}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#f9cc10] text-[#321537] hover:bg-[#ffe04b] transition-colors shadow-md cursor-pointer disabled:opacity-70"
                >
                  <Armchair className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isEn ? "Enter Cabin" : "دخول المقصورة"}</span>
                </button>
              )}

              {/* Reset Camera */}
              <button
                type="button"
                onClick={() => {
                  if (apiReady) {
                    moveCameraPreset("hero");
                  } else {
                    setModelLoaded(false);
                    setFallbackResetTick((t) => t + 1);
                  }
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
                title={
                  interiorZoomed
                    ? isEn
                      ? "Fit Full Cabin"
                      : "عرض كامل"
                    : isEn
                    ? "Zoom In"
                    : "تكبير"
                }
                className={cn(
                  "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer",
                  interiorZoomed
                    ? "bg-[#f9cc10] text-[#321537] border-[#f9cc10]"
                    : "bg-white/10 text-white border-white/15 hover:bg-[#f9cc10] hover:text-[#321537]"
                )}
              >
                {interiorZoomed ? (
                  <ZoomOut className="w-3.5 h-3.5" />
                ) : (
                  <ZoomIn className="w-3.5 h-3.5" />
                )}
                <span>
                  {interiorZoomed
                    ? isEn
                      ? "1x View"
                      : "عرض كامل"
                    : isEn
                    ? "Zoom"
                    : "تقريب"}
                </span>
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
        <div
          className={cn(
            "relative h-[340px] sm:h-[415px] lg:h-[465px] w-full bg-[#120616]",
            mode !== "exterior" && "hidden"
          )}
        >
          {sketchfabUid ? (
            <>
              {useFallbackEmbed && fallbackEmbedUrl ? (
                <iframe
                  key={`${sketchfabUid}-fb-${fallbackResetTick}`}
                  title={
                    isEn
                      ? `${vehicleName} Interactive 3D Model`
                      : `مجسم ثلاثي الأبعاد تفاعلي — ${vehicleName}`
                  }
                  src={fallbackEmbedUrl}
                  allow="autoplay; fullscreen; xr-spatial-tracking"
                  allowFullScreen
                  loading="eager"
                  onLoad={() => setModelLoaded(true)}
                  className="w-full h-full border-0 block"
                />
              ) : (
                <iframe
                  ref={iframeRef}
                  title={
                    isEn
                      ? `${vehicleName} Interactive 3D Model`
                      : `مجسم ثلاثي الأبعاد تفاعلي — ${vehicleName}`
                  }
                  allow="autoplay; fullscreen; xr-spatial-tracking"
                  allowFullScreen
                  className="w-full h-full border-0 block"
                />
              )}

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

              {/* Zero-Reload Floating 3D Camera Angle Presets + Hint */}
              <div className="pointer-events-none absolute bottom-10 sm:bottom-11 inset-x-3 sm:inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#120616]/85 text-white/90 border border-white/15 backdrop-blur-md shadow-md">
                  <MoveHorizontal className="w-3.5 h-3.5 text-[#f9cc10]" aria-hidden="true" />
                  <span>
                    {isEn
                      ? "Drag to orbit 360° • Scroll to zoom"
                      : "اسحب للتدوير 360° • مرّر للتكبير"}
                  </span>
                </span>

                {apiReady && (
                  <div className="pointer-events-auto inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#120616]/88 border border-white/15 backdrop-blur-md shadow-lg">
                    {(
                      [
                        { id: "hero", ar: "رئيسية", en: "Hero" },
                        { id: "side", ar: "جانبية 90°", en: "Side" },
                        { id: "rear", ar: "خلفية 180°", en: "Rear" },
                        { id: "opposite", ar: "الجانب الآخر", en: "Opposite" },
                        { id: "top", ar: "منظور علوي", en: "Top 3/4" },
                      ] as { id: PresetId; ar: string; en: string }[]
                    ).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => moveCameraPreset(preset.id)}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer",
                          activePreset === preset.id
                            ? "bg-[#f9cc10] text-[#321537]"
                            : "text-white/85 hover:text-white hover:bg-white/10"
                        )}
                      >
                        {isEn ? preset.en : preset.ar}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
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

        {/* Viewport: REAL VEHICLE VIDEO */}
        {mode === "video" && showVideo && parsedVideo && (
          <div className="relative h-[340px] sm:h-[415px] lg:h-[465px] w-full bg-[#0d0510] flex items-center justify-center">
            {parsedVideo.kind === "iframe" ? (
              <iframe
                title={isEn ? `${vehicleName} Video` : `فيديو ${vehicleName}`}
                src={parsedVideo.src}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : (
              <video
                src={parsedVideo.src}
                poster={studioImage}
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-contain pb-10 sm:pb-11"
              />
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
              "relative h-[340px] sm:h-[415px] lg:h-[465px] bg-[#0d0510] overflow-hidden select-none touch-none flex items-center justify-center",
              interiorZoomed
                ? isPanning
                  ? "cursor-grabbing"
                  : "cursor-grab"
                : "cursor-default"
            )}
          >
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
                className="object-cover pointer-events-none"
              />

              {currentAmbient.overlayStyle !== "none" && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-all duration-300"
                  style={{ background: currentAmbient.overlayStyle }}
                />
              )}
            </div>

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

        {/* Viewport: PHOTO GALLERY */}
        {mode === "gallery" && (
          <div
            onPointerDown={handleGalleryPointerDown}
            onPointerMove={handleGalleryPointerMove}
            onPointerUp={handleGalleryPointerUp}
            onPointerCancel={handleGalleryPointerUp}
            style={{ touchAction: "pan-y" }}
            className={cn(
              "relative h-[340px] sm:h-[415px] lg:h-[465px] bg-white flex items-center justify-center pb-11 sm:pb-12 select-none",
              gallery.length > 1 &&
                (galleryDragging ? "cursor-grabbing" : "cursor-grab")
            )}
          >
            <Image
              src={currentGallery.src}
              alt={currentGallery.alt}
              width={1536}
              height={1024}
              draggable={false}
              sizes="(max-width: 1023px) 100vw, 1000px"
              className={cn(
                "relative z-[1] w-full h-full max-h-[340px] sm:max-h-[370px] pointer-events-none",
                currentGallery.kind === "studio"
                  ? "object-contain p-5 sm:p-8 drop-shadow-[0_14px_18px_rgba(35,19,39,0.16)]"
                  : "object-contain px-4"
              )}
            />

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => stepGalleryAngle(-1)}
                  aria-label={isEn ? "Previous photo" : "الصورة السابقة"}
                  className="absolute top-1/2 -translate-y-1/2 start-3 sm:start-4 z-10 grid place-items-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-[rgba(50,21,55,0.14)] text-[#321537] shadow-md hover:bg-[#f9cc10] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepGalleryAngle(1)}
                  aria-label={isEn ? "Next photo" : "الصورة التالية"}
                  className="absolute top-1/2 -translate-y-1/2 end-3 sm:end-4 z-10 grid place-items-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-[rgba(50,21,55,0.14)] text-[#321537] shadow-md hover:bg-[#f9cc10] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="absolute bottom-11 sm:bottom-12 inset-x-4 flex items-center justify-between gap-2 pointer-events-none">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#16091a]/88 text-white backdrop-blur-sm">
                {currentGallery.caption}
              </span>
              {gallery.length > 1 && (
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-[#16091a]/75 text-white/80 backdrop-blur-sm">
                  <span aria-hidden="true">↔</span>
                  {isEn ? "Drag or tap angles" : "اسحب للتدوير بين الزوايا"}
                </span>
              )}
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
          {showVideo && (
            <button
              type="button"
              onClick={() => setMode("video")}
              aria-pressed={mode === "video"}
              className={cn(
                "relative w-[76px] sm:w-[94px] aspect-[3/2] rounded-[10px] overflow-hidden border-2 shrink-0 flex flex-col items-center justify-center gap-0.5 bg-[#230e29] text-white transition-all cursor-pointer",
                mode === "video"
                  ? "border-[#f9cc10] ring-2 ring-[#f9cc10]/40"
                  : "border-transparent opacity-85 hover:opacity-100"
              )}
            >
              <Video className="w-4 h-4 text-[#f9cc10]" aria-hidden="true" />
              <span className="text-[11px] font-bold tracking-wider">
                {isEn ? "Video" : "فيديو"}
              </span>
            </button>
          )}

          {/* Interactive 3D 360° Tile */}
          {show3d && (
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
          )}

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
                    if (mode === "exterior") {
                      handleEnterCabin();
                    } else {
                      setPan({ x: 0, y: 0 });
                      setInteriorZoomed(false);
                      setMode("interior");
                    }
                  } else {
                    setShowingOverride(false);
                    setGalleryIndex(idx);
                    setMode("gallery");
                  }
                }}
                aria-label={img.caption}
                aria-pressed={active}
                className={cn(
                  "relative w-[76px] sm:w-[94px] aspect-[3/2] rounded-[10px] overflow-hidden border-2 shrink-0 transition-all cursor-pointer",
                  img.kind === "studio"
                    ? "bg-white border-[rgba(50,21,55,0.12)]"
                    : "bg-[#f4f0f6]",
                  active
                    ? "border-[#823690] ring-2 ring-[#823690]/35"
                    : "border-[rgba(50,21,55,0.1)] opacity-85 hover:opacity-100"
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
