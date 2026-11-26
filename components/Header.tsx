"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Calendar, Menu, X } from "lucide-react";
import { NAV_ITEMS, SITE } from "@/data/site";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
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
          aria-label="لوا لتأجير السيارات — الرئيسية"
        >
          <Image
            src={SITE.assets.logoHorizontal}
            alt="شعار لوا لتأجير السيارات"
            width={165}
            height={55}
            priority
            className="h-[46px] max-lg:h-[40px] max-sm:h-[34px] w-auto"
          />
        </Link>

        <nav
          id="lua-nav"
          aria-label="القائمة الرئيسية"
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
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/booking"
            className="lua-btn lua-btn--outline-light lua-nav__mobile-cta"
          >
            <Calendar className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>احجز الآن</span>
          </Link>
        </nav>

        <div className="lua-header__actions">
          <Link
            href="/booking"
            className="lua-btn lua-btn--outline-light lua-header__book"
          >
            <Calendar className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>احجز الآن</span>
          </Link>

          <button
            type="button"
            className="lua-header__toggle"
            aria-expanded={menuOpen}
            aria-controls="lua-nav"
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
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
