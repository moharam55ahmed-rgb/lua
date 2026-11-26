import Link from "next/link";
import { ArrowLeft, Car, Home } from "lucide-react";

export default function NotFound() {
  return (
    <section className="min-h-[78vh] flex items-center bg-[#321537] text-white pt-[var(--lua-header-h)]">
      <div className="lua-container py-20 text-center">
        <p className="text-7xl sm:text-8xl font-bold text-[#f9cc10] leading-none mb-4">
          404
        </p>
        <h1 className="text-2xl sm:text-4xl font-bold mb-3">
          الصفحة المطلوبة غير موجودة
        </h1>
        <p className="text-white/75 max-w-md mx-auto mb-8 leading-relaxed">
          يبدو أن الرابط الذي حاولت الوصول إليه قد تم نقله أو لم يعد متاحًا.
          يمكنك العودة إلى الرئيسية أو تصفح أسطولنا مباشرة.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="lua-btn lua-btn--primary">
            <Home className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>العودة للرئيسية</span>
          </Link>
          <Link href="/fleet" className="lua-btn lua-btn--ghost-light">
            <Car className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>تصفح الأسطول</span>
          </Link>
          <Link href="/booking" className="lua-btn lua-btn--ghost-light">
            <span>احجز الآن</span>
            <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
