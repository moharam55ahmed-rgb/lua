"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Languages,
  Loader2,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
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
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminReviewRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [vehicleId, setVehicleId] = useState<number>(vehicles[0]?.id ?? 0);
  const [author, setAuthor] = useState("");
  const [authorEn, setAuthorEn] = useState("");
  const [city, setCity] = useState("الرياض");
  const [cityEn, setCityEn] = useState("Riyadh");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [commentEn, setCommentEn] = useState("");
  const [verified, setVerified] = useState(true);
  const [isApproved, setIsApproved] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);

  const openAdd = () => {
    setEditing(null);
    setVehicleId(vehicles[0]?.id ?? 0);
    setAuthor("");
    setAuthorEn("");
    setCity("الرياض");
    setCityEn("Riyadh");
    setRating(5);
    setComment("");
    setCommentEn("");
    setVerified(true);
    setIsApproved(true);
    setModalOpen(true);
  };

  const openEdit = (rev: AdminReviewRecord) => {
    setEditing(rev);
    setVehicleId(rev.vehicleId);
    setAuthor(rev.author);
    setAuthorEn(rev.authorEn);
    setCity(rev.city);
    setCityEn(rev.cityEn);
    setRating(rev.rating);
    setComment(rev.comment);
    setCommentEn(rev.commentEn);
    setVerified(rev.verified);
    setIsApproved(rev.isApproved);
    setModalOpen(true);
  };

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
    setDeletingId(rev.id);
    try {
      await adminApi.deleteReview(rev.id);
      onDeleted(rev.id);
      setConfirmDeleteId(null);
      onNotify("تم حذف التقييم نهائيًا.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حذف التقييم.",
        true
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleAutoTranslate = async () => {
    setTranslating(true);
    try {
      const tr = await adminApi.translateTexts(
        [author, city, comment],
        "ar",
        "en"
      );
      setAuthorEn(tr[0] || authorEn);
      setCityEn(tr[1] || cityEn);
      setCommentEn(tr[2] || commentEn);
      onNotify("تمت ترجمة التقييم للإنجليزية.");
    } catch {
      onNotify("تعذر إتمام الترجمة التلقائية.", true);
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let enAuthor = authorEn.trim();
      let enCity = cityEn.trim();
      let enComment = commentEn.trim();

      if (!enAuthor || !enCity || !enComment) {
        try {
          const tr = await adminApi.translateTexts(
            [author, city, comment],
            "ar",
            "en"
          );
          if (!enAuthor) enAuthor = tr[0] || author;
          if (!enCity) enCity = tr[1] || city;
          if (!enComment) enComment = tr[2] || comment;
        } catch {
          // keep fallback
        }
      }

      if (editing) {
        const updated = await adminApi.updateReview(editing.id, {
          author: author.trim(),
          author_en: enAuthor || author.trim(),
          city: city.trim() || "الرياض",
          city_en: enCity || city.trim() || "Riyadh",
          rating,
          comment: comment.trim(),
          comment_en: enComment || comment.trim(),
          verified,
          is_approved: isApproved,
        });
        onUpdated(updated);
        onNotify("تم تعديل التقييم بنجاح.");
      } else {
        const targetId = vehicleId || vehicles[0]?.id;
        if (!targetId) return;
        const created = await adminApi.createReview({
          vehicle_id: targetId,
          author: author.trim(),
          author_en: enAuthor || author.trim(),
          city: city.trim() || "الرياض",
          city_en: enCity || city.trim() || "Riyadh",
          rating,
          comment: comment.trim(),
          comment_en: enComment || comment.trim(),
          verified,
          is_approved: isApproved,
        });
        onCreated(created);
        onNotify("تم إضافة التقييم بنجاح.");
      }
      setModalOpen(false);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "تعذر حفظ التقييم.",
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
            يمكنك تعديل أو حذف أي تعليق بسهولة أو التحكم في نشره وتوثيقه.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة تقييم جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reviews.map((rev) => {
          const confirming = confirmDeleteId === rev.id;
          return (
            <article
              key={rev.id}
              className="rounded-2xl bg-white border border-[#321537]/10 p-5 space-y-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-[#321537] text-sm">
                    {rev.author}
                  </p>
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
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleToggle(rev, "is_approved")}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                      rev.isApproved
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {rev.isApproved ? "منشور" : "مخفي"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggle(rev, "verified")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                      rev.verified
                        ? "bg-[#321537] text-[#f9cc10]"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{rev.verified ? "موثّق" : "عادي"}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(rev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] text-xs font-bold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل</span>
                  </button>

                  {confirming ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={deletingId === rev.id}
                        onClick={() => void handleDelete(rev)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        {deletingId === rev.id ? "..." : "تأكيد الحذف"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(rev.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[300] bg-[#140818]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="w-full max-w-xl rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#321537]/10 pb-3">
              <h3 className="text-lg font-bold text-[#321537]">
                {editing ? "تعديل التقييم" : "إضافة تقييم عميل"}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={translating}
                  onClick={() => void handleAutoTranslate()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#823690] text-white text-xs font-bold cursor-pointer"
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
                  onClick={() => setModalOpen(false)}
                  className="w-9 h-9 rounded-full bg-[#f6f3f7] grid place-items-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!editing && (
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
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  اسم العميل (عربي) *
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
                  Author Name (EN)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={authorEn}
                  onChange={(e) => setAuthorEn(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  المدينة (عربي)
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  City (EN)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cityEn}
                  onChange={(e) => setCityEn(e.target.value)}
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
                <option value={2}>نجمتان</option>
                <option value={1}>نجمة واحدة</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  نص التقييم (عربي) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 p-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#321537] mb-1">
                  Comment (EN)
                </label>
                <textarea
                  rows={3}
                  dir="ltr"
                  value={commentEn}
                  onChange={(e) => setCommentEn(e.target.value)}
                  className="w-full rounded-xl border border-[#321537]/15 p-3 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#321537] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isApproved}
                  onChange={(e) => setIsApproved(e.target.checked)}
                  className="w-4 h-4 accent-[#823690]"
                />
                <span>منشور للزوار</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#321537] cursor-pointer">
                <input
                  type="checkbox"
                  checked={verified}
                  onChange={(e) => setVerified(e.target.checked)}
                  className="w-4 h-4 accent-[#823690]"
                />
                <span>شارة مستأجر موثّق</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#321537]/10">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#321537]/15 text-xs font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#321537] text-[#f9cc10] text-xs font-bold cursor-pointer"
              >
                {saving ? "جاري الحفظ..." : editing ? "حفظ التعديلات" : "نشر التقييم"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
