import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareContent } from "@/components/sections/CompareContent";

export const metadata: Metadata = {
  title: "مقارنة السيارات",
  description:
    "قارن بين سيارات أسطول لوا لتأجير السيارات من حيث الأسعار، المواصفات، السعة، والتقييمات لاختيار السيارة الأنسب لرحلتك.",
};

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="lua-container py-24 text-center text-[#6c5c71]">
          جاري تحميل أداة المقارنة...
        </div>
      }
    >
      <CompareContent />
    </Suspense>
  );
}
