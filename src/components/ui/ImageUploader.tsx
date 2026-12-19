"use client";

import React, { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { ImagePlus, Loader2, X } from "lucide-react";

type Props = {
  value: string[];
  onChange: (urls: string[]) => void;
  folder: "products" | "banners" | "custom-cakes";
  max?: number;
  label?: string;
};

// Uploads straight from the browser to Vercel Blob (no server size limits),
// using a token from /api/upload.
export function ImageUploader({ value, onChange, folder, max = 5, label = "Add image" }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError("");
    setBusy(true);
    try {
      const room = Math.max(0, max - value.length);
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, room)) {
        const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
        const blob = await upload(`${folder}/${safe}`, file, { access: "public", handleUploadUrl: "/api/upload" });
        uploaded.push(blob.url);
      }
      onChange([...value, ...uploaded]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {value.map((url, i) => (
          <div key={url} className="relative w-20 h-20 rounded-xl overflow-hidden border border-[#EADBCE] bg-[#FAF6EE]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Image ${i + 1}`} className="w-full h-full object-cover" />
            {i === 0 && max > 1 && (
              <span className="absolute bottom-1 left-1 text-[9px] font-bold bg-white/90 text-[#3A1407] px-1.5 rounded">Main</span>
            )}
            <button
              type="button"
              onClick={() => onChange(value.filter((u) => u !== url))}
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/90 text-[#8B1E2D] flex items-center justify-center shadow"
              aria-label="Remove image"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        {value.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className="w-20 h-20 rounded-xl border-2 border-dashed border-[#E2C9AE] text-[#8C7A6B] hover:border-[#D97706] hover:text-[#D97706] flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors disabled:opacity-60"
          >
            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImagePlus className="w-5 h-5" />}
            <span>{busy ? "Uploading" : label}</span>
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple={max > 1}
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
      />
      {error && <p className="text-[11px] text-[#8B1E2D]">{error}</p>}
    </div>
  );
}
