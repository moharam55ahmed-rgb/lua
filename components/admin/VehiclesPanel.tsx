"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Box,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Search,
  Trash2,
  Video,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { AVAILABILITY_META, CATEGORY_LABELS, formatCurrency } from "@/lib/utils";
import type { AdminVehicleRecord, Availability, FleetCategoryId } from "@/types";

interface VehiclesPanelProps {
  vehicles: AdminVehicleRecord[];
  onAdd: () => void;
  onEdit: (record: AdminVehicleRecord) => void;
  onUpdated: (record: AdminVehicleRecord) => void;
  onDeleted: (id: number) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function VehiclesPanel({
  vehicles,
  onAdd,
  onEdit,
  onUpdated,
  onDeleted,
  onNotify,
}: VehiclesPanelProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FleetCategoryId | "all">("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((item) => {
      const v = item.vehicle;
      if (category !== "all" && v.category !== category) return false;
      if (q) {
        const hay = `${v.name} ${v.make} ${v.model} ${v.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vehicles, query, category]);

  const handleAvailabilityChange = async (
    record: AdminVehicleRecord,
    nextAvail: Availability
  ) => {
    setBusyId(record.id);
    const v = record.vehicle;
    const raw = record.rawSpecs as Record<string, string | number | undefined>;
    try {
      const updated = await adminApi.updateVehicle(record.id, {
        name: v.name,
        make: v.make,
        model: v.model,
        category: v.category,
        body: v.body,
        body_en: record.en.body,
        image: v.image,
        alt: v.alt,
        tagline: v.tagline,
        tagline_en: record.en.tagline,
        description: v.description,
        description_en: record.en.description,
        price_per_day: v.pricePerDay,
        price_per_week: v.pricePerWeek,
        price_per_month: v.pricePerMonth,
        deposit: v.deposit,
        daily_km: v.dailyKm,
        min_age: v.minAge,
        availability: nextAvail,
        chauffeur_available: v.chauffeurAvailable,
        is_active: v.isActive ?? true,
        specs: { ...v.specs, ...raw },
        features: v.features,
        features_en: record.en.features,
        gallery: record.rawGallery,
        colors: v.colors ?? [],
        showcase360: v.showcase360,
        seo: v.seo ?? null,
      });
      onUpdated(updated);
      onNotify(`تم تحديث حالة توفر ${v.name}.`);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر تحديث التوفر.",
        true
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (record: AdminVehicleRecord) => {
    setBusyId(record.id);
    try {
      await adminApi.deleteVehicle(record.id);
      onDeleted(record.id);
      setConfirmDeleteId(null);
      onNotify("تم حذف السيارة من الأسطول.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حذف السيارة.",
        true
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search
              className="w-4 h-4 text-[#6c5c71] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث باسم السيارة أو الماركة..."
              className="w-full rounded-xl border border-[#321537]/15 bg-[#faf8fc] ps-10 pe-3.5 py-2.5 text-sm"
            />
          </div>

          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as FleetCategoryId | "all")
            }
            className="rounded-xl border border-[#321537]/15 bg-[#faf8fc] px-3.5 py-2.5 text-sm font-semibold text-[#321537]"
          >
            {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-sm font-bold hover:bg-[#491e52] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة سيارة جديدة</span>
        </button>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((record) => {
          const v = record.vehicle;
          const avail = AVAILABILITY_META[v.availability];
          const has3d = Boolean(v.showcase360?.sketchfabUid);
          const hasVideo = Boolean(v.showcase360?.videoUrl);
          const activeMode = v.showcase360?.displayMode ?? "photos";
          const isActive3d = activeMode === "3d" && has3d;
          const isActiveVideo = activeMode === "video" && hasVideo;

          return (
            <article
              key={record.id}
              className="rounded-2xl bg-white border border-[#321537]/10 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="relative h-48 bg-gradient-to-b from-[#faf8fc] to-[#efe9f4] flex items-center justify-center p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={v.image}
                  alt={v.alt}
                  className="max-h-full max-w-full object-contain drop-shadow-md"
                />

                <div className="absolute top-3 start-3 flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${avail.badgeClass}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${avail.dotClass}`} />
                    {avail.label}
                  </span>
                </div>

                <div className="absolute top-3 end-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      isActive3d || isActiveVideo
                        ? "bg-[#321537] text-[#f9cc10]"
                        : "bg-white/90 text-[#321537] border border-[#321537]/15"
                    }`}
                  >
                    {isActiveVideo ? (
                      <Video className="w-3 h-3" />
                    ) : isActive3d ? (
                      <Box className="w-3 h-3" />
                    ) : (
                      <ImageIcon className="w-3 h-3" />
                    )}
                    <span>
                      {isActiveVideo
                        ? "فيديو"
                        : isActive3d
                        ? "3D مفعّل"
                        : has3d
                        ? "صور (3D محفوظ)"
                        : "صور"}
                    </span>
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[#321537]">
                        <bdi dir="ltr">{v.name}</bdi>
                      </h3>
                      <p className="text-xs text-[#6c5c71] mt-0.5">
                        {CATEGORY_LABELS[v.category]} • {v.specs.year} •{" "}
                        {record.reviewsCount} تقييم
                      </p>
                    </div>
                    <p className="text-base font-extrabold text-[#823690]">
                      {formatCurrency(v.pricePerDay, "ar")}
                      <span className="text-[11px] font-normal text-[#6c5c71]">
                        /يوم
                      </span>
                    </p>
                  </div>

                  <div className="mt-3">
                    <label className="block text-[11px] font-semibold text-[#6c5c71] mb-1">
                      تحديث سريع للتوفر
                    </label>
                    <select
                      disabled={busyId === record.id}
                      value={v.availability}
                      onChange={(e) =>
                        void handleAvailabilityChange(
                          record,
                          e.target.value as Availability
                        )
                      }
                      className="w-full rounded-lg border border-[#321537]/12 bg-[#faf8fc] px-3 py-1.5 text-xs font-semibold text-[#321537]"
                    >
                      <option value="available">متاحة الآن</option>
                      <option value="limited">توفر محدود</option>
                      <option value="on-request">حسب الطلب</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#321537]/8 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(record)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#321537] text-white text-xs font-bold hover:bg-[#491e52] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#f9cc10]" />
                    <span>تعديل / 3D</span>
                  </button>
                  <Link
                    href={`/fleet/${v.slug}`}
                    target="_blank"
                    title="معاينة صفحة السيارة"
                    className="p-2 rounded-xl bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee]"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                  {confirmDeleteId === record.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={busyId === record.id}
                        onClick={() => void handleDelete(record)}
                        className="px-2.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                      >
                        تأكيد
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === record.id}
                      onClick={() => setConfirmDeleteId(record.id)}
                      title="حذف السيارة"
                      className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
