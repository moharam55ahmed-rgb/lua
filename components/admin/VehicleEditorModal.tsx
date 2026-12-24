"use client";

import { useEffect, useRef, useState } from "react";
import {
  Box,
  Check,
  Car,
  Film,
  Globe,
  Image as ImageIcon,
  Languages,
  Loader2,
  Palette,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type {
  AdminVehicleRecord,
  Availability,
  FleetCategoryId,
  SketchfabSearchResult,
  VehicleColorOption,
} from "@/types";

interface VehicleEditorModalProps {
  open: boolean;
  editing: AdminVehicleRecord | null;
  onClose: () => void;
  onSaved: (record: AdminVehicleRecord, isNew: boolean) => void;
}

type EditorTab = "basic" | "specs" | "gallery" | "3d" | "seo";

interface GalleryDraft {
  src: string;
  alt: string;
  caption: string;
  captionEn: string;
  kind: "studio" | "scene";
}

function getAdminVideoPreview(rawUrl: string): {
  kind: "video" | "iframe";
  src: string;
} | null {
  const url = rawUrl.trim();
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

function linesToArray(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

const COLOR_PRESETS: Array<{ name: string; nameEn: string; hex: string }> = [
  { name: "أسود ميتاليك", nameEn: "Metallic Black", hex: "#111827" },
  { name: "أبيض لؤلؤي", nameEn: "Pearl White", hex: "#f8fafc" },
  { name: "فضي", nameEn: "Silver", hex: "#cbd5e1" },
  { name: "رمادي معدني", nameEn: "Metallic Grey", hex: "#64748b" },
  { name: "كحلي", nameEn: "Navy Blue", hex: "#1e3a8a" },
  { name: "أحمر عنابي", nameEn: "Burgundy Red", hex: "#991b1b" },
  { name: "بيج / ذهبي", nameEn: "Beige / Gold", hex: "#c8a97e" },
  { name: "أخضر داكن", nameEn: "Dark Green", hex: "#14532d" },
  { name: "أزرق", nameEn: "Blue", hex: "#2563eb" },
  { name: "بني", nameEn: "Brown", hex: "#5c3a21" },
];

export function VehicleEditorModal({
  open,
  editing,
  onClose,
  onSaved,
}: VehicleEditorModalProps) {
  const [tab, setTab] = useState<EditorTab>("basic");
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Basic
  const [name, setName] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [category, setCategory] = useState<FleetCategoryId>("business");
  const [body, setBody] = useState("سيدان");
  const [bodyEn, setBodyEn] = useState("Sedan");
  const [availability, setAvailability] = useState<Availability>("available");
  const [chauffeurAvailable, setChauffeurAvailable] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [pricePerDay, setPricePerDay] = useState(850);
  const [pricePerWeek, setPricePerWeek] = useState(5100);
  const [pricePerMonth, setPricePerMonth] = useState(18500);
  const [deposit, setDeposit] = useState(2000);
  const [dailyKm, setDailyKm] = useState(250);
  const [minAge, setMinAge] = useState(23);
  const [tagline, setTagline] = useState("");
  const [taglineEn, setTaglineEn] = useState("");
  const [descText, setDescText] = useState("");
  const [descTextEn, setDescTextEn] = useState("");

  // Specs
  const [year, setYear] = useState(2025);
  const [seats, setSeats] = useState(5);
  const [doors, setDoors] = useState(4);
  const [luggage, setLuggage] = useState(3);
  const [transmission, setTransmission] = useState("أوتوماتيك 8 سرعات");
  const [transmissionEn, setTransmissionEn] = useState("8-Speed Automatic");
  const [fuel, setFuel] = useState("بنزين");
  const [fuelEn, setFuelEn] = useState("Petrol");
  const [engine, setEngine] = useState("2.0 لتر تيربو");
  const [engineEn, setEngineEn] = useState("2.0L Turbo");
  const [power, setPower] = useState("255 حصان");
  const [powerEn, setPowerEn] = useState("255 HP");
  const [drive, setDrive] = useState("دفع خلفي");
  const [driveEn, setDriveEn] = useState("RWD");
  const [featuresText, setFeaturesText] = useState("");
  const [featuresTextEn, setFeaturesTextEn] = useState("");

  // Media
  const [image, setImage] = useState("");
  const [interiorImage, setInteriorImage] = useState("");
  const [gallery, setGallery] = useState<GalleryDraft[]>([]);
  const [colors, setColors] = useState<VehicleColorOption[]>([]);

  // Showcase Mode (Photos, Video, or 3D)
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [displayMode, setDisplayMode] = useState<"photos" | "video" | "3d">("photos");
  const [sketchfabUid, setSketchfabUid] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [sfQuery, setSfQuery] = useState("");
  const [sfLoading, setSfLoading] = useState(false);
  const [sfError, setSfError] = useState<string | null>(null);
  const [sfResults, setSfResults] = useState<SketchfabSearchResult[]>([]);

  // Per-Vehicle SEO
  const [seoTitleAr, setSeoTitleAr] = useState("");
  const [seoTitleEn, setSeoTitleEn] = useState("");
  const [seoDescAr, setSeoDescAr] = useState("");
  const [seoDescEn, setSeoDescEn] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");
  const [seoOgImage, setSeoOgImage] = useState("");
  const [seoNoIndex, setSeoNoIndex] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab("basic");
    setError(null);
    setSfResults([]);
    setSfError(null);

    if (editing) {
      const v = editing.vehicle;
      const en = editing.en;
      const raw = editing.rawSpecs as Record<string, string | number | undefined>;
      setName(v.name);
      setMake(v.make);
      setModel(v.model);
      setCategory(v.category);
      setBody(v.body);
      setBodyEn(en.body || v.body);
      setAvailability(v.availability);
      setChauffeurAvailable(v.chauffeurAvailable);
      setIsActive(v.isActive ?? true);
      setPricePerDay(v.pricePerDay);
      setPricePerWeek(v.pricePerWeek);
      setPricePerMonth(v.pricePerMonth);
      setDeposit(v.deposit);
      setDailyKm(v.dailyKm);
      setMinAge(v.minAge);
      setTagline(v.tagline);
      setTaglineEn(en.tagline || "");
      setDescText((v.description ?? []).join("\n"));
      setDescTextEn((en.description ?? []).join("\n"));

      setYear(Number(v.specs.year ?? 2025));
      setSeats(Number(v.specs.seats ?? 5));
      setDoors(Number(v.specs.doors ?? 4));
      setLuggage(Number(v.specs.luggage ?? 3));
      setTransmission(v.specs.transmission || "");
      setTransmissionEn(String(raw.transmissionEn ?? en.transmission ?? ""));
      setFuel(v.specs.fuel || "");
      setFuelEn(String(raw.fuelEn ?? en.fuel ?? ""));
      setEngine(v.specs.engine || "");
      setEngineEn(String(raw.engineEn ?? en.engine ?? ""));
      setPower(v.specs.power || "");
      setPowerEn(String(raw.powerEn ?? en.power ?? ""));
      setDrive(v.specs.drive || "");
      setDriveEn(String(raw.driveEn ?? en.drive ?? ""));
      setFeaturesText((v.features ?? []).join("\n"));
      setFeaturesTextEn((en.features ?? []).join("\n"));

      setImage(v.image);
      setInteriorImage(v.showcase360?.interior || "");
      setGallery(
        (editing.rawGallery ?? v.gallery ?? []).map((g, i) => ({
          src: g.src,
          alt: g.alt || v.name,
          caption: g.caption || "",
          captionEn: g.captionEn || en.captions?.[i] || g.caption || "",
          kind: g.kind || "studio",
        }))
      );
      setColors(
        (v.colors ?? []).map((c, idx) => ({
          id: c.id || `color-${idx + 1}`,
          name: c.name || "",
          nameEn: c.nameEn || c.name || "",
          hex: c.hex || "#111827",
          image: c.image || "",
        }))
      );

      const savedUid = v.showcase360?.sketchfabUid || "";
      const savedVideo = v.showcase360?.videoUrl || "";
      const rawMode = v.showcase360?.displayMode;
      const savedMode: "photos" | "video" | "3d" =
        rawMode === "photos" || rawMode === "video" || rawMode === "3d"
          ? rawMode
          : "photos";
      setDisplayMode(savedMode);
      setSketchfabUid(savedUid);
      setVideoUrl(savedVideo);
      setVideoError(null);
      setSfQuery(`${v.make} ${v.model}`.trim());

      setSeoTitleAr(v.seo?.metaTitleAr || "");
      setSeoTitleEn(v.seo?.metaTitleEn || "");
      setSeoDescAr(v.seo?.metaDescriptionAr || "");
      setSeoDescEn(v.seo?.metaDescriptionEn || "");
      setSeoKeywords(v.seo?.keywords || "");
      setSeoOgImage(v.seo?.ogImage || "");
      setSeoNoIndex(Boolean(v.seo?.noIndex));
    } else {
      setName("");
      setMake("");
      setModel("");
      setCategory("business");
      setBody("سيدان");
      setBodyEn("Sedan");
      setAvailability("available");
      setChauffeurAvailable(true);
      setIsActive(true);
      setPricePerDay(950);
      setPricePerWeek(0);
      setPricePerMonth(0);
      setDeposit(0);
      setDailyKm(0);
      setMinAge(0);
      setTagline("");
      setTaglineEn("");
      setDescText("");
      setDescTextEn("");

      setYear(0);
      setSeats(0);
      setDoors(0);
      setLuggage(0);
      setTransmission("");
      setTransmissionEn("");
      setFuel("");
      setFuelEn("");
      setEngine("");
      setEngineEn("");
      setPower("");
      setPowerEn("");
      setDrive("");
      setDriveEn("");
      setFeaturesText("");
      setFeaturesTextEn("");

      setImage("");
      setInteriorImage("");
      setGallery([]);
      setColors([]);
      setDisplayMode("photos");
      setSketchfabUid("");
      setVideoUrl("");
      setVideoError(null);
      setSfQuery("");
      setSeoTitleAr("");
      setSeoTitleEn("");
      setSeoDescAr("");
      setSeoDescEn("");
      setSeoKeywords("");
      setSeoOgImage("");
      setSeoNoIndex(false);
    }
  }, [open, editing]);

  useEffect(() => {
    if (!editing && !sfQuery && (make || model)) {
      // keep user-typed query synced until searched
    }
  }, [make, model, editing, sfQuery]);

  if (!open) return null;

  const handleVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoError(null);
    setUploadingVideo(true);
    try {
      const res = await adminApi.uploadVideo(file);
      setVideoUrl(res.url);
      setDisplayMode("video");
    } catch (err) {
      setVideoError(
        err instanceof Error ? err.message : "تعذر رفع ملف الفيديو، تأكد أن الصيغة MP4/WebM وحجمه مناسب."
      );
    } finally {
      setUploadingVideo(false);
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  };

  const handleSketchfabSearch = async (customQuery?: string) => {
    const q = (customQuery ?? sfQuery).trim() || `${make} ${model}`.trim() || name.trim();
    if (!q) {
      setSfError("اكتب اسم السيارة أو الموديل أولًا (مثال: Range Rover).");
      return;
    }
    setSfQuery(q);
    setSfError(null);
    setSfLoading(true);
    try {
      const results = await adminApi.searchSketchfab(q);
      setSfResults(results);
      if (results.length === 0) {
        setSfError("لم نجد مجسمات مطابقة. جرّب اسم الماركة والموديل بالإنجليزية (مثل Mercedes S Class).");
      }
    } catch (err) {
      setSfError(
        err instanceof Error ? err.message : "تعذر البحث في مكتبة 3D حاليًا."
      );
    } finally {
      setSfLoading(false);
    }
  };

  const handleAutoTranslate = async () => {
    setTranslating(true);
    try {
      const arDesc = linesToArray(descText);
      const arFeats = linesToArray(featuresText);
      const tr = await adminApi.translateTexts(
        [
          body,
          tagline,
          transmission,
          fuel,
          engine,
          power,
          drive,
          ...arDesc,
          ...arFeats,
        ],
        "ar",
        "en"
      );
      let i = 0;
      setBodyEn(tr[i++] || bodyEn);
      setTaglineEn(tr[i++] || taglineEn);
      setTransmissionEn(tr[i++] || transmissionEn);
      setFuelEn(tr[i++] || fuelEn);
      setEngineEn(tr[i++] || engineEn);
      setPowerEn(tr[i++] || powerEn);
      setDriveEn(tr[i++] || driveEn);
      setDescTextEn(arDesc.map(() => tr[i++] || "").join("\n"));
      setFeaturesTextEn(arFeats.map(() => tr[i++] || "").join("\n"));
    } catch {
      setError("تعذر إتمام الترجمة التلقائية حاليًا.");
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !make.trim() || !model.trim()) {
      setError("يرجى إدخال اسم السيارة والشركة المصنعة والموديل.");
      setTab("basic");
      return;
    }
    if (!image.trim()) {
      setError("يرجى رفع أو إدخال رابط الصورة الرئيسية للسيارة من تبويب الصور.");
      setTab("gallery");
      return;
    }

    const cleanGallery = gallery
      .filter((g) => g.src.trim())
      .map((g) => ({
        src: g.src.trim(),
        alt: g.alt.trim() || name.trim(),
        caption: g.caption.trim() || "صورة السيارة",
        captionEn: g.captionEn.trim() || g.caption.trim() || "Vehicle Photo",
        kind: g.kind,
      }));

    if (cleanGallery.length === 0) {
      cleanGallery.push({
        src: image.trim(),
        alt: name.trim(),
        caption: "الشكل الخارجي",
        captionEn: "Exterior View",
        kind: "studio",
      });
    }

    setSaving(true);

    let nextBodyEn = bodyEn.trim();
    let nextTaglineEn = taglineEn.trim();
    let nextDescEn = linesToArray(descTextEn);
    let nextFeaturesEn = linesToArray(featuresTextEn);
    let nextTransEn = transmissionEn;
    let nextFuelEn = fuelEn;
    let nextEngineEn = engineEn;
    let nextPowerEn = powerEn;
    let nextDriveEn = driveEn;

    const arDesc = linesToArray(descText);
    const arFeats = linesToArray(featuresText);

    const cleanColors = colors
      .filter((c) => c.name.trim() || c.nameEn.trim() || c.image.trim())
      .map((c, idx) => ({
        id: c.id?.trim() || `color-${Date.now()}-${idx + 1}`,
        name: c.name.trim() || c.nameEn.trim() || `لون ${idx + 1}`,
        nameEn: c.nameEn.trim() || "",
        hex: /^#[0-9a-fA-F]{3,8}$/.test(c.hex.trim())
          ? c.hex.trim()
          : "#111827",
        image: c.image.trim() || image.trim(),
      }));

    const missingColorEnIdx = cleanColors
      .map((c, idx) => (!c.nameEn ? idx : -1))
      .filter((idx) => idx >= 0);

    if (
      !nextBodyEn ||
      !nextTaglineEn ||
      nextDescEn.length === 0 ||
      nextFeaturesEn.length === 0 ||
      missingColorEnIdx.length > 0
    ) {
      try {
        const tr = await adminApi.translateTexts(
          [
            body,
            tagline,
            transmission,
            fuel,
            engine,
            power,
            drive,
            ...arDesc,
            ...arFeats,
            ...missingColorEnIdx.map((idx) => cleanColors[idx].name),
          ],
          "ar",
          "en"
        );
        let i = 0;
        if (!nextBodyEn) nextBodyEn = tr[i];
        i++;
        if (!nextTaglineEn) nextTaglineEn = tr[i];
        i++;
        if (!nextTransEn.trim()) nextTransEn = tr[i];
        i++;
        if (!nextFuelEn.trim()) nextFuelEn = tr[i];
        i++;
        if (!nextEngineEn.trim()) nextEngineEn = tr[i];
        i++;
        if (!nextPowerEn.trim()) nextPowerEn = tr[i];
        i++;
        if (!nextDriveEn.trim()) nextDriveEn = tr[i];
        i++;
        const trDesc = arDesc.map(() => tr[i++] || "");
        const trFeats = arFeats.map(() => tr[i++] || "");
        missingColorEnIdx.forEach((idx) => {
          cleanColors[idx].nameEn = tr[i++] || cleanColors[idx].name;
        });
        if (nextDescEn.length === 0) nextDescEn = trDesc;
        if (nextFeaturesEn.length === 0) nextFeaturesEn = trFeats;
      } catch {
        missingColorEnIdx.forEach((idx) => {
          cleanColors[idx].nameEn = cleanColors[idx].name;
        });
      }
    }

    const finalColors = cleanColors.map((c) => ({
      ...c,
      nameEn: c.nameEn || c.name,
    }));

    const payload = {
      name: name.trim(),
      make: make.trim(),
      model: model.trim(),
      category,
      body: body.trim() || "سيدان",
      body_en: nextBodyEn || body.trim() || "Sedan",
      image: image.trim(),
      alt: name.trim(),
      tagline: tagline.trim(),
      tagline_en: nextTaglineEn || tagline.trim(),
      description: arDesc,
      description_en: nextDescEn,
      price_per_day: Number(pricePerDay),
      price_per_week: Number(pricePerWeek),
      price_per_month: Number(pricePerMonth),
      deposit: Number(deposit),
      daily_km: Number(dailyKm),
      min_age: Number(minAge),
      availability,
      chauffeur_available: chauffeurAvailable,
      is_active: isActive,
      specs: {
        year: Number(year),
        seats: Number(seats),
        doors: Number(doors),
        luggage: Number(luggage),
        transmission,
        transmissionEn: nextTransEn,
        fuel,
        fuelEn: nextFuelEn,
        engine,
        engineEn: nextEngineEn,
        power,
        powerEn: nextPowerEn,
        drive,
        driveEn: nextDriveEn,
      },
      features: arFeats,
      features_en: nextFeaturesEn,
      gallery: cleanGallery,
      colors: finalColors,
      showcase360: {
        displayMode,
        ...(sketchfabUid.trim() ? { sketchfabUid: sketchfabUid.trim() } : {}),
        ...(videoUrl.trim() ? { videoUrl: videoUrl.trim() } : {}),
        front34: image.trim(),
        ...(interiorImage.trim() ? { interior: interiorImage.trim() } : {}),
      },
      seo:
        seoTitleAr ||
        seoTitleEn ||
        seoDescAr ||
        seoDescEn ||
        seoKeywords ||
        seoOgImage ||
        seoNoIndex
          ? {
              metaTitleAr: seoTitleAr.trim() || undefined,
              metaTitleEn: seoTitleEn.trim() || undefined,
              metaDescriptionAr: seoDescAr.trim() || undefined,
              metaDescriptionEn: seoDescEn.trim() || undefined,
              keywords: seoKeywords.trim() || undefined,
              ogImage: seoOgImage.trim() || undefined,
              noIndex: seoNoIndex,
            }
          : null,
    };

    try {
      const saved = editing
        ? await adminApi.updateVehicle(editing.id, payload)
        : await adminApi.createVehicle(payload);
      onSaved(saved, !editing);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "تعذر حفظ بيانات السيارة."
      );
    } finally {
      setSaving(false);
    }
  };

  const tabs: Array<{ id: EditorTab; label: string; icon: typeof Car }> = [
    { id: "basic", label: "الأساسية والأسعار", icon: Car },
    { id: "specs", label: "المواصفات والمميزات", icon: Settings2 },
    { id: "gallery", label: "الصور والألوان", icon: ImageIcon },
    { id: "3d", label: "العرض (صور / فيديو / 3D)", icon: Box },
    { id: "seo", label: "الظهور في جوجل (SEO)", icon: Globe },
  ];

  const cleanUidMatch = sketchfabUid.trim().match(/([a-f0-9]{32})/i);
  const previewUid = cleanUidMatch ? cleanUidMatch[1].toLowerCase() : "";
  const videoPreview = getAdminVideoPreview(videoUrl);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[300] bg-[#140818]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="relative w-full max-w-[960px] max-h-[calc(100dvh-28px)] bg-white rounded-3xl shadow-2xl border border-[#321537]/15 flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#321537] text-white shrink-0">
          <div>
            <p className="text-[11px] font-bold text-[#f9cc10]">
              {editing ? "تعديل بيانات السيارة" : "إضافة سيارة جديدة للأسطول"}
            </p>
            <h2 className="text-lg sm:text-xl font-bold">
              {editing ? editing.vehicle.name : name || "سيارة جديدة"}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={translating}
              onClick={() => void handleAutoTranslate()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#823690] hover:bg-[#9943a9] text-white text-xs font-bold cursor-pointer"
            >
              {translating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Languages className="w-3.5 h-3.5 text-[#f9cc10]" />
              )}
              <span className="hidden sm:inline">ترجمة تلقائية للإنجليزي</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4 Tabs Navigation */}
        <div className="flex flex-wrap gap-2 px-6 py-3 bg-[#f8f5fa] border-b border-[#321537]/10 shrink-0">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (t.id === "3d" && !sfQuery) {
                    setSfQuery(`${make} ${model}`.trim() || name.trim());
                  }
                  setTab(t.id);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#321537] text-[#f9cc10] shadow-xs"
                    : "bg-white text-[#321537] border border-[#321537]/12 hover:border-[#823690]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
                {t.id === "3d" && (previewUid || videoPreview) && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
              {error}
            </div>
          )}

          {tab === "basic" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    اسم السيارة الكامل *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: Range Rover Autobiography"
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    الشركة المصنعة *
                  </label>
                  <input
                    type="text"
                    required
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    placeholder="مثال: Land Rover"
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    الموديل *
                  </label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="مثال: Range Rover"
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    الفئة
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FleetCategoryId)}
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="first">الدرجة الأولى (First Class)</option>
                    <option value="business">درجة الأعمال (Business)</option>
                    <option value="suv">الدفع الرباعي (SUV)</option>
                    <option value="comfort">الراحة (Comfort)</option>
                    <option value="minivan">الميني فان (Minivan)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    نوع الهيكل (عربي)
                  </label>
                  <input
                    type="text"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    نوع الهيكل (إنجليزي)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={bodyEn}
                    onChange={(e) => setBodyEn(e.target.value)}
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              {/* Pricing Row */}
              <div className="p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#321537] mb-1">
                    السعر اليومي (ر.س) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={pricePerDay}
                    onChange={(e) => setPricePerDay(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-sm font-bold text-[#823690]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#321537] mb-1">
                    الأسبوعي (ر.س)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={pricePerWeek}
                    onChange={(e) => setPricePerWeek(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#321537] mb-1">
                    الشهري (ر.س)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={pricePerMonth}
                    onChange={(e) => setPricePerMonth(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#321537] mb-1">
                    الضمان المسترد
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={deposit}
                    onChange={(e) => setDeposit(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#321537] mb-1">
                    الكيلومترات/يوم
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={dailyKm}
                    onChange={(e) => setDailyKm(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#321537] mb-1">
                    أقل عمر (سنة)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={minAge}
                    onChange={(e) => setMinAge(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Status & Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    حالة التوفر
                  </label>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value as Availability)}
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="available">متاحة الآن</option>
                    <option value="limited">توفر محدود</option>
                    <option value="on-request">حسب الطلب</option>
                  </select>
                </div>

                <label className="flex items-center gap-3 p-3 rounded-xl border border-[#321537]/12 bg-[#faf8fc] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={chauffeurAvailable}
                    onChange={(e) => setChauffeurAvailable(e.target.checked)}
                    className="w-4 h-4 accent-[#823690]"
                  />
                  <span className="text-sm font-semibold text-[#321537]">
                    متاحة مع سائق محترف
                  </span>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl border border-[#321537]/12 bg-[#faf8fc] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 accent-[#823690]"
                  />
                  <span className="text-sm font-semibold text-[#321537]">
                    ظاهرة في الموقع العام
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    العنوان الترويجي المختصر (عربي — اختياري)
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="اتركه فارغاً إذا لم ترغب في إظهاره"
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    العنوان الترويجي (إنجليزي)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={taglineEn}
                    onChange={(e) => setTaglineEn(e.target.value)}
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    الوصف التفصيلي (عربي — سطر لكل فقرة)
                  </label>
                  <textarea
                    rows={3}
                    value={descText}
                    onChange={(e) => setDescText(e.target.value)}
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    الوصف التفصيلي (إنجليزي — سطر لكل فقرة)
                  </label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={descTextEn}
                    onChange={(e) => setDescTextEn(e.target.value)}
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === "specs" && (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#f6f3f7] border border-[#321537]/10 px-4 py-2.5 text-xs text-[#321537] font-medium">
                أي حقل تتركه فارغاً أو قيمته <bdi dir="ltr">0</bdi> لن يظهر للعميل في صفحة السيارة أو جدول المقارنة — تظهر فقط البيانات التي تملؤها.
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    سنة الصنع
                  </label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    عدد المقاعد
                  </label>
                  <input
                    type="number"
                    value={seats}
                    onChange={(e) => setSeats(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    الأبواب
                  </label>
                  <input
                    type="number"
                    value={doors}
                    onChange={(e) => setDoors(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    الحقائب
                  </label>
                  <input
                    type="number"
                    value={luggage}
                    onChange={(e) => setLuggage(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  ["ناقل الحركة (عربي)", transmission, setTransmission, false],
                  ["Transmission (EN)", transmissionEn, setTransmissionEn, true],
                  ["نوع الوقود (عربي)", fuel, setFuel, false],
                  ["Fuel (EN)", fuelEn, setFuelEn, true],
                  ["المحرك (عربي)", engine, setEngine, false],
                  ["Engine (EN)", engineEn, setEngineEn, true],
                  ["القوة الحصانية (عربي)", power, setPower, false],
                  ["Power (EN)", powerEn, setPowerEn, true],
                  ["نظام الدفع (عربي)", drive, setDrive, false],
                  ["Drivetrain (EN)", driveEn, setDriveEn, true],
                ].map(([lbl, val, setter, isLtr]) => (
                  <div key={String(lbl)}>
                    <label className="block text-xs font-bold text-[#321537] mb-1">
                      {String(lbl)}
                    </label>
                    <input
                      type="text"
                      dir={isLtr ? "ltr" : "rtl"}
                      value={String(val)}
                      onChange={(e) =>
                        (setter as (v: string) => void)(e.target.value)
                      }
                      className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2 text-sm"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    المزايا والتجهيزات (عربي — ميزة في كل سطر)
                  </label>
                  <textarea
                    rows={5}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    Features (EN — one per line)
                  </label>
                  <textarea
                    rows={5}
                    dir="ltr"
                    value={featuresTextEn}
                    onChange={(e) => setFeaturesTextEn(e.target.value)}
                    className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === "gallery" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ImageUploadField
                  label="الصورة الرئيسية للسيارة *"
                  value={image}
                  onChange={setImage}
                  folder="cars"
                  hint="تظهر في البطاقات والصفحة الرئيسية"
                />
                <ImageUploadField
                  label="صورة المقصورة الداخلية (اختياري)"
                  value={interiorImage}
                  onChange={setInteriorImage}
                  folder="cars"
                  hint="تظهر في زر المقصورة الداخلية"
                />
              </div>

              {/* Vehicle Multi-Color Variants with Dedicated Photos */}
              <div className="pt-4 border-t border-[#321537]/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#321537] flex items-center gap-1.5">
                      <Palette className="w-4 h-4 text-[#823690]" />
                      <span>ألوان السيارة وصورها ({colors.length})</span>
                    </h3>
                    <p className="text-xs text-[#6c5c71]">
                      أضف أي عدد من الألوان للسيارة واربط كل لون بصورة السيارة الخاصة به (تظهر كدوائر ألوان تفاعلية للعميل).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setColors((prev) => [
                        ...prev,
                        {
                          id: `color-${Date.now()}-${prev.length + 1}`,
                          name: "",
                          nameEn: "",
                          hex: "#111827",
                          image: image.trim() || "",
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#823690] text-white text-xs font-bold hover:bg-[#6d2a79] cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#f9cc10]" />
                    <span>إضافة لون جديد</span>
                  </button>
                </div>

                {/* Quick Color Preset Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[#6c5c71] me-1">
                    إضافة سريعة:
                  </span>
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() =>
                        setColors((prev) => [
                          ...prev,
                          {
                            id: `color-${Date.now()}-${prev.length + 1}`,
                            name: preset.name,
                            nameEn: preset.nameEn,
                            hex: preset.hex,
                            image: "",
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#321537]/15 hover:border-[#823690] text-[11px] font-semibold text-[#321537] cursor-pointer transition-colors"
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>

                {colors.length === 0 ? (
                  <p className="text-xs text-[#6c5c71] bg-[#faf8fc] border border-dashed border-[#321537]/20 rounded-xl p-3 text-center">
                    لا توجد ألوان مضافة بعد — اضغط «إضافة لون جديد» أو اختر من الألوان السريعة بالأعلى.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {colors.map((c, idx) => (
                      <div
                        key={c.id || idx}
                        className="p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/12 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-5 h-5 rounded-full border border-black/20 shrink-0 shadow-xs"
                              style={{ backgroundColor: c.hex || "#111827" }}
                            />
                            <span className="text-xs font-bold text-[#321537]">
                              لون رقم {idx + 1}
                              {c.name ? ` — ${c.name}` : ""}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setColors((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-red-600 hover:text-red-700 inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>حذف</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-[96px_1fr_1fr] gap-3 items-end">
                          <div>
                            <label className="block text-[11px] font-bold text-[#321537] mb-1">
                              درجة اللون
                            </label>
                            <div className="flex items-center gap-2 rounded-lg border border-[#321537]/15 bg-white px-2 py-1.5">
                              <input
                                type="color"
                                value={
                                  /^#[0-9a-fA-F]{6}$/.test(c.hex)
                                    ? c.hex
                                    : "#111827"
                                }
                                onChange={(e) =>
                                  setColors((prev) =>
                                    prev.map((item, i) =>
                                      i === idx
                                        ? { ...item, hex: e.target.value }
                                        : item
                                    )
                                  )
                                }
                                className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                              />
                              <span
                                dir="ltr"
                                className="text-[10px] font-mono text-[#6c5c71]"
                              >
                                {c.hex}
                              </span>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#321537] mb-1">
                              اسم اللون (عربي) *
                            </label>
                            <input
                              type="text"
                              placeholder="مثال: أبيض لؤلؤي"
                              value={c.name}
                              onChange={(e) =>
                                setColors((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, name: e.target.value }
                                      : item
                                  )
                                )
                              }
                              className="w-full rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#321537] mb-1">
                              Color Name (EN)
                            </label>
                            <input
                              type="text"
                              dir="ltr"
                              placeholder="e.g. Pearl White"
                              value={c.nameEn}
                              onChange={(e) =>
                                setColors((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, nameEn: e.target.value }
                                      : item
                                  )
                                )
                              }
                              className="w-full rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-xs"
                            />
                          </div>
                        </div>

                        <ImageUploadField
                          label="صورة السيارة بهذا اللون (WebP أو رابط)"
                          value={c.image}
                          onChange={(url) =>
                            setColors((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, image: url } : item
                              )
                            )
                          }
                          folder="cars"
                          compact
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#321537]/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#321537]">
                      معرض الصور الإضافية ({gallery.length})
                    </h3>
                    <p className="text-xs text-[#6c5c71]">
                      أضف صورًا متعددة للسيارة (زوايا خارجية أو داخلية)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setGallery((prev) => [
                        ...prev,
                        {
                          src: "",
                          alt: name || "صورة السيارة",
                          caption: "زاوية إضافية",
                          captionEn: "Additional Angle",
                          kind: "studio",
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#321537] text-white text-xs font-bold hover:bg-[#491e52] cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#f9cc10]" />
                    <span>إضافة صورة للمعرض</span>
                  </button>
                </div>

                {gallery.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/10 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#823690]">
                        صورة رقم {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setGallery((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-red-600 hover:text-red-700 inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف</span>
                      </button>
                    </div>
                    <ImageUploadField
                      label="ملف الصورة أو الرابط"
                      value={item.src}
                      onChange={(url) =>
                        setGallery((prev) =>
                          prev.map((g, i) => (i === idx ? { ...g, src: url } : g))
                        )
                      }
                      folder="cars"
                      compact
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="التسمية بالعربية"
                        value={item.caption}
                        onChange={(e) =>
                          setGallery((prev) =>
                            prev.map((g, i) =>
                              i === idx ? { ...g, caption: e.target.value } : g
                            )
                          )
                        }
                        className="rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="Caption (EN)"
                        value={item.captionEn}
                        onChange={(e) =>
                          setGallery((prev) =>
                            prev.map((g, i) =>
                              i === idx ? { ...g, captionEn: e.target.value } : g
                            )
                          )
                        }
                        className="rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-xs"
                      />
                      <select
                        value={item.kind}
                        onChange={(e) =>
                          setGallery((prev) =>
                            prev.map((g, i) =>
                              i === idx
                                ? {
                                    ...g,
                                    kind: e.target.value as "studio" | "scene",
                                  }
                                : g
                            )
                          )
                        }
                        className="rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-xs"
                      >
                        <option value="studio">خلفية ستوديو (Studio)</option>
                        <option value="scene">مشهد متكامل (Scene)</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "3d" && (
            <div className="space-y-5">
              {/* Showcase Type Chooser: Photos vs Video vs 3D */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setDisplayMode("photos")}
                  className={`flex items-start gap-3 p-4 rounded-2xl border text-start transition-all cursor-pointer ${
                    displayMode === "photos"
                      ? "bg-[#321537] text-white border-[#321537] shadow-md"
                      : "bg-[#faf8fc] text-[#321537] border-[#321537]/12 hover:border-[#823690]"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${
                      displayMode === "photos"
                        ? "bg-[#f9cc10] text-[#321537]"
                        : "bg-white text-[#823690] border border-[#321537]/10"
                    }`}
                  >
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm flex items-center gap-2">
                      <span>عرض الصور والمعرض</span>
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 leading-relaxed ${
                        displayMode === "photos" ? "text-white/80" : "text-[#6c5c71]"
                      }`}
                    >
                      يعرض صور السيارة والمقصورة الداخلية للعميل بدلاً من الـ 3D
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDisplayMode("video")}
                  className={`flex items-start gap-3 p-4 rounded-2xl border text-start transition-all cursor-pointer ${
                    displayMode === "video"
                      ? "bg-[#321537] text-white border-[#321537] shadow-md"
                      : "bg-[#faf8fc] text-[#321537] border-[#321537]/12 hover:border-[#823690]"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${
                      displayMode === "video"
                        ? "bg-[#f9cc10] text-[#321537]"
                        : "bg-white text-[#823690] border border-[#321537]/10"
                    }`}
                  >
                    <Video className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm flex items-center gap-2">
                      <span>عرض فيديو للسيارة</span>
                      {videoPreview && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px]">
                          محفوظ
                        </span>
                      )}
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 leading-relaxed ${
                        displayMode === "video" ? "text-white/80" : "text-[#6c5c71]"
                      }`}
                    >
                      ارفع فيديو تصوير أو رابط يوتيوب / MP4 بدل الـ 3D
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDisplayMode("3d")}
                  className={`flex items-start gap-3 p-4 rounded-2xl border text-start transition-all cursor-pointer ${
                    displayMode === "3d"
                      ? "bg-[#321537] text-white border-[#321537] shadow-md"
                      : "bg-[#faf8fc] text-[#321537] border-[#321537]/12 hover:border-[#823690]"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${
                      displayMode === "3d"
                        ? "bg-[#f9cc10] text-[#321537]"
                        : "bg-white text-[#823690] border border-[#321537]/10"
                    }`}
                  >
                    <Box className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm flex items-center gap-2">
                      <span>عرض مجسم 3D تفاعلي</span>
                      {previewUid && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px]">
                          محفوظ
                        </span>
                      )}
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 leading-relaxed ${
                        displayMode === "3d" ? "text-white/80" : "text-[#6c5c71]"
                      }`}
                    >
                      يتيح للعميل تدوير السيارة 360° وتقريب التفاصيل
                    </p>
                  </div>
                </button>
              </div>

              {displayMode === "photos" ? (
                <div className="p-5 rounded-2xl bg-[#faf8fc] border border-[#321537]/12 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#321537]">
                        العرض الحالي للعميل: الصور والمعرض ({gallery.length} صورة)
                      </p>
                      <p className="text-xs text-[#6c5c71] mt-1 leading-relaxed">
                        ستظهر للعميل الصور الرئيسية ومعرض الصور والمقصورة الداخلية فقط بدون تحميل مجسم 3D.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab("gallery")}
                      className="px-4 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold hover:bg-[#491e52] cursor-pointer"
                    >
                      تعديل الصور والمعرض
                    </button>
                  </div>
                  {previewUid && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex flex-wrap items-center justify-between gap-2">
                      <span>
                        مجسم 3D محفوظ وجاهز لهذه السيارة — يمكنك إعادة تفعيله في أي وقت بالضغط على خيار «عرض مجسم 3D تفاعلي».
                      </span>
                      <button
                        type="button"
                        onClick={() => setDisplayMode("3d")}
                        className="px-3 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        تفعيل الـ 3D
                      </button>
                    </div>
                  )}
                </div>
              ) : displayMode === "video" ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-gradient-to-l from-[#321537] to-[#4b1f53] text-white flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f9cc10]">
                        <Film className="w-4 h-4" />
                        <span>عرض فيديو السيارة بدل المجسم 3D</span>
                      </p>
                      <p className="text-xs text-white/85 leading-relaxed">
                        صوّر السيارة فيديو من الخارج والداخل وارفعه مباشرة هنا (MP4 / WebM حتى 50 ميجا) أو ألصق رابط يوتيوب ليظهر للعميل في واجهة العرض الرئيسية.
                      </p>
                    </div>
                    {videoUrl.trim() && (
                      <button
                        type="button"
                        onClick={() => setVideoUrl("")}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                      >
                        إزالة الفيديو
                      </button>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#321537]/12 bg-[#faf8fc] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-bold text-[#321537]">
                        ملف الفيديو أو الرابط المباشر
                      </label>
                      <div>
                        <input
                          ref={videoInputRef}
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime"
                          onChange={handleVideoFile}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploadingVideo}
                          onClick={() => videoInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold hover:bg-[#491e52] transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          {uploadingVideo ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {uploadingVideo ? "جاري رفع الفيديو..." : "رفع فيديو من جهازك"}
                          </span>
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      dir="ltr"
                      value={videoUrl}
                      onChange={(e) => {
                        setVideoUrl(e.target.value);
                        setVideoError(null);
                      }}
                      placeholder="https://www.youtube.com/watch?v=... أو رابط ملف MP4 مباشر"
                      className="w-full rounded-xl border border-[#321537]/15 bg-white px-3.5 py-2.5 text-sm"
                    />
                    <p className="text-[11px] text-[#6c5c71]">
                      يدعم: الفيديوهات المرفوعة من الجهاز (MP4 / WebM / MOV) أو روابط YouTube وYouTube Shorts وVimeo.
                    </p>
                    {videoError && (
                      <p className="text-xs font-semibold text-red-600">{videoError}</p>
                    )}
                  </div>

                  {videoPreview && (
                    <div className="rounded-2xl overflow-hidden border border-[#321537]/15 bg-[#120616]">
                      <div className="px-4 py-2.5 bg-[#240d28] text-white flex items-center justify-between text-xs">
                        <span className="font-bold text-[#f9cc10]">
                          معاينة فيديو السيارة
                        </span>
                        <span className="text-white/75 text-[11px]">
                          سيظهر للعميل كعرض افتراضي في صفحة السيارة
                        </span>
                      </div>
                      <div className="aspect-[16/9] w-full bg-black">
                        {videoPreview.kind === "iframe" ? (
                          <iframe
                            title="Vehicle Video Preview"
                            src={videoPreview.src}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full border-0"
                          />
                        ) : (
                          <video
                            src={videoPreview.src}
                            controls
                            playsInline
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Explainer Banner */}
                  <div className="p-4 rounded-2xl bg-gradient-to-l from-[#321537] to-[#4b1f53] text-white flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f9cc10]">
                        <Sparkles className="w-4 h-4" />
                        <span>مختار المجسم التفاعلي 3D لأي سيارة</span>
                      </p>
                      <p className="text-xs text-white/85 leading-relaxed">
                        ابحث باسم السيارة بالإنجليزية واضغط على المجسم المناسب ليظهر
                        للعميل في صفحة السيارة مع إمكانية التدوير 360° وتغيير اللون
                        وزوايا الكاميرا تلقائيًا.
                      </p>
                    </div>
                    {previewUid && (
                      <button
                        type="button"
                        onClick={() => setSketchfabUid("")}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                      >
                        إزالة المجسم الحالي
                      </button>
                    )}
                  </div>

                  {/* Search Bar */}
                  <div className="flex flex-wrap gap-2.5">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search
                        className="w-4 h-4 text-[#823690] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={sfQuery}
                        onChange={(e) => setSfQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void handleSketchfabSearch();
                          }
                        }}
                        placeholder="e.g. Range Rover Sport, Mercedes G63, Porsche Cayenne..."
                        className="w-full rounded-xl border border-[#321537]/15 bg-[#faf8fc] px-10 py-3 text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={sfLoading}
                      onClick={() => void handleSketchfabSearch()}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#321537] text-[#f9cc10] text-sm font-bold hover:bg-[#491e52] transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {sfLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Search className="w-4 h-4" />
                      )}
                      <span>{sfLoading ? "جاري البحث..." : "بحث عن مجسم 3D"}</span>
                    </button>
                  </div>

                  {sfError && (
                    <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
                      {sfError}
                    </p>
                  )}

                  {/* Results Grid */}
                  {sfResults.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {sfResults.map((item) => {
                        const selected = previewUid === item.uid.toLowerCase();
                        return (
                          <button
                            key={item.uid}
                            type="button"
                            onClick={() => setSketchfabUid(item.uid)}
                            className={`text-start rounded-2xl overflow-hidden border transition-all cursor-pointer bg-white ${
                              selected
                                ? "border-[#823690] ring-2 ring-[#823690]/25 shadow-md"
                                : "border-[#321537]/12 hover:border-[#823690]/50"
                            }`}
                          >
                            <div className="aspect-[16/10] bg-[#1a0a1e] relative overflow-hidden">
                              {item.thumbnail ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.thumbnail}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full grid place-items-center text-white/40">
                                  <Box className="w-8 h-8" />
                                </div>
                              )}
                              {selected && (
                                <span className="absolute top-2 end-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f9cc10] text-[#321537] text-[11px] font-bold">
                                  <Check className="w-3 h-3" />
                                  مختار
                                </span>
                              )}
                            </div>
                            <div className="p-3">
                              <p
                                dir="ltr"
                                className="text-xs font-bold text-[#321537] truncate"
                              >
                                {item.name}
                              </p>
                              <p className="text-[11px] text-[#6c5c71] mt-1">
                                {(item.faceCount / 1000).toFixed(0)}k مضلع •{" "}
                                <span className="text-[#823690] font-semibold">
                                  اختيار هذا المجسم
                                </span>
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Direct Model Link or Code Paste */}
                  <div>
                    <label className="block text-xs font-bold text-[#321537] mb-1">
                      رابط المجسم التفاعلي 3D مباشرة (اختياري)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={sketchfabUid}
                      onChange={(e) => setSketchfabUid(e.target.value)}
                      placeholder="ألصق رابط المجسم أو الكود التعريفي الخاص به هنا..."
                      className="w-full rounded-xl border border-[#321537]/15 px-3.5 py-2.5 text-sm font-mono"
                    />
                  </div>

                  {/* Live 3D Interactive Preview */}
                  {previewUid && (
                    <div className="rounded-2xl overflow-hidden border border-[#321537]/15 bg-[#120616]">
                      <div className="px-4 py-2.5 bg-[#240d28] text-white flex items-center justify-between text-xs">
                        <span className="font-bold text-[#f9cc10]">
                          معاينة حية للمجسم 3D (اسحب للتدوير)
                        </span>
                        <span className="text-white/70 text-[11px]">
                          معاينة تفاعلية جاهزة للعرض
                        </span>
                      </div>
                      <div className="aspect-[16/9] w-full">
                        <iframe
                          title="Interactive 3D Preview"
                          src={`https://sketchfab.com/models/${previewUid}/embed?autostart=1&ui_theme=dark&ui_infos=0&ui_watermark=0`}
                          allow="autoplay; fullscreen; xr-spatial-tracking"
                          className="w-full h-full border-0"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {tab === "seo" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#faf8fc] border border-[#321537]/10 space-y-1">
                <p className="text-xs font-bold text-[#823690]">
                  معاينة نتيجة البحث لهذه السيارة في جوجل
                </p>
                <p className="text-[11px] text-emerald-700 font-mono" dir="ltr">
                  https://luacar.sa/fleet/{editing?.vehicle.slug || "new-car"}
                </p>
                <p className="text-base font-bold text-[#1a0dab]">
                  {seoTitleAr ||
                    `${name || "اسم السيارة"} | لوا لتأجير السيارات`}
                </p>
                <p className="text-xs text-[#4d5156]">
                  {seoDescAr ||
                    `${tagline || "استأجر هذه السيارة الفاخرة من لوا"} — ابتداءً من ${pricePerDay} ر.س يوميًا.`}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    عنوان الظهور في جوجل (عربي — اختياري)
                  </label>
                  <input
                    type="text"
                    value={seoTitleAr}
                    onChange={(e) => setSeoTitleAr(e.target.value)}
                    placeholder={`اتركه فارغًا للتوليد التلقائي من ${name || "اسم السيارة"}`}
                    className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    Meta Title (EN — Optional)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={seoTitleEn}
                    onChange={(e) => setSeoTitleEn(e.target.value)}
                    className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    وصف الظهور في جوجل (عربي)
                  </label>
                  <textarea
                    rows={3}
                    value={seoDescAr}
                    onChange={(e) => setSeoDescAr(e.target.value)}
                    className="w-full rounded-xl border border-[#321537]/15 p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    Meta Description (EN)
                  </label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={seoDescEn}
                    onChange={(e) => setSeoDescEn(e.target.value)}
                    className="w-full rounded-xl border border-[#321537]/15 p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321537] mb-1">
                    الكلمات المفتاحية (Keywords)
                  </label>
                  <input
                    type="text"
                    value={seoKeywords}
                    onChange={(e) => setSeoKeywords(e.target.value)}
                    placeholder="ايجار مرسيدس الرياض, سيارة فاخرة مع سائق"
                    className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-xs"
                  />
                </div>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#faf8fc] border border-[#321537]/10 cursor-pointer self-end">
                  <input
                    type="checkbox"
                    checked={seoNoIndex}
                    onChange={(e) => setSeoNoIndex(e.target.checked)}
                    className="w-4 h-4 accent-[#823690]"
                  />
                  <span className="text-xs font-bold text-[#321537]">
                    إخفاء السيارة من نتائج جوجل
                  </span>
                </label>
              </div>

              <ImageUploadField
                label="صورة المشاركة المخصصة لهذه السيارة (OG Image)"
                value={seoOgImage}
                onChange={setSeoOgImage}
                folder="cars"
                compact
              />
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-[#321537]/10 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#6c5c71]">
              تأكد من إضافة الصورة الرئيسية واختيار طريقة العرض (مجسم 3D أو فيديو) قبل الحفظ.
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-[#321537]/15 text-sm font-semibold text-[#321537] hover:bg-[#f6f3f7] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-sm font-bold hover:bg-[#491e52] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {saving
                  ? "جاري الحفظ..."
                  : editing
                  ? "حفظ التعديلات"
                  : "إضافة السيارة للأسطول"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
