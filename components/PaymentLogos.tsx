import type { SVGProps } from "react";

export function TabbyLogo({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 112 40"
      fill="none"
      direction="ltr"
      style={{ direction: "ltr", ...style }}
      aria-label="Tabby"
      role="img"
      {...props}
    >
      <rect width="112" height="40" rx="9" fill="#3BFFC0" />
      {/* Authentic double-stroke Tabby 't' */}
      <path
        transform="translate(22, 7.5)"
        fill="#111111"
        d="M5.2 2.4h3.9v4.1h4.1v2.9H9.1v2.1h4.1v2.9H9.1v4.1c0 1.2.6 1.8 1.9 1.8h2v3.3h-2.8c-3.6 0-5.1-1.6-5.1-4.9v-4.3H2.6v-2.9h2.6V9.4H2.6V6.5h2.6V2.4Z"
      />
      {/* 'abby' strictly LTR anchored right after 't' */}
      <text
        x="37.5"
        y="26.5"
        textAnchor="start"
        direction="ltr"
        style={{ direction: "ltr", unicodeBidi: "plaintext" }}
        fill="#111111"
        fontFamily="'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
        fontWeight="900"
        fontSize="22"
        letterSpacing="-0.6"
      >
        abby
      </text>
    </svg>
  );
}

export function TamaraLogo({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 116 40"
      fill="none"
      direction="rtl"
      style={{ direction: "rtl", ...style }}
      aria-label="Tamara"
      role="img"
      {...props}
    >
      <defs>
        <linearGradient id="tamara-official-bg" x1="0" y1="0" x2="116" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFB38A" />
          <stop offset="38%" stopColor="#FFE8B5" />
          <stop offset="68%" stopColor="#FF9ED8" />
          <stop offset="100%" stopColor="#A88BFF" />
        </linearGradient>
      </defs>
      <rect width="116" height="40" rx="9" fill="url(#tamara-official-bg)" />
      {/* Bold Arabic Tamara wordmark matching official brand identity */}
      <text
        x="58"
        y="27"
        textAnchor="middle"
        direction="rtl"
        style={{ direction: "rtl", unicodeBidi: "plaintext" }}
        fill="#111111"
        fontFamily="'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, Arial, sans-serif"
        fontWeight="800"
        fontSize="22"
        letterSpacing="0"
      >
        تمارا
      </text>
    </svg>
  );
}

export function MadaLogo({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 108 40"
      fill="none"
      direction="ltr"
      style={{ direction: "ltr", ...style }}
      aria-label="mada"
      role="img"
      {...props}
    >
      <rect x="0.75" y="0.75" width="106.5" height="38.5" rx="8.25" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
      {/* Official mada dual horizontal bars (blue top, green bottom) */}
      <rect x="13" y="10.5" width="28" height="8" rx="1" fill="#0099D8" />
      <rect x="13" y="21.5" width="28" height="8" rx="1" fill="#8DC63F" />
      {/* Stacked مدى / mada */}
      <text
        x="71"
        y="19.5"
        textAnchor="middle"
        direction="rtl"
        style={{ direction: "rtl", unicodeBidi: "plaintext" }}
        fill="#111111"
        fontFamily="'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, Arial, sans-serif"
        fontWeight="800"
        fontSize="14.5"
      >
        مدى
      </text>
      <text
        x="71"
        y="31.5"
        textAnchor="middle"
        direction="ltr"
        style={{ direction: "ltr", unicodeBidi: "plaintext" }}
        fill="#111111"
        fontFamily="'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
        fontWeight="800"
        fontSize="12.5"
        letterSpacing="0.2"
      >
        mada
      </text>
    </svg>
  );
}

export function ApplePayLogo({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 100 40"
      fill="none"
      direction="ltr"
      style={{ direction: "ltr", ...style }}
      aria-label="Apple Pay"
      role="img"
      {...props}
    >
      <rect x="0.75" y="0.75" width="98.5" height="38.5" rx="8.25" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
      {/* Official Apple logo silhouette */}
      <path
        d="M28.4 16.4c-.9 0-2.1-.6-2.9-.6-1.4 0-2.8.8-3.6 2.1-1.6 2.7-.4 6.7 1.1 8.9.7 1.1 1.6 2.3 2.8 2.2 1.1 0 1.6-.7 2.9-.7 1.3 0 1.7.7 2.9.7 1.2 0 2-1.1 2.7-2.2.9-1.3 1.2-2.5 1.2-2.6-.1 0-2.4-.9-2.4-3.7 0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.5.9-3.3 1.2Zm1.9-2.4c.6-.8 1.1-1.8 1-2.9-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.8-.9 2.8 1 .1 2-.5 2.6-1.3Z"
        fill="#111111"
      />
      <text
        x="61"
        y="27"
        textAnchor="middle"
        direction="ltr"
        style={{ direction: "ltr", unicodeBidi: "plaintext" }}
        fill="#111111"
        fontFamily="'Segoe UI', -apple-system, 'Helvetica Neue', Arial, sans-serif"
        fontWeight="700"
        fontSize="20"
        letterSpacing="-0.5"
      >
        Pay
      </text>
    </svg>
  );
}

export function VisaLogo({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 92 40"
      fill="none"
      direction="ltr"
      style={{ direction: "ltr", ...style }}
      aria-label="Visa"
      role="img"
      {...props}
    >
      <rect x="0.75" y="0.75" width="90.5" height="38.5" rx="8.25" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
      <text
        x="46"
        y="28"
        textAnchor="middle"
        direction="ltr"
        style={{ direction: "ltr", unicodeBidi: "plaintext" }}
        fill="#1A1F71"
        fontFamily="'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
        fontWeight="900"
        fontStyle="italic"
        fontSize="24"
        letterSpacing="1.2"
      >
        VISA
      </text>
    </svg>
  );
}

export function MastercardLogo({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 96 40"
      fill="none"
      direction="ltr"
      style={{ direction: "ltr", ...style }}
      aria-label="Mastercard"
      role="img"
      {...props}
    >
      <rect x="0.75" y="0.75" width="94.5" height="38.5" rx="8.25" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
      <g transform="translate(26, 6)">
        <circle cx="15" cy="11.5" r="9.5" fill="#EB001B" />
        <circle cx="29" cy="11.5" r="9.5" fill="#F79E1B" />
        {/* Exact lens overlap */}
        <path
          d="M22 4.3a9.5 9.5 0 0 1 0 14.4 9.5 9.5 0 0 1 0-14.4Z"
          fill="#FF5F00"
        />
      </g>
      <text
        x="48"
        y="34"
        textAnchor="middle"
        direction="ltr"
        style={{ direction: "ltr", unicodeBidi: "plaintext" }}
        fill="#111111"
        fontFamily="'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
        fontWeight="700"
        fontSize="7.4"
        letterSpacing="0.25"
      >
        mastercard
      </text>
    </svg>
  );
}

export function SaudiCrIcon({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      direction="ltr"
      style={{ direction: "ltr", ...style }}
      aria-label="السجل التجاري السعودي"
      role="img"
      {...props}
    >
      <rect width="48" height="48" rx="8" fill="#0D6A56" />
      {/* Saudi palm tree emblem */}
      <g fill="#FFFFFF">
        {/* Trunk */}
        <path d="M22.8 18.2h2.4l.7 13.8h-3.8l.7-13.8Z" />
        {/* Crown fronds */}
        <path d="M24 19.2c-1.8-4.5-6.2-6.8-11.2-6.2 3.2-1.8 7.5-1.2 10.6 1.8.2-3.4.3-5.2.6-7.2.3 2 .4 3.8.6 7.2 3.1-3 7.4-3.6 10.6-1.8-5-.6-9.4 1.7-11.2 6.2Z" />
        <path d="M23.5 18.8c-2.6-1.8-6.4-2.1-9.8-.4 2.4-.2 5.4.8 7.6 3.1.9-1.2 1.6-2 2.2-2.7Z" />
        <path d="M24.5 18.8c2.6-1.8 6.4-2.1 9.8-.4-2.4-.2 5.4.8 7.6 3.1-.9-1.2-1.6-2-2.2-2.7Z" />
        <path d="M23.6 21.4c-2.5-.8-5.5-.1-7.8 2 2.2-.4 4.8.4 6.6 2.1.5-1.5.9-2.8 1.2-4.1Z" />
        <path d="M24.4 21.4c2.5-.8 5.5-.1 7.8 2-2.2-.4-4.8.4-6.6 2.1-.5-1.5-.9-2.8-1.2-4.1Z" />
      </g>
      {/* Crossed Saudi swords */}
      <g stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11.5 39.2 36.5 29.8" />
        <path d="M36.5 39.2 11.5 29.8" />
        {/* Hilts */}
        <path d="M12.2 36.5 13.7 41.2" />
        <path d="M35.8 36.5 34.3 41.2" />
      </g>
      <circle cx="15" cy="39.8" r="1" fill="#FFFFFF" />
      <circle cx="33" cy="39.8" r="1" fill="#FFFFFF" />
    </svg>
  );
}

export function SaudiVatIcon({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      direction="rtl"
      style={{ direction: "rtl", ...style }}
      aria-label="ضريبة القيمة المضافة VAT"
      role="img"
      {...props}
    >
      <rect width="48" height="48" rx="8" fill="#0D6A56" />
      <text
        x="24"
        y="12.5"
        textAnchor="middle"
        direction="rtl"
        style={{ direction: "rtl", unicodeBidi: "plaintext" }}
        fill="#FFFFFF"
        fontFamily="'IBM Plex Sans Arabic', Tahoma, Arial, sans-serif"
        fontWeight="700"
        fontSize="8.2"
      >
        ضريبة
      </text>
      <text
        x="24"
        y="21.5"
        textAnchor="middle"
        direction="rtl"
        style={{ direction: "rtl", unicodeBidi: "plaintext" }}
        fill="#FFFFFF"
        fontFamily="'IBM Plex Sans Arabic', Tahoma, Arial, sans-serif"
        fontWeight="700"
        fontSize="8.2"
      >
        القيمة
      </text>
      <text
        x="24"
        y="30.5"
        textAnchor="middle"
        direction="rtl"
        style={{ direction: "rtl", unicodeBidi: "plaintext" }}
        fill="#FFFFFF"
        fontFamily="'IBM Plex Sans Arabic', Tahoma, Arial, sans-serif"
        fontWeight="700"
        fontSize="8"
      >
        المضافة
      </text>
      <path d="M0 34h48v6a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8v-6Z" fill="#C69D2E" />
      <text
        x="24"
        y="44.2"
        textAnchor="middle"
        direction="ltr"
        style={{ direction: "ltr", unicodeBidi: "plaintext" }}
        fill="#FFFFFF"
        fontFamily="'Segoe UI', Arial, sans-serif"
        fontWeight="900"
        fontSize="11.2"
        letterSpacing="0.8"
      >
        VAT
      </text>
    </svg>
  );
}

/* Kept exported for backwards compatibility with any unused/admin references */
export function TapLogo({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 88 34"
      fill="none"
      direction="ltr"
      style={{ direction: "ltr", ...style }}
      aria-label="Tap Payments"
      {...props}
    >
      <rect width="88" height="34" rx="8" fill="#111827" />
      <circle cx="24" cy="17" r="7" fill="#2ACE00" />
      <circle cx="24" cy="17" r="3" fill="#111827" />
      <text
        x="55"
        y="22.5"
        textAnchor="middle"
        direction="ltr"
        style={{ direction: "ltr", unicodeBidi: "plaintext" }}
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

export function MoyasarLogo({ style, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 108 34"
      fill="none"
      direction="ltr"
      style={{ direction: "ltr", ...style }}
      aria-label="Moyasar"
      {...props}
    >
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
        direction="ltr"
        style={{ direction: "ltr", unicodeBidi: "plaintext" }}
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
