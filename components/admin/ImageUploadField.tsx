"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import { adminApi } from "@/lib/api";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: "cars" | "services" | "brands" | "site" | "general";
  hint?: string;
  compact?: boolean;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = "general",
  hint,
  compact = false,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(null);
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file, folder);
      onChange(res.url);
    } catch (error) {
      setErr(
        error instanceof Error ? error.message : "تعذر رفع الصورة، حاول مجددًا."
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-bold text-[#321537]">{label}</label>
        {hint && <span className="text-[11px] text-[#6c5c71]">{hint}</span>}
      </div>

      <div
        className={`flex items-center gap-3 rounded-xl border border-[#321537]/12 bg-[#faf8fc] ${
          compact ? "p-2.5" : "p-3"
        }`}
      >
        <div
          className={`${
            compact ? "w-14 h-12" : "w-20 h-16"
          } rounded-lg bg-white border border-[#321537]/10 overflow-hidden shrink-0 grid place-items-center`}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={label}
              className="w-full h-full object-contain p-1"
            />
          ) : (
            <ImagePlus className="w-5 h-5 text-[#6c5c71]/50" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <input
            type="text"
            dir="ltr"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... أو https://..."
            className="w-full rounded-lg border border-[#321537]/12 bg-white px-3 py-1.5 text-xs text-[#231327] focus:outline-none focus:border-[#823690]"
          />

          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#321537] text-white text-xs font-semibold hover:bg-[#491e52] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-[#f9cc10]" />
              )}
              <span>{uploading ? "جاري الرفع..." : "رفع صورة من جهازك"}</span>
            </button>
          </div>
        </div>
      </div>

      {err && <p className="text-xs text-red-600 font-medium">{err}</p>}
    </div>
  );
}
