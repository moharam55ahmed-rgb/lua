"use client";

import { useState } from "react";
import {
  Award,
  Edit3,
  HelpCircle,
  Languages,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type { AdminFaqGroupRecord, Brand, CityItem } from "@/types";

interface CatalogCmsPanelProps {
  cities: CityItem[];
  brands: Brand[];
  faqs: AdminFaqGroupRecord[];
  onCitiesChange: (next: CityItem[]) => void;
  onBrandsChange: (next: Brand[]) => void;
  onFaqsChange: (next: AdminFaqGroupRecord[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

type CatalogTab = "cities" | "brands" | "faqs";

export function CatalogCmsPanel({
  cities,
  brands,
  faqs,
  onCitiesChange,
  onBrandsChange,
  onFaqsChange,
  onNotify,
}: CatalogCmsPanelProps) {
  const [subTab, setSubTab] = useState<CatalogTab>("cities");

  // City Modal
  const [cityModal, setCityModal] = useState(false);
  const [editCity, setEditCity] = useState<CityItem | null>(null);
  const [cName, setCName] = useState("");
  const [cNameEn, setCNameEn] = useState("");
  const [cRegion, setCRegion] = useState("");
  const [cRegionEn, setCRegionEn] = useState("");
  const [cLocs, setCLocs] = useState("");
  const [cLocsEn, setCLocsEn] = useState("");

  // Brand Modal
  const [brandModal, setBrandModal] = useState(false);
  const [editBrand, setEditBrand] = useState<Brand | null>(null);
  const [bName, setBName] = useState("");
  const [bLogo, setBLogo] = useState("");
  const [bHeight, setBHeight] = useState(28);

  // FAQ Modal
  const [faqModal, setFaqModal] = useState(false);
  const [editFaq, setEditFaq] = useState<AdminFaqGroupRecord | null>(null);
  const [fTitle, setFTitle] = useState("");
  const [fTitleEn, setFTitleEn] = useState("");
  const [fItems, setFItems] = useState<
    Array<{ q: string; qEn: string; a: string; aEn: string }>
  >([]);

  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);

  // --- Cities ---
  const openCityModal = (c: CityItem | null) => {
    setEditCity(c);
    if (c) {
      setCName(c.name);
      setCNameEn(c.nameEn);
      setCRegion(c.region);
      setCRegionEn(c.regionEn);
      setCLocs(c.locations.join("\n"));
      setCLocsEn(c.locationsEn.join("\n"));
    } else {
      setCName("");
      setCNameEn("");
      setCRegion("");
      setCRegionEn("");
      setCLocs("");
      setCLocsEn("");
    }
    setCityModal(true);
  };

  const translateCity = async () => {
    setTranslating(true);
    try {
      const locs = cLocs
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const tr = await adminApi.translateTexts(
        [cName, cRegion, ...locs],
        "ar",
        "en"
      );
      setCNameEn(tr[0] || cNameEn);
      setCRegionEn(tr[1] || cRegionEn);
      setCLocsEn(locs.map((_, i) => tr[i + 2] || "").join("\n"));
      onNotify("تمت ترجمة بيانات المدينة للإنجليزية.");
    } catch {
      onNotify("تعذر إتمام الترجمة التلقائية.", true);
    } finally {
      setTranslating(false);
    }
  };

  const saveCity = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const locations = cLocs
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    let locationsEn = cLocsEn
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    let enCity = cNameEn.trim();
    let enRegion = cRegionEn.trim();

    if (!enCity || !enRegion || locationsEn.length === 0) {
      try {
        const tr = await adminApi.translateTexts(
          [cName, cRegion, ...locations],
          "ar",
          "en"
        );
        if (!enCity) enCity = tr[0] || cName;
        if (!enRegion) enRegion = tr[1] || cRegion;
        if (locationsEn.length === 0) {
          locationsEn = locations.map((loc, i) => tr[i + 2] || loc);
        }
      } catch {
        // fallback gracefully
      }
    }

    try {
      const payload = {
        name: cName.trim(),
        name_en: enCity || cName.trim(),
        region: cRegion.trim(),
        region_en: enRegion || cRegion.trim(),
        locations,
        locations_en: locationsEn.length ? locationsEn : locations,
        is_active: true,
      };
      if (editCity?.dbId) {
        const updated = await adminApi.updateCity(editCity.dbId, payload);
        onCitiesChange(
          cities.map((c) => (c.dbId === updated.dbId ? updated : c))
        );
        onNotify("تم تحديث بيانات المدينة.");
      } else {
        const created = await adminApi.createCity(payload);
        onCitiesChange([...cities, created]);
        onNotify("تمت إضافة المدينة بنجاح.");
      }
      setCityModal(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر حفظ المدينة.", true);
    } finally {
      setSaving(false);
    }
  };

  const deleteCity = async (c: CityItem) => {
    if (!c.dbId) return;
    try {
      await adminApi.deleteCity(c.dbId);
      onCitiesChange(cities.filter((item) => item.dbId !== c.dbId));
      setConfirmKey(null);
      onNotify("تم حذف المدينة.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر الحذف.", true);
    }
  };

  // --- Brands ---
  const openBrandModal = (b: Brand | null) => {
    setEditBrand(b);
    if (b) {
      setBName(b.name);
      setBLogo(b.logo);
      setBHeight(b.height);
    } else {
      setBName("");
      setBLogo("");
      setBHeight(30);
    }
    setBrandModal(true);
  };

  const saveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bName.trim() || !bLogo.trim()) {
      onNotify("يرجى إدخال اسم البراند والشعار.", true);
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: bName.trim(),
        logo: bLogo.trim(),
        height: Number(bHeight),
        width: editBrand?.width ?? 120,
        intrinsic_height: editBrand?.intrinsicHeight ?? 64,
        is_active: true,
      };
      if (editBrand?.id) {
        const updated = await adminApi.updateBrand(editBrand.id, payload);
        onBrandsChange(
          brands.map((b) => (b.id === updated.id ? updated : b))
        );
        onNotify("تم تحديث البراند.");
      } else {
        const created = await adminApi.createBrand(payload);
        onBrandsChange([...brands, created]);
        onNotify("تم إضافة البراند الجديد.");
      }
      setBrandModal(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر حفظ البراند.", true);
    } finally {
      setSaving(false);
    }
  };

  const deleteBrand = async (b: Brand) => {
    if (!b.id) return;
    try {
      await adminApi.deleteBrand(b.id);
      onBrandsChange(brands.filter((item) => item.id !== b.id));
      setConfirmKey(null);
      onNotify("تم حذف البراند.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر الحذف.", true);
    }
  };

  // --- FAQs ---
  const openFaqModal = (fg: AdminFaqGroupRecord | null) => {
    setEditFaq(fg);
    if (fg) {
      setFTitle(fg.ar.title);
      setFTitleEn(fg.en.title);
      setFItems(
        fg.rawItems.map((it) => ({
          q: it.q,
          qEn: it.qEn || "",
          a: it.a,
          aEn: it.aEn || "",
        }))
      );
    } else {
      setFTitle("");
      setFTitleEn("");
      setFItems([{ q: "", qEn: "", a: "", aEn: "" }]);
    }
    setFaqModal(true);
  };

  const translateFaq = async () => {
    setTranslating(true);
    try {
      const inputs = [fTitle, ...fItems.flatMap((it) => [it.q, it.a])];
      const tr = await adminApi.translateTexts(inputs, "ar", "en");
      let i = 0;
      setFTitleEn(tr[i++] || fTitleEn);
      setFItems((prev) =>
        prev.map((it) => ({
          ...it,
          qEn: tr[i++] || it.qEn,
          aEn: tr[i++] || it.aEn,
        }))
      );
      onNotify("تمت ترجمة الأسئلة الشائعة للإنجليزية.");
    } catch {
      onNotify("تعذر إتمام الترجمة التلقائية.", true);
    } finally {
      setTranslating(false);
    }
  };

  const saveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const activeItems = fItems.filter((it) => it.q.trim() && it.a.trim());
    let nextTitleEn = fTitleEn.trim();
    let items = activeItems.map((it) => ({
      q: it.q.trim(),
      qEn: it.qEn.trim(),
      a: it.a.trim(),
      aEn: it.aEn.trim(),
    }));

    if (!nextTitleEn || items.some((it) => !it.qEn || !it.aEn)) {
      try {
        const tr = await adminApi.translateTexts(
          [fTitle, ...activeItems.flatMap((it) => [it.q, it.a])],
          "ar",
          "en"
        );
        if (!nextTitleEn) nextTitleEn = tr[0] || fTitle;
        items = items.map((it, idx) => ({
          ...it,
          qEn: it.qEn || tr[1 + idx * 2] || it.q,
          aEn: it.aEn || tr[2 + idx * 2] || it.a,
        }));
      } catch {
        // fallback gracefully
      }
    }

    try {
      const payload = {
        title: fTitle.trim(),
        title_en: nextTitleEn || fTitle.trim(),
        items: items.map((it) => ({
          q: it.q,
          qEn: it.qEn || it.q,
          a: it.a,
          aEn: it.aEn || it.a,
        })),
        is_active: true,
      };
      if (editFaq?.ar.dbId) {
        const updated = await adminApi.updateFaq(editFaq.ar.dbId, payload);
        onFaqsChange(
          faqs.map((g) => (g.ar.dbId === updated.ar.dbId ? updated : g))
        );
        onNotify("تم تحديث مجموعة الأسئلة.");
      } else {
        const created = await adminApi.createFaq(payload);
        onFaqsChange([...faqs, created]);
        onNotify("تمت إضافة مجموعة الأسئلة.");
      }
      setFaqModal(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر حفظ الأسئلة.", true);
    } finally {
      setSaving(false);
    }
  };

  const deleteFaq = async (fg: AdminFaqGroupRecord) => {
    if (!fg.ar.dbId) return;
    try {
      await adminApi.deleteFaq(fg.ar.dbId);
      onFaqsChange(faqs.filter((g) => g.ar.dbId !== fg.ar.dbId));
      setConfirmKey(null);
      onNotify("تم حذف المجموعة.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "تعذر الحذف.", true);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-Tabs */}
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-3 flex flex-wrap gap-2">
        {[
          { id: "cities", label: `المدن والفروع (${cities.length})`, icon: MapPin },
          { id: "brands", label: `شعارات البراندات (${brands.length})`, icon: Award },
          { id: "faqs", label: `الأسئلة الشائعة (${faqs.length})`, icon: HelpCircle },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as CatalogTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                subTab === t.id
                  ? "bg-[#321537] text-[#f9cc10]"
                  : "bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* CITIES TAB */}
      {subTab === "cities" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => openCityModal(null)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة مدينة جديدة</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cities.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-[#321537] text-base">
                      {c.name}
                    </h3>
                    <p className="text-xs text-[#6c5c71]">
                      {c.region} • {c.nameEn}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openCityModal(c)}
                      className="p-2 rounded-lg bg-[#f6f3f7] text-[#321537] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {confirmKey === `city-${c.id}` ? (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => void deleteCity(c)}
                          className="px-2 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          تأكيد
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmKey(null)}
                          className="px-2 py-1 rounded-lg bg-slate-100 text-[11px] cursor-pointer"
                        >
                          إلغاء
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmKey(`city-${c.id}`)}
                        className="p-2 rounded-lg bg-red-50 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <ul className="text-xs text-[#6c5c71] space-y-1">
                  {c.locations.map((loc) => (
                    <li key={loc}>• {loc}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BRANDS TAB */}
      {subTab === "brands" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => openBrandModal(null)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة علامة تجارية</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {brands.map((b) => (
              <div
                key={b.id ?? b.name}
                className="rounded-2xl bg-white border border-[#321537]/10 p-4 flex flex-col justify-between gap-3"
              >
                <div className="h-20 rounded-xl bg-[#faf8fc] grid place-items-center p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.logo}
                    alt={b.name}
                    style={{ height: `${b.height}px` }}
                    className="max-w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#321537]">
                    {b.name}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openBrandModal(b)}
                      className="p-1.5 rounded-lg bg-[#f6f3f7] text-[#321537] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {confirmKey === `brand-${b.id ?? b.name}` ? (
                      <button
                        type="button"
                        onClick={() => void deleteBrand(b)}
                        className="px-2 py-1 rounded-lg bg-red-600 text-white text-[10px] font-bold cursor-pointer"
                      >
                        تأكيد
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmKey(`brand-${b.id ?? b.name}`)}
                        className="p-1.5 rounded-lg bg-red-50 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQS TAB */}
      {subTab === "faqs" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => openFaqModal(null)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة قسم أسئلة</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {faqs.map((fg) => (
              <div
                key={fg.ar.id}
                className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-[#321537] text-base">
                      {fg.ar.title}
                    </h3>
                    <p className="text-xs text-[#6c5c71]">
                      {fg.rawItems.length} أسئلة • {fg.en.title}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openFaqModal(fg)}
                      className="p-2 rounded-lg bg-[#f6f3f7] text-[#321537] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {confirmKey === `faq-${fg.ar.id}` ? (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => void deleteFaq(fg)}
                          className="px-2 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          تأكيد
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmKey(null)}
                          className="px-2 py-1 rounded-lg bg-slate-100 text-[11px] cursor-pointer"
                        >
                          إلغاء
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmKey(`faq-${fg.ar.id}`)}
                        className="p-2 rounded-lg bg-red-50 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <ul className="text-xs text-[#6c5c71] space-y-1">
                  {fg.ar.items.slice(0, 3).map((q, i) => (
                    <li key={i} className="truncate">
                      • {q.q}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CITY MODAL */}
      {cityModal && (
        <div className="fixed inset-0 z-[300] bg-[#140818]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={saveCity}
            className="w-full max-w-xl rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-[#321537]">
                {editCity ? `تعديل مدينة ${editCity.name}` : "إضافة مدينة جديدة"}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={translating}
                  onClick={() => void translateCity()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#823690] text-white text-xs font-bold cursor-pointer"
                >
                  {translating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Languages className="w-3.5 h-3.5 text-[#f9cc10]" />
                  )}
                  <span>ترجمة تلقائية</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCityModal(false)}
                  className="w-9 h-9 rounded-full bg-[#f6f3f7] grid place-items-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="اسم المدينة (عربي)"
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="City Name (EN)"
                value={cNameEn}
                onChange={(e) => setCNameEn(e.target.value)}
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="المنطقة (عربي)"
                value={cRegion}
                onChange={(e) => setCRegion(e.target.value)}
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Region (EN)"
                value={cRegionEn}
                onChange={(e) => setCRegionEn(e.target.value)}
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <textarea
                rows={4}
                placeholder="نقاط الاستلام (عربي - سطر لكل نقطة)"
                value={cLocs}
                onChange={(e) => setCLocs(e.target.value)}
                className="rounded-xl border border-[#321537]/15 p-3 text-xs"
              />
              <textarea
                rows={4}
                dir="ltr"
                placeholder="Pickup locations (EN - one per line)"
                value={cLocsEn}
                onChange={(e) => setCLocsEn(e.target.value)}
                className="rounded-xl border border-[#321537]/15 p-3 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCityModal(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
              >
                {saving ? "جاري الحفظ..." : "حفظ المدينة"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* BRAND MODAL */}
      {brandModal && (
        <div className="fixed inset-0 z-[300] bg-[#140818]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={saveBrand}
            className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#321537]">
                {editBrand ? `تعديل ${editBrand.name}` : "إضافة علامة تجارية"}
              </h3>
              <button
                type="button"
                onClick={() => setBrandModal(false)}
                className="w-9 h-9 rounded-full bg-[#f6f3f7] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#321537] mb-1">
                اسم الشركة المصنعة *
              </label>
              <input
                type="text"
                dir="ltr"
                required
                value={bName}
                onChange={(e) => setBName(e.target.value)}
                className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
            </div>
            <ImageUploadField
              label="شعار الشركة (PNG / WebP / SVG)"
              value={bLogo}
              onChange={setBLogo}
              folder="brands"
            />
            <div>
              <label className="block text-xs font-bold text-[#321537] mb-1">
                ارتفاع العرض بالبكسل ({bHeight}px)
              </label>
              <input
                type="range"
                min={18}
                max={60}
                value={bHeight}
                onChange={(e) => setBHeight(Number(e.target.value))}
                className="w-full accent-[#823690]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBrandModal(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
              >
                {saving ? "جاري الحفظ..." : "حفظ البراند"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FAQ MODAL */}
      {faqModal && (
        <div className="fixed inset-0 z-[300] bg-[#140818]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={saveFaq}
            className="w-full max-w-3xl rounded-3xl bg-white p-6 space-y-4 shadow-2xl max-h-[calc(100dvh-28px)] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#321537]/10 pb-3">
              <h3 className="text-lg font-bold text-[#321537]">
                {editFaq ? `تعديل: ${editFaq.ar.title}` : "إضافة قسم أسئلة شائعة"}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={translating}
                  onClick={() => void translateFaq()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#823690] text-white text-xs font-bold cursor-pointer"
                >
                  {translating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Languages className="w-3.5 h-3.5 text-[#f9cc10]" />
                  )}
                  <span>ترجمة تلقائية</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFaqModal(false)}
                  className="w-9 h-9 rounded-full bg-[#f6f3f7] grid place-items-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="عنوان القسم (عربي)"
                value={fTitle}
                onChange={(e) => setFTitle(e.target.value)}
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Group Title (EN)"
                value={fTitleEn}
                onChange={(e) => setFTitleEn(e.target.value)}
                className="rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#321537]">
                  الأسئلة والأجوبة ({fItems.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFItems((p) => [...p, { q: "", qEn: "", a: "", aEn: "" }])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة سؤال</span>
                </button>
              </div>

              {fItems.map((it, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-[#faf8fc] border border-[#321537]/10 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#823690]">
                      سؤال {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFItems((p) => p.filter((_, i) => i !== idx))
                      }
                      className="text-xs text-red-600 font-semibold cursor-pointer"
                    >
                      حذف
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="السؤال (عربي)"
                      value={it.q}
                      onChange={(e) =>
                        setFItems((p) =>
                          p.map((row, i) =>
                            i === idx ? { ...row, q: e.target.value } : row
                          )
                        )
                      }
                      className="rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="Question (EN)"
                      value={it.qEn}
                      onChange={(e) =>
                        setFItems((p) =>
                          p.map((row, i) =>
                            i === idx ? { ...row, qEn: e.target.value } : row
                          )
                        )
                      }
                      className="rounded-lg border border-[#321537]/15 bg-white px-3 py-2 text-xs"
                    />
                    <textarea
                      rows={2}
                      placeholder="الإجابة (عربي)"
                      value={it.a}
                      onChange={(e) =>
                        setFItems((p) =>
                          p.map((row, i) =>
                            i === idx ? { ...row, a: e.target.value } : row
                          )
                        )
                      }
                      className="rounded-lg border border-[#321537]/15 bg-white p-2.5 text-xs"
                    />
                    <textarea
                      rows={2}
                      dir="ltr"
                      placeholder="Answer (EN)"
                      value={it.aEn}
                      onChange={(e) =>
                        setFItems((p) =>
                          p.map((row, i) =>
                            i === idx ? { ...row, aEn: e.target.value } : row
                          )
                        )
                      }
                      className="rounded-lg border border-[#321537]/15 bg-white p-2.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#321537]/10">
              <button
                type="button"
                onClick={() => setFaqModal(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
              >
                {saving ? "جاري الحفظ..." : "حفظ الأسئلة"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
