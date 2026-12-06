"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChevronDown,
  RotateCcw,
  Scale,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { FLEET_CATEGORIES } from "@/data/site";
import type { Availability, FleetCategoryId } from "@/types";
import { VehicleCard } from "@/components/VehicleCard";
import { useLanguage } from "@/components/LanguageProvider";
import { useCompare } from "@/components/CompareProvider";
import { useSiteData } from "@/components/SiteDataProvider";

type SortKey = "default" | "price-asc" | "price-desc" | "seats-desc";

export function FleetCatalog() {
  const { isEn } = useLanguage();
  const { slugs } = useCompare();
  const { vehicles, vehiclesEn, brands } = useSiteData();
  const [category, setCategory] = useState<FleetCategoryId | "all">("all");
  const [make, setMake] = useState<string>("all");
  const [availability, setAvailability] = useState<Availability | "all">("all");
  const [sortBy, setSortBy] = useState<SortKey>("default");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = vehicles.filter((v) => {
      if (category !== "all" && v.category !== category) return false;
      if (make !== "all" && v.make !== make) return false;
      if (availability !== "all" && v.availability !== availability) return false;
      if (q) {
        const en = vehiclesEn[v.slug];
        const hay = `${v.name} ${v.make} ${v.model} ${v.body} ${v.tagline} ${en?.body ?? ""} ${en?.tagline ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.pricePerDay - b.pricePerDay);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.pricePerDay - a.pricePerDay);
    }
    if (sortBy === "seats-desc") {
      return [...list].sort((a, b) => b.specs.seats - a.specs.seats);
    }
    return list;
  }, [vehicles, vehiclesEn, category, make, availability, sortBy, query]);

  const hasFilters =
    category !== "all" ||
    make !== "all" ||
    availability !== "all" ||
    sortBy !== "default" ||
    query.trim() !== "";

  const resetAll = () => {
    setCategory("all");
    setMake("all");
    setAvailability("all");
    setSortBy("default");
    setQuery("");
  };

  return (
    <section className="lua-section">
      <div className="lua-container">
        <div
          className="lua-tabs mb-6"
          role="tablist"
          aria-label={isEn ? "Filter by category" : "تصفية حسب الفئة"}
        >
          {FLEET_CATEGORIES.map((cat) => {
            const selected = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className="lua-tab relative z-0 !bg-transparent"
                onClick={() => setCategory(cat.id)}
              >
                {selected && (
                  <motion.span
                    layoutId="catalog-fleet-tab-pill"
                    className="absolute inset-0 rounded-[9px] bg-[#f9cc10] -z-10"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10">
                  {isEn ? cat.labelEn : cat.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-3.5 p-4 mb-8 rounded-[14px] bg-[#f6f3f7] border border-[rgba(50,21,55,0.08)]">
          <div className="relative">
            <label htmlFor="fleet-search" className="sr-only">
              {isEn ? "Search vehicles" : "ابحث عن سيارة"}
            </label>
            <Search
              className="w-[18px] h-[18px] text-[#6c5c71] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="fleet-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEn
                  ? "Search by name, brand, or body type..."
                  : "ابحث بالاسم أو الشركة أو نوع الهيكل..."
              }
              className="lua-input-field ps-10"
            />
          </div>

          <div className="relative">
            <label htmlFor="fleet-make" className="sr-only">
              {isEn ? "Brand" : "الشركة المصنعة"}
            </label>
            <select
              id="fleet-make"
              value={make}
              onChange={(e) => setMake(e.target.value)}
              className="lua-input-field pe-10 appearance-none cursor-pointer"
            >
              <option value="all">
                {isEn ? "All Brands" : "جميع العلامات التجارية"}
              </option>
              {brands.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          <div className="relative">
            <label htmlFor="fleet-avail" className="sr-only">
              {isEn ? "Availability" : "حالة التوفر"}
            </label>
            <select
              id="fleet-avail"
              value={availability}
              onChange={(e) =>
                setAvailability(e.target.value as Availability | "all")
              }
              className="lua-input-field pe-10 appearance-none cursor-pointer"
            >
              <option value="all">
                {isEn ? "All Availability" : "جميع حالات التوفر"}
              </option>
              <option value="available">
                {isEn ? "Available Now" : "متاحة الآن"}
              </option>
              <option value="limited">
                {isEn ? "Limited" : "توفر محدود"}
              </option>
              <option value="on-request">
                {isEn ? "On Request" : "حسب الطلب"}
              </option>
            </select>
            <ChevronDown
              className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          <div className="relative">
            <label htmlFor="fleet-sort" className="sr-only">
              {isEn ? "Sort results" : "ترتيب النتائج"}
            </label>
            <select
              id="fleet-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="lua-input-field pe-10 appearance-none cursor-pointer"
            >
              <option value="default">
                {isEn ? "Sort: Featured" : "الترتيب: الأبرز"}
              </option>
              <option value="price-asc">
                {isEn ? "Price: Low to High" : "السعر: من الأقل إلى الأعلى"}
              </option>
              <option value="price-desc">
                {isEn ? "Price: High to Low" : "السعر: من الأعلى إلى الأقل"}
              </option>
              <option value="seats-desc">
                {isEn ? "Capacity: Most Seats" : "السعة: الأكثر مقاعد"}
              </option>
            </select>
            <ChevronDown
              className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 text-sm text-[#6c5c71]">
          <p className="inline-flex items-center gap-2">
            <SlidersHorizontal
              className="w-4 h-4 text-[#823690]"
              aria-hidden="true"
            />
            <span>
              {isEn ? (
                <>
                  Showing <strong className="text-[#321537]">{filtered.length}</strong>{" "}
                  of <strong className="text-[#321537]">{vehicles.length}</strong>{" "}
                  vehicles
                </>
              ) : (
                <>
                  عرض <strong className="text-[#321537]">{filtered.length}</strong> من
                  أصل <strong className="text-[#321537]">{vehicles.length}</strong>{" "}
                  سيارة
                </>
              )}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={slugs.length > 0 ? `/compare?cars=${slugs.join(",")}` : "/compare"}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#321537] text-white text-xs font-bold hover:bg-[#823690] transition-colors"
            >
              <Scale className="w-3.5 h-3.5 text-[#f9cc10]" aria-hidden="true" />
              <span>{isEn ? "Compare Vehicles" : "مقارنة السيارات"}</span>
              {slugs.length > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#f9cc10] text-[#321537] text-[10px] font-extrabold">
                  {slugs.length}
                </span>
              )}
            </Link>
            {hasFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 font-semibold text-[#823690] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{isEn ? "Reset Filters" : "إعادة تعيين الفلاتر"}</span>
              </button>
            )}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="lua-fleet__grid">
            {filtered.map((vehicle) => (
              <VehicleCard key={vehicle.slug} vehicle={vehicle} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-6 rounded-[14px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.08)]">
            <p className="text-lg font-bold text-[#321537] mb-2">
              {isEn
                ? "No vehicles match your current filters"
                : "لا توجد سيارات مطابقة لخيارات البحث الحالية"}
            </p>
            <p className="text-sm text-[#6c5c71] mb-6">
              {isEn
                ? "Try adjusting the category, brand, or resetting your filters."
                : "جرّب تغيير الفئة أو العلامة التجارية أو إعادة تعيين الفلاتر لعرض كامل الأسطول."}
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="lua-btn lua-btn--primary"
            >
              {isEn ? "Show All Vehicles" : "عرض جميع السيارات"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
