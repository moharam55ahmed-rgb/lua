import type { CustomerIdentityType } from "@/types";

export const ID_TYPE_OPTIONS: Array<{
  id: CustomerIdentityType;
  labelAr: string;
  labelEn: string;
  placeholderAr: string;
  placeholderEn: string;
  hintAr: string;
  hintEn: string;
}> = [
  {
    id: "saudi",
    labelAr: "مواطن سعودي (الهوية الوطنية)",
    labelEn: "Saudi Citizen (National ID)",
    placeholderAr: "1XXXXXXXXX (10 أرقام تبدأ بـ 1)",
    placeholderEn: "1XXXXXXXXX (10 digits starting with 1)",
    hintAr: "يجب أن تتكون الهوية الوطنية السعودية من 10 أرقام وتبدأ بالرقم 1.",
    hintEn: "Saudi National ID must be 10 digits starting with 1.",
  },
  {
    id: "resident",
    labelAr: "مقيم (هوية مقيم / الإقامة)",
    labelEn: "Resident (Iqama ID)",
    placeholderAr: "2XXXXXXXXX (10 أرقام تبدأ بـ 2)",
    placeholderEn: "2XXXXXXXXX (10 digits starting with 2)",
    hintAr: "يجب أن تتكون هوية المقيم من 10 أرقام وتبدأ بالرقم 2.",
    hintEn: "Iqama ID must be 10 digits starting with 2.",
  },
  {
    id: "visitor",
    labelAr: "زائر / معتمر (رقم الحدود / جواز السفر)",
    labelEn: "Visitor (Border Number / Passport)",
    placeholderAr: "3XXXXXXXXX أو رقم جواز السفر",
    placeholderEn: "3XXXXXXXXX or Passport No.",
    hintAr: "أدخل رقم الحدود (10 أرقام يبدأ بـ 3 أو 4) أو رقم جواز السفر.",
    hintEn: "Enter Border Number (10 digits starting with 3 or 4) or Passport No.",
  },
  {
    id: "gcc",
    labelAr: "مواطن دول مجلس التعاون الخليجي",
    labelEn: "GCC Citizen (National ID / Passport)",
    placeholderAr: "رقم البطاقة الخليجية أو الجواز",
    placeholderEn: "GCC ID or Passport Number",
    hintAr: "أدخل رقم الهوية الخليجية أو جواز السفر (6 إلى 20 خانة).",
    hintEn: "Enter GCC National ID or Passport number (6–20 characters).",
  },
  {
    id: "other",
    labelAr: "أخرى (جواز سفر / زائر دولي)",
    labelEn: "Other (International Passport)",
    placeholderAr: "رقم جواز السفر / الوثيقة",
    placeholderEn: "Passport / Travel Document No.",
    hintAr: "للقادمين من خارج المملكة ودول الخليج: أدخل رقم الجواز (5 إلى 24 خانة).",
    hintEn: "For international travelers: enter Passport / Document number (5–24 chars).",
  },
];

export function getIdTypeLabel(
  type?: CustomerIdentityType | string | null,
  isEn = false
): string {
  const found = ID_TYPE_OPTIONS.find((o) => o.id === type);
  if (!found) return type || "—";
  return isEn ? found.labelEn : found.labelAr;
}

export function validateCustomerIdentity(
  idType: CustomerIdentityType,
  rawNumber: string,
  isEn = false
): string | null {
  const num = rawNumber.replace(/\s+/g, "").trim();
  if (!num) {
    return isEn
      ? "Please enter your ID / Iqama / Passport number."
      : "يرجى إدخال رقم الهوية / الإقامة / الجواز.";
  }

  if (idType === "saudi" && !/^1\d{9}$/.test(num)) {
    return isEn
      ? "Saudi National ID must be 10 digits starting with 1."
      : "رقم الهوية الوطنية السعودية يجب أن يتكون من 10 أرقام ويبدأ بالرقم 1.";
  }

  if (idType === "resident" && !/^2\d{9}$/.test(num)) {
    return isEn
      ? "Resident Iqama ID must be 10 digits starting with 2."
      : "رقم هوية المقيم (الإقامة) يجب أن يتكون من 10 أرقام ويبدأ بالرقم 2.";
  }

  if (idType === "visitor" && !/^([34]\d{9}|[A-Za-z0-9\-]{6,20})$/.test(num)) {
    return isEn
      ? "Enter a valid Border Number (10 digits starting with 3/4) or Passport number."
      : "للزائر يرجى إدخال رقم الحدود (10 أرقام يبدأ بـ 3 أو 4) أو رقم جواز سفر صحيح.";
  }

  if (idType === "gcc" && !/^[A-Za-z0-9\-]{6,20}$/.test(num)) {
    return isEn
      ? "Enter a valid GCC ID or Passport number (6–20 characters)."
      : "يرجى إدخال رقم الهوية الخليجية أو الجواز بشكل صحيح (6 إلى 20 خانة).";
  }

  if (idType === "other" && !/^[A-Za-z0-9\-]{5,24}$/.test(num)) {
    return isEn
      ? "Enter a valid Passport / Document number (5–24 characters)."
      : "يرجى إدخال رقم الوثيقة / الجواز بشكل صحيح (5 إلى 24 خانة).";
  }

  return null;
}

export function calculateAgeYears(dobIso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dobIso)) return null;
  const [y, m, d] = dobIso.split("-").map(Number);
  const now = new Date();
  let age = now.getFullYear() - y;
  const mDiff = now.getMonth() + 1 - m;
  if (mDiff < 0 || (mDiff === 0 && now.getDate() < d)) {
    age--;
  }
  return age;
}
