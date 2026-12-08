"use client";

import React, { useState } from "react";
import { Upload, ArrowUp, ArrowDown, Trash2, Star } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { compressImageFile } from "@/lib/image-compress";
import type { HostelWizardFormData } from "@/lib/data/hostel-wizard-types";

interface PhotoManagerStepProps {
  photos: HostelWizardFormData["photos"];
  onChange: (next: HostelWizardFormData["photos"]) => void;
}

export function PhotoManagerStep({ photos, onChange }: PhotoManagerStepProps) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState("");

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError("");
    setUploading(true);

    try {
      const supabase = createClient();
      const uploaded: HostelWizardFormData["photos"] = [];

      for (const rawFile of Array.from(fileList)) {
        const compressed = await compressImageFile(rawFile);

        if (isSupabaseConfigured()) {
          const ext = compressed.name.split(".").pop() || "webp";
          const filePath = `uploads/${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}.${ext}`;

          const { error: upErr } = await supabase.storage
            .from("hostel-photos")
            .upload(filePath, compressed, { upsert: false });

          if (upErr) {
            setError(`Upload failed for ${rawFile.name}: ${upErr.message}`);
            continue;
          }

          const { data: pub } = supabase.storage
            .from("hostel-photos")
            .getPublicUrl(filePath);

          uploaded.push({
            url: pub.publicUrl,
            caption: rawFile.name.replace(/\.[^.]+$/, ""),
            is_cover: photos.length === 0 && uploaded.length === 0,
          });
        } else {
          // Local preview fallback using Data URL when Supabase isn't connected
          const reader = new FileReader();
          const dataUrl = await new Promise<string>((res) => {
            reader.onload = () => res(String(reader.result || ""));
            reader.readAsDataURL(compressed);
          });
          uploaded.push({
            url: dataUrl,
            caption: rawFile.name.replace(/\.[^.]+$/, ""),
            is_cover: photos.length === 0 && uploaded.length === 0,
          });
        }
      }

      if (uploaded.length > 0) {
        onChange([...photos, ...uploaded]);
      }
    } finally {
      setUploading(false);
    }
  }

  function addByUrl() {
    if (!urlInput.trim()) return;
    onChange([
      ...photos,
      {
        url: urlInput.trim(),
        caption: "",
        is_cover: photos.length === 0,
      },
    ]);
    setUrlInput("");
  }

  function setCover(idx: number) {
    onChange(photos.map((p, i) => ({ ...p, is_cover: i === idx })));
  }

  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  }

  function remove(idx: number) {
    const next = photos.filter((_, i) => i !== idx);
    if (next.length > 0 && !next.some((p) => p.is_cover)) {
      next[0].is_cover = true;
    }
    onChange(next);
  }

  return (
    <div className="space-y-5">
      {/* Drag & Drop Upload Box */}
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="flex flex-col items-center justify-center p-8 rounded-2xl border border-dashed border-[rgba(22,27,38,0.22)] bg-[#F7F5F0] hover:bg-[#EFECE4] cursor-pointer text-center transition-colors duration-150"
      >
        <Upload className="w-6 h-6 text-[#6E7687] mb-2" strokeWidth={1.5} />
        <span className="text-sm font-medium text-[#161B26]">
          {uploading
            ? "Compressing & uploading photos..."
            : "Drag & drop hostel photos here, or click to select"}
        </span>
        <span className="text-xs text-[#6E7687] mt-1">
          Photos are automatically compressed to lightweight WebP before upload.
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={uploading}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
      </label>

      {/* Optional Direct URL Input */}
      <div className="flex gap-2">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Paste an image URL (e.g. /images/samples/hostel-1-exterior.svg)"
          className="flex-1 h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
        />
        <button
          type="button"
          onClick={addByUrl}
          className="h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium transition-colors duration-150"
        >
          Add URL
        </button>
      </div>

      {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}

      {/* Photo Grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {photos.map((photo, idx) => (
            <div
              key={`${photo.url}-${idx}`}
              className={`rounded-xl border overflow-hidden bg-white ${
                photo.is_cover ? "border-[#F5B301] ring-1 ring-[#F5B301]" : "border-[rgba(22,27,38,0.09)]"
              }`}
            >
              <div className="relative h-40 bg-[#EFECE4]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.caption || `Hostel photo ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                {photo.is_cover && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#FDF5DB] text-[#161B26] text-xs font-medium border border-[#F5B301]/40">
                    Cover photo
                  </span>
                )}
              </div>

              <div className="p-3 space-y-2">
                <input
                  type="text"
                  value={photo.caption}
                  onChange={(e) => {
                    const copy = [...photos];
                    copy[idx] = { ...copy[idx], caption: e.target.value };
                    onChange(copy);
                  }}
                  placeholder="Photo caption"
                  className="w-full h-8 rounded-lg border border-[rgba(22,27,38,0.14)] px-2.5 text-xs text-[#161B26]"
                />

                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => setCover(idx)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium ${
                      photo.is_cover
                        ? "bg-[#FDF5DB] text-[#161B26]"
                        : "bg-[#F7F5F0] text-[#4A5262] hover:text-[#161B26]"
                    }`}
                  >
                    <Star className="w-3 h-3" strokeWidth={1.5} /> Cover
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move photo up"
                      className="p-1.5 rounded-md bg-[#F7F5F0] text-[#4A5262] disabled:opacity-40"
                    >
                      <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(idx, 1)}
                      disabled={idx === photos.length - 1}
                      aria-label="Move photo down"
                      className="p-1.5 rounded-md bg-[#F7F5F0] text-[#4A5262] disabled:opacity-40"
                    >
                      <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(idx)}
                      aria-label="Remove photo"
                      className="p-1.5 rounded-md bg-[#FEF2F2] text-[#DC2626] hover:bg-red-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
