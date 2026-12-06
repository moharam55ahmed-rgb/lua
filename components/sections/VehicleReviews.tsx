"use client";

import { useState } from "react";
import { CheckCircle2, MessageSquarePlus, Star } from "lucide-react";
import type { VehicleReview } from "@/types";
import { submitReview } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";

interface VehicleReviewsProps {
  slug: string;
  vehicleName: string;
}

export function VehicleReviews({ slug, vehicleName }: VehicleReviewsProps) {
  const { isEn } = useLanguage();
  const { getVehicleReviews } = useSiteData();
  const bundle = getVehicleReviews(slug);

  const [userReviews, setUserReviews] = useState<VehicleReview[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [author, setAuthor] = useState("");
  const [city, setCity] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const allReviews = [...userReviews, ...bundle.reviews];
  const totalCount = bundle.count + userReviews.length;

  const avgRating =
    totalCount > 0
      ? (
          (bundle.rating * bundle.count +
            userReviews.reduce((s, r) => s + r.rating, 0)) /
          totalCount
        ).toFixed(1)
      : "4.9";

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (author.trim().length < 2 || comment.trim().length < 6) return;

    const fallbackEntry: VehicleReview = {
      id: `user-${Date.now()}`,
      author: author.trim(),
      authorEn: author.trim(),
      city: city.trim() || "الرياض",
      cityEn: city.trim() || "Riyadh",
      rating,
      date: "الآن",
      dateEn: "Just now",
      comment: comment.trim(),
      commentEn: comment.trim(),
      verified: false,
    };

    setSubmitting(true);
    let savedEntry = fallbackEntry;
    try {
      const res = await submitReview(slug, {
        author: author.trim(),
        city: city.trim() || "الرياض",
        rating,
        comment: comment.trim(),
      });
      if (res?.review) {
        savedEntry = res.review;
      }
    } catch {
      // Keep local optimistic review when API is offline
    } finally {
      setSubmitting(false);
    }

    setUserReviews((prev) => [savedEntry, ...prev]);
    setAuthor("");
    setCity("");
    setRating(5);
    setComment("");
    setShowForm(false);
    setSubmittedNotice(true);
  };

  return (
    <div id="reviews" className="pt-8 border-t border-[rgba(50,21,55,0.1)]">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[#321537]">
            {isEn ? "Customer Reviews" : "تقييمات العملاء"}
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center gap-0.5 text-[#f9cc10]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="w-4 h-4 fill-[#f9cc10] text-[#f9cc10]"
                  aria-hidden="true"
                />
              ))}
            </div>
            <span className="text-sm font-bold text-[#321537]">{avgRating}</span>
            <span className="text-sm text-[#6c5c71]">
              ({totalCount} {isEn ? "verified reviews" : "تقييم موثّق"})
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((s) => !s);
            setSubmittedNotice(false);
          }}
          className="lua-btn lua-btn--ghost lua-btn--sm"
        >
          <MessageSquarePlus className="w-4 h-4 text-[#823690]" aria-hidden="true" />
          <span>{isEn ? "Write a Review" : "أضف تقييمك"}</span>
        </button>
      </div>

      {submittedNotice && (
        <div className="mb-5 p-3.5 rounded-[12px] bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {isEn
              ? `Thank you! Your review for ${vehicleName} has been added.`
              : `شكرًا لك! تم نشر تقييمك لسيارة ${vehicleName} بنجاح.`}
          </span>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleAddReview}
          className="mb-6 p-5 rounded-[14px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.1)] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold text-sm text-[#321537]">
              {isEn ? "Share your experience" : "شاركنا تجربتك مع السيارة"}
            </p>
            <div className="flex items-center gap-1" role="group" aria-label={isEn ? "Rating" : "التقييم"}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} / 5`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={cn(
                      "w-5 h-5 transition-colors",
                      star <= rating
                        ? "fill-[#f9cc10] text-[#f9cc10]"
                        : "text-[#6c5c71]/35"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              minLength={2}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder={isEn ? "Your name *" : "الاسم *"}
              className="lua-input-field"
            />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={isEn ? "City (e.g. Riyadh)" : "المدينة (مثال: الرياض)"}
              className="lua-input-field"
            />
          </div>

          <textarea
            rows={3}
            required
            minLength={6}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              isEn
                ? "Write a brief review of the car and service..."
                : "اكتب رأيك حول نظافة السيارة وتجربة التأجير..."
            }
            className="lua-input-field min-h-[84px] resize-y"
          />

          <div className="flex gap-2.5">
            <button
              type="submit"
              disabled={submitting}
              className="lua-btn lua-btn--primary lua-btn--sm disabled:opacity-60"
            >
              {submitting
                ? isEn
                  ? "Publishing..."
                  : "جاري النشر..."
                : isEn
                ? "Submit Review"
                : "نشر التقييم"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="lua-btn lua-btn--ghost lua-btn--sm"
            >
              {isEn ? "Cancel" : "إلغاء"}
            </button>
          </div>
        </form>
      )}

      {/* Review List */}
      <div className="divide-y divide-[rgba(50,21,55,0.08)]">
        {allReviews.map((rev) => {
          const displayName = isEn ? rev.authorEn : rev.author;
          const displayCity = isEn ? rev.cityEn : rev.city;
          const initials = displayName.slice(0, 1).toUpperCase();

          return (
            <article key={rev.id} className="py-5 first:pt-2 last:pb-0">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#321537] text-[#f9cc10] font-bold text-sm grid place-items-center shrink-0">
                    {initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-sm text-[#231327]">
                        {displayName}
                      </p>
                      {rev.verified && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          {isEn ? "Verified Renter" : "مستأجر موثّق"}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "w-3.5 h-3.5",
                              i < rev.rating
                                ? "fill-[#f9cc10] text-[#f9cc10]"
                                : "text-[#6c5c71]/25"
                            )}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="text-xs text-[#6c5c71]">
                        • {displayCity}
                      </span>
                    </div>
                  </div>
                </div>

                <span className="text-xs text-[#6c5c71] shrink-0">
                  {isEn ? rev.dateEn : rev.date}
                </span>
              </div>

              <p className="text-[14.5px] text-[#6c5c71] leading-[1.8] ps-[52px]">
                {isEn ? rev.commentEn : rev.comment}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
