"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { addDaysISO, cn, todayISO } from "@/lib/utils";

interface DatePickerFieldProps {
  id: string;
  value: string;
  onChange: (nextIso: string) => void;
  minDate?: string;
  rangeStart?: string;
  rangeEnd?: string;
  placeholderAr?: string;
  placeholderEn?: string;
  variant?: "hero" | "input";
  invalid?: boolean;
  align?: "start" | "end";
  ariaDescribedBy?: string;
}

const AR_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const AR_WEEKDAYS = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];
const EN_WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function parseIso(iso?: string): { year: number; month: number; day: number } | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return null;
  return { year: y, month: m - 1, day: d };
}

function toIso(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatDisplayDate(iso: string, isEn: boolean): string {
  const parsed = parseIso(iso);
  if (!parsed) return iso;
  if (isEn) {
    return `${EN_MONTHS[parsed.month].slice(0, 3)} ${parsed.day}, ${parsed.year}`;
  }
  return `${parsed.day} ${AR_MONTHS[parsed.month]} ${parsed.year}`;
}

export function DatePickerField({
  id,
  value,
  onChange,
  minDate,
  rangeStart,
  rangeEnd,
  placeholderAr = "اختر التاريخ",
  placeholderEn = "Select date",
  variant = "input",
  invalid = false,
  align = "start",
  ariaDescribedBy,
}: DatePickerFieldProps) {
  const { isEn } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);
  const today = todayISO();

  const initialAnchor = parseIso(value) ?? parseIso(minDate) ?? parseIso(today)!;
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialAnchor.year);
  const [viewMonth, setViewMonth] = useState(initialAnchor.month);

  useEffect(() => {
    if (!open) return;
    const anchor = parseIso(value) ?? parseIso(minDate) ?? parseIso(today)!;
    setViewYear(anchor.year);
    setViewMonth(anchor.month);
  }, [open, value, minDate, today]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const minParsed = parseIso(minDate);
  const canGoPrev = useMemo(() => {
    if (!minParsed) return true;
    return (
      viewYear > minParsed.year ||
      (viewYear === minParsed.year && viewMonth > minParsed.month)
    );
  }, [viewYear, viewMonth, minParsed]);

  const goPrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const daysGrid = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number; iso: string } | null> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      cells.push({ day: d, iso: toIso(viewYear, viewMonth, d) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const selectDate = (iso: string) => {
    if (minDate && iso < minDate) return;
    onChange(iso);
    setOpen(false);
  };

  const tomorrow = addDaysISO(today, 1);
  const canSelectToday = !minDate || today >= minDate;
  const canSelectTomorrow = !minDate || tomorrow >= minDate;

  const displayText = value
    ? formatDisplayDate(value, isEn)
    : isEn
    ? placeholderEn
    : placeholderAr;

  const PrevIcon = isEn ? ChevronLeft : ChevronRight;
  const NextIcon = isEn ? ChevronRight : ChevronLeft;

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={ariaDescribedBy}
        onClick={() => setOpen((o) => !o)}
        className={
          variant === "hero"
            ? cn(
                "w-full min-h-[44px] flex items-center justify-between gap-2 px-4 pt-[2px] pb-[10px] bg-transparent border-0 text-[15px] text-start outline-none cursor-pointer",
                value ? "font-semibold text-[#231327]" : "text-[#6c5c71]"
              )
            : cn(
                "lua-input-field flex items-center justify-between gap-2 text-start cursor-pointer",
                value ? "font-semibold text-[#231327]" : "text-[#6c5c71]",
                invalid && "is-invalid"
              )
        }
      >
        <span className="truncate">{displayText}</span>
        <ChevronDown
          className={cn(
            "w-[18px] h-[18px] text-[#6c5c71] shrink-0 transition-transform duration-200",
            open && "rotate-180 text-[#823690]"
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={isEn ? "Choose date" : "اختر التاريخ"}
          className={cn(
            "absolute top-[calc(100%+8px)] z-[150] w-[304px] max-w-[calc(100vw-2rem)] rounded-[18px] bg-white border border-[#321537]/12 shadow-[0_24px_60px_-18px_rgba(50,21,55,0.38)] overflow-hidden",
            align === "end" ? "end-0" : "start-0"
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#321537] text-white">
            <button
              type="button"
              disabled={!canGoPrev}
              onClick={goPrevMonth}
              aria-label={isEn ? "Previous month" : "الشهر السابق"}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed grid place-items-center cursor-pointer transition-colors"
            >
              <PrevIcon className="w-4 h-4" />
            </button>

            <span className="text-sm font-bold tracking-wide">
              {isEn ? EN_MONTHS[viewMonth] : AR_MONTHS[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              onClick={goNextMonth}
              aria-label={isEn ? "Next month" : "الشهر التالي"}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 grid place-items-center cursor-pointer transition-colors"
            >
              <NextIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 px-3 pt-3 pb-1 text-center">
            {(isEn ? EN_WEEKDAYS : AR_WEEKDAYS).map((dayLabel) => (
              <span
                key={dayLabel}
                className="text-[11px] font-bold text-[#6c5c71] py-1"
              >
                {dayLabel}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 px-3 pb-3">
            {daysGrid.map((cell, idx) => {
              if (!cell) {
                return <span key={`empty-${idx}`} className="h-9" />;
              }

              const isDisabled = Boolean(minDate && cell.iso < minDate);
              const isSelected = cell.iso === value;
              const isEndpoint =
                (rangeStart && cell.iso === rangeStart) ||
                (rangeEnd && cell.iso === rangeEnd);
              const inRange = Boolean(
                rangeStart &&
                  rangeEnd &&
                  cell.iso > rangeStart &&
                  cell.iso < rangeEnd
              );
              const isToday = cell.iso === today;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => selectDate(cell.iso)}
                  className={cn(
                    "h-9 rounded-lg text-xs transition-colors flex items-center justify-center",
                    isDisabled
                      ? "text-[#6c5c71]/30 cursor-not-allowed"
                      : isSelected || isEndpoint
                      ? "bg-[#321537] text-[#f9cc10] font-extrabold shadow-xs cursor-pointer"
                      : inRange
                      ? "bg-[#f6eef8] text-[#321537] font-semibold hover:bg-[#ebe0f0] cursor-pointer"
                      : isToday
                      ? "ring-1 ring-[#823690]/55 text-[#823690] font-bold hover:bg-[#f6eef8] cursor-pointer"
                      : "text-[#231327] font-medium hover:bg-[#f6f3f7] cursor-pointer"
                  )}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Footer Quick Actions */}
          <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-[#faf8fc] border-t border-[#321537]/10 text-[11px] font-bold">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!canSelectToday}
                onClick={() => selectDate(today)}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#321537]/12 text-[#321537] hover:bg-[#f6eef8] disabled:opacity-40 cursor-pointer"
              >
                {isEn ? "Today" : "اليوم"}
              </button>
              <button
                type="button"
                disabled={!canSelectTomorrow}
                onClick={() => selectDate(tomorrow)}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#321537]/12 text-[#321537] hover:bg-[#f6eef8] disabled:opacity-40 cursor-pointer"
              >
                {isEn ? "Tomorrow" : "غداً"}
              </button>
            </div>

            {variant === "hero" && value ? (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className="px-2.5 py-1 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
              >
                {isEn ? "Clear" : "مسح"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-2.5 py-1 rounded-lg text-[#6c5c71] hover:bg-[#ebe4ee] cursor-pointer"
              >
                {isEn ? "Close" : "إغلاق"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
