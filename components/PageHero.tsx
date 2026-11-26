import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
}: PageHeroProps) {
  return (
    <section className="lua-page-hero">
      <div className="lua-container relative z-10">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="مسار الصفحة" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/65">
              <li>
                <Link href="/" className="hover:text-[#f9cc10] transition-colors">
                  الرئيسية
                </Link>
              </li>
              {breadcrumbs.map((item, idx) => (
                <li key={idx} className="inline-flex items-center gap-1.5">
                  <ChevronLeft className="w-4 h-4 opacity-50" aria-hidden="true" />
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="hover:text-[#f9cc10] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-white/95 font-medium">{item.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <p className="lua-eyebrow lua-eyebrow--light">{eyebrow}</p>
        <h1 className="font-bold text-white text-[clamp(30px,3.8vw,48px)] leading-[1.25] max-w-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 text-white/80 text-[16.5px] leading-[1.8] max-w-2xl">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
