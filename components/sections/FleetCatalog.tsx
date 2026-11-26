"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { VEHICLES } from "@/data/vehicles";
import { BRANDS, FLEET_CATEGORIES } from "@/data/site";
import type { Availability, FleetCategoryId } from "@/types";
import { VehicleCard } from "@/components/VehicleCard";

type SortKey = "default" | "price-asc" | "price-desc" | "seats-desc";

export function FleetCatalog() {
  const [category, setCategory] = useState<FleetCategoryId | "all">("all");
  const [make, setMake] = useState<string>("all");
  const [availability, setAvailability] = useState<Availability | "all">("all");
  const [sortBy, setSortBy] = useState<SortKey>("default");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = VEHICLES.filter((v) => {
      if (category !== "all" && v.category !== category) return false;
      if (make !== "all" && v.make !== make) return false;
      if (availability !== "all" && v.availability !== availability) return false;
      if (q) {
        const hay = `${v.name} ${v.make} ${v.model} ${v.body} ${v.tagline}`.toLowerCase();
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
  }, [category, make, availability, sortBy, query]);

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
        {/* Category Tabs */}
        <div className="lua-tabs mb-6" role="tablist" aria-label="تصفية حسب الفئة">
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
                <span className="relative z-10">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Filter & Sort Bar */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-3.5 p-4 mb-8 rounded-[14px] bg-[#f6f3f7] border border-[rgba(50,21,55,0.08)]">
          <div className="relative">
            <label htmlFor="fleet-search" className="sr-only">
              ابحث عن سيارة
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
              placeholder="ابحث بالاسم أو الشركة أو نوع الهيكل..."
              className="lua-input-field ps-10"
            />
          </div>

          <div className="relative">
            <label htmlFor="fleet-make" className="sr-only">
              الشركة المصنعة
            </label>
            <select
              id="fleet-make"
              value={make}
              onChange={(e) => setMake(e.target.value)}
              className="lua-input-field pe-10 appearance-none cursor-pointer"
            >
              <option value="all">جميع العلامات التجارية</option>
              {BRANDS.map((b) => (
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
              حالة التوفر
            </label>
            <select
              id="fleet-avail"
              value={availability}
              onChange={(e) =>
                setAvailability(e.target.value as Availability | "all")
              }
              className="lua-input-field pe-10 appearance-none cursor-pointer"
            >
              <option value="all">جميع حالات التوفر</option>
              <option value="available">متاحة الآن</option>
              <option value="limited">توفر محدود</option>
              <option value="on-request">حسب الطلب</option>
            </select>
            <ChevronDown
              className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          <div className="relative">
            <label htmlFor="fleet-sort" className="sr-only">
              ترتيب النتائج
            </label>
            <select
              id="fleet-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="lua-input-field pe-10 appearance-none cursor-pointer"
            >
              <option value="default">الترتيب: الأبرز</option>
              <option value="price-asc">السعر: من الأقل إلى الأعلى</option>
              <option value="price-desc">السعر: من الأعلى إلى الأقل</option>
              <option value="seats-desc">السعة: الأكثر مقاعد</option>
            </select>
            <ChevronDown
              className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Results Meta */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 text-sm text-[#6c5c71]">
          <p className="inline-flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#823690]" aria-hidden="true" />
            <span>
              عرض <strong className="text-[#321537]">{filtered.length}</strong> من
              أصل <strong className="text-[#321537]">{VEHICLES.length}</strong>{" "}
              سيارة
            </span>
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 font-semibold text-[#823690] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>إعادة تعيين الفلاتر</span>
            </button>
          )}
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="lua-fleet__grid">
            {filtered.map((vehicle) => (
              <VehicleCard key={vehicle.slug} vehicle={vehicle} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-6 rounded-[14px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.08)]">
            <p className="text-lg font-bold text-[#321537] mb-2">
              لا توجد سيارات مطابقة لخيارات البحث الحالية
            </p>
            <p className="text-sm text-[#6c5c71] mb-6">
              جرّب تغيير الفئة أو العلامة التجارية أو إعادة تعيين الفلاتر لعرض
              كامل الأسطول.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="lua-btn lua-btn--primary"
            >
              عرض جميع السيارات
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
