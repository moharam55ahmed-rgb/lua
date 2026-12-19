import React from "react";

type NextLinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string | { pathname?: string };
  prefetch?: boolean;
  replace?: boolean;
  scroll?: boolean;
  shallow?: boolean;
};

declare global {
  interface Window {
    __LUA_API_URL__?: string;
    __LUA_FRONTEND_URL__?: string;
  }
}

export default function Link({
  href,
  children,
  target,
  rel,
  prefetch: _prefetch,
  replace: _replace,
  scroll: _scroll,
  shallow: _shallow,
  ...rest
}: NextLinkProps) {
  const rawHref = typeof href === "string" ? href : href?.pathname || "/";
  const baseUrl =
    typeof window !== "undefined" && window.__LUA_FRONTEND_URL__
      ? window.__LUA_FRONTEND_URL__.replace(/\/$/, "")
      : "https://lua.sa";

  const resolvedHref = rawHref.startsWith("/") ? `${baseUrl}${rawHref}` : rawHref;

  return (
    <a
      href={resolvedHref}
      target={target ?? "_blank"}
      rel={rel ?? "noopener noreferrer"}
      {...rest}
    >
      {children}
    </a>
  );
}
