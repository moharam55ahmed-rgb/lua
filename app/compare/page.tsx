import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareContent } from "@/components/sections/CompareContent";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("compare", "/compare");
}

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
