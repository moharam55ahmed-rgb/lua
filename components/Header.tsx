"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Calendar, Globe, Menu, UserCircle2, X } from "lucide-react";
import { NAV_ITEMS } from "@/data/site";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";
import { useCustomerAuth } from "@/components/CustomerAuthProvider";

export function Header() {
  const pathname = usePathname();
  const { isEn, toggleLocale } = useLanguage();
  const { site } = useSiteData();
  const { customer } = useCustomerAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={cn(
        "lua-header",
        scrolled && "is-scrolled",
        menuOpen && "is-menu-open"
      )}
    >
      <div className="lua-container lua-header__inner">
        <Link
          className="lua-header__logo"
          href="/"
          aria-label={isEn ? `${site.englishName} — Home` : `${site.name} — الرئيسية`}
        >
          <Image
            src={site.assets.logoHorizontal}
            alt={isEn ? `${site.englishName} Logo` : `شعار ${site.name}`}
            width={165}
            height={55}
            priority
            className="h-[46px] max-lg:h-[40px] max-sm:h-[34px] w-auto"
          />
        </Link>

        <nav
          id="lua-nav"
          aria-label={isEn ? "Main Navigation" : "القائمة الرئيسية"}
          className={cn("lua-nav", menuOpen && "is-open")}
        >
          <ul className="lua-nav__list">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn("lua-nav__link", active && "is-active")}
                    aria-current={active ? "page" : undefined}
                  >
                    {isEn ? item.labelEn : item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/account"
            className="lua-btn lua-btn--outline-light lua-nav__mobile-cta"
          >
            <UserCircle2 className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>
              {customer
                ? isEn
                  ? "My Bookings"
                  : "حسابي وطلباتي"
                : isEn
                ? "Sign In / Register"
                : "دخول / حساب جديد"}
            </span>
          </Link>
          <Link
            href="/booking"
            className="lua-btn lua-btn--outline-light lua-nav__mobile-cta"
          >
            <Calendar className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{isEn ? "Book Now" : "احجز الآن"}</span>
          </Link>
        </nav>

        <div className="lua-header__actions">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={isEn ? "Switch to Arabic" : "Switch to English"}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-[10px] border border-white/35 text-sm font-semibold text-white hover:bg-white/15 hover:border-white transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#f9cc10]" aria-hidden="true" />
            <span>{isEn ? "عربي" : "EN"}</span>
          </button>

          <Link
            href="/account"
            className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-[10px] border border-white/35 text-sm font-semibold text-white hover:bg-white/15 hover:border-white transition-colors"
          >
            <UserCircle2 className="w-4 h-4 text-[#f9cc10]" aria-hidden="true" />
            <span>
              {customer
                ? isEn
                  ? customer.name.split(" ")[0]
                  : "حسابي"
                : isEn
                ? "Account"
                : "دخول"}
            </span>
          </Link>

          <Link
            href="/booking"
            className="lua-btn lua-btn--outline-light lua-header__book"
          >
            <Calendar className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{isEn ? "Book Now" : "احجز الآن"}</span>
          </Link>

          <button
            type="button"
            className="lua-header__toggle"
            aria-expanded={menuOpen}
            aria-controls="lua-nav"
            aria-label={
              menuOpen
                ? isEn
                  ? "Close menu"
                  : "إغلاق القائمة"
                : isEn
                ? "Open menu"
                : "فتح القائمة"
            }
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <X className="w-[22px] h-[22px]" aria-hidden="true" />
            ) : (
              <Menu className="w-[22px] h-[22px]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
