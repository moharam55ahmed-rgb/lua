"use client";

import { useState } from "react";
import { CheckCircle2, Plus, Star, Trash2, X } from "lucide-react";
import { adminApi } from "@/lib/api";
import type { AdminReviewRecord, AdminVehicleRecord } from "@/types";

interface ReviewsPanelProps {
  reviews: AdminReviewRecord[];
  vehicles: AdminVehicleRecord[];
  onCreated: (rev: AdminReviewRecord) => void;
  onUpdated: (rev: AdminReviewRecord) => void;
  onDeleted: (id: number) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function ReviewsPanel({
  reviews,
  vehicles,
  onCreated,
  onUpdated,
  onDeleted,
  onNotify,
}: ReviewsPanelProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [vehicleId, setVehicleId] = useState<number>(
    vehicles[0]?.id ?? 0
  );
  const [author, setAuthor] = useState("");
  const [city, setCity] = useState("الرياض");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const handleToggle = async (
    rev: AdminReviewRecord,
    field: "is_approved" | "verified"
  ) => {
    const value = field === "is_approved" ? !rev.isApproved : !rev.verified;
    try {
      const updated = await adminApi.updateReview(rev.id, { [field]: value });
      onUpdated(updated);
      onNotify("تم تحديث حالة التقييم.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر تحديث التقييم.",
        true
      );
    }
  };

  const handleDelete = async (rev: AdminReviewRecord) => {
    if (!window.confirm(`حذف تقييم "${rev.author}"؟`)) return;
    try {
      await adminApi.deleteReview(rev.id);
      onDeleted(rev.id);
      onNotify("تم حذف التقييم.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حذف التقييم.",
        true
      );
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = vehicleId || vehicles[0]?.id;
    if (!targetId) return;
    setSaving(true);
    try {
      const created = await adminApi.createReview({
        vehicle_id: targetId,
        author: author.trim(),
        city: city.trim() || "الرياض",
        rating,
        comment: comment.trim(),
        verified: true,
        is_approved: true,
      });
      onCreated(created);
      setAuthor("");
      setComment("");
      setShowAdd(false);
      onNotify("تم إضافة التقييم بنجاح.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر إضافة التقييم.",
        true
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-[#321537]/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#321537] text-sm">
            تقييمات العملاء ({reviews.length})
          </h3>
          <p className="text-xs text-[#6c5c71]">
            يمكنك تفعيل أو إخفاء أي تقييم أو تمييزه بشارة مستأجر موثّق.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setVehicleId(vehicles[0]?.id ?? 0);
            setShowAdd(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة تقييم جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reviews.map((rev) => (
          <article
            key={rev.id}
            className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-3 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold text-[#321537] text-sm">{rev.author}</p>
                <p className="text-xs text-[#6c5c71]">
                  {rev.city} •{" "}
                  <span className="font-semibold text-[#823690]">
                    {rev.vehicleName}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-0.5 text-[#f9cc10]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < rev.rating
                        ? "fill-[#f9cc10] text-[#f9cc10]"
                        : "text-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="text-sm text-[#231327] leading-relaxed bg-[#faf8fc] p-3 rounded-xl">
              {rev.comment}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#321537]/8">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleToggle(rev, "is_approved")}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    rev.isApproved
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {rev.isApproved ? "منشور بالموقع" : "مخفي"}
                </button>
                <button
                  type="button"
                  onClick={() => void handleToggle(rev, "verified")}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    rev.verified
                      ? "bg-[#321537] text-[#f9cc10]"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{rev.verified ? "مستأجر موثّق" : "عادي"}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => void handleDelete(rev)}
                className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-[300] bg-[#140818]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#321537]">
                إضافة تقييم عميل
              </h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="w-9 h-9 rounded-full bg-[#f6f3f7] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#321537] mb-1">
                السيارة
              </label>
              <select
                value={vehicleId || vehicles[0]?.id}
                onChange={(e) => setVehicleId(Number(e.target.value))}
                className="w-full rounded-xl border border-[#321537]/15 px-3 py-2.5 text-sm bg-white"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.vehicle.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  اسم العميل *
                </label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  المدينة
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#321537] mb-1">
                التقييم (من 5)
              </label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm bg-white"
              >
                <option value={5}>5 نجوم</option>
                <option value={4}>4 نجوم</option>
                <option value={3}>3 نجوم</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#321537] mb-1">
                نص التقييم *
              </label>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full rounded-xl border border-[#321537]/15 p-3 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-xl border border-[#321537]/15 text-xs font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
              >
                {saving ? "جاري الحفظ..." : "نشر التقييم"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
