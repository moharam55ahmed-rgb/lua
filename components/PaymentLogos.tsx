import type { SVGProps } from "react";

export function TabbyLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 92 34" fill="none" aria-label="Tabby" {...props}>
      <rect width="92" height="34" rx="8" fill="#3BFFC0" />
      <text
        x="46"
        y="22.5"
        textAnchor="middle"
        fill="#141414"
        fontFamily="'Segoe UI', Arial, sans-serif"
        fontWeight="800"
        fontSize="16.5"
        letterSpacing="-0.5"
      >
        tabby
      </text>
    </svg>
  );
}

export function TamaraLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 102 34" fill="none" aria-label="Tamara" {...props}>
      <defs>
        <linearGradient id="tamara-bg" x1="0" y1="0" x2="102" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE1C6" />
          <stop offset="50%" stopColor="#FFD3E0" />
          <stop offset="100%" stopColor="#D7E6FF" />
        </linearGradient>
      </defs>
      <rect width="102" height="34" rx="8" fill="url(#tamara-bg)" />
      <text
        x="51"
        y="22"
        textAnchor="middle"
        fill="#1F1229"
        fontFamily="'Segoe UI', Arial, sans-serif"
        fontWeight="800"
        fontSize="15.5"
        letterSpacing="-0.3"
      >
        tamara
      </text>
    </svg>
  );
}

export function TapLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 88 34" fill="none" aria-label="Tap Payments" {...props}>
      <rect width="88" height="34" rx="8" fill="#111827" />
      <circle cx="24" cy="17" r="7" fill="#2ACE00" />
      <circle cx="24" cy="17" r="3" fill="#111827" />
      <text
        x="55"
        y="22.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="'Segoe UI', Arial, sans-serif"
        fontWeight="700"
        fontSize="16"
        letterSpacing="0.2"
      >
        Tap
      </text>
    </svg>
  );
}

export function MoyasarLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 108 34" fill="none" aria-label="Moyasar" {...props}>
      <rect width="108" height="34" rx="8" fill="#1D2B53" />
      <path
        d="M15 23V11l5.5 6.5L26 11v12"
        stroke="#38BDF8"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="67"
        y="21.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="'Segoe UI', Arial, sans-serif"
        fontWeight="700"
        fontSize="13.5"
        letterSpacing="0.2"
      >
        moyasar
      </text>
    </svg>
  );
}
