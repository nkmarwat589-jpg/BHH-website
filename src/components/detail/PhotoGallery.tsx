"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import type { HostelPhoto } from "@/types/database";

interface PhotoGalleryProps {
  photos: HostelPhoto[];
  hostelName: string;
}

export function PhotoGallery({ photos, hostelName }: PhotoGalleryProps) {
  const safePhotos =
    photos.length > 0
      ? photos
      : [
          {
            id: "fallback",
            hostel_id: "",
            url: "/images/samples/hostel-1-exterior.svg",
            caption: hostelName,
            sort_order: 1,
            is_cover: true,
          },
        ];

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") {
        setLightboxIdx((i) => (i === null ? 0 : (i + 1) % safePhotos.length));
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((i) =>
          i === null ? 0 : (i - 1 + safePhotos.length) % safePhotos.length
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, safePhotos.length]);

  const mainPhoto = safePhotos[0];
  const sideThumbs = safePhotos.slice(1, 4);
  const extraThumbs = safePhotos.slice(4);

  return (
    <>
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Main Cover Photo */}
          <button
            type="button"
            onClick={() => setLightboxIdx(0)}
            className={`${
              sideThumbs.length > 0 ? "md:col-span-2 lg:col-span-3" : "md:col-span-4"
            } relative h-64 sm:h-80 md:h-96 rounded-2xl overflow-hidden bg-[#EFECE4] border border-[rgba(22,27,38,0.08)] group text-left`}
            aria-label={`Open photo gallery for ${hostelName}`}
          >
            <Image
              src={mainPhoto.url}
              alt={mainPhoto.caption || hostelName}
              fill
              priority
              unoptimized={mainPhoto.url.endsWith(".svg")}
              className="object-cover transition-opacity duration-150 group-hover:opacity-95"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1F4B]/90 text-white text-xs font-medium">
              <Expand className="w-3.5 h-3.5 text-[#F5B301]" strokeWidth={1.5} />
              View <span className="font-mono tabular-nums">{safePhotos.length}</span>{" "}
              {safePhotos.length === 1 ? "photo" : "photos"}
            </span>
          </button>

          {/* Side Thumbnail Stack (up to 3 aligned with hero height) */}
          {sideThumbs.length > 0 && (
            <div className="md:col-span-2 lg:col-span-1 grid grid-cols-3 md:grid-cols-1 gap-3">
              {sideThumbs.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx + 1)}
                  className="relative h-24 md:h-[120px] rounded-xl overflow-hidden bg-[#EFECE4] border border-[rgba(22,27,38,0.08)] group"
                  aria-label={`View photo ${idx + 2}: ${photo.caption || hostelName}`}
                >
                  <Image
                    src={photo.url}
                    alt={photo.caption || `${hostelName} photo ${idx + 2}`}
                    fill
                    unoptimized={photo.url.endsWith(".svg")}
                    className="object-cover transition-opacity duration-150 group-hover:opacity-90"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Additional Gallery Photos Row (when more than 4 photos are uploaded) */}
        {extraThumbs.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {extraThumbs.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIdx(idx + 4)}
                className="relative h-28 sm:h-32 rounded-xl overflow-hidden bg-[#EFECE4] group text-left border border-[rgba(22,27,38,0.08)]"
                aria-label={`View photo ${idx + 5}: ${photo.caption || hostelName}`}
              >
                <Image
                  src={photo.url}
                  alt={photo.caption || `${hostelName} photo ${idx + 5}`}
                  fill
                  unoptimized={photo.url.endsWith(".svg")}
                  className="object-cover transition-opacity duration-150 group-hover:opacity-90"
                />
                {photo.caption && (
                  <span className="absolute inset-x-0 bottom-0 bg-[#161B26]/80 px-2.5 py-1.5 text-xs font-medium text-white truncate">
                    {photo.caption}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hostel photo lightbox"
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="relative w-full max-w-4xl h-[65vh] sm:h-[75vh] flex items-center justify-center">
            <Image
              src={safePhotos[lightboxIdx].url}
              alt={safePhotos[lightboxIdx].caption || hostelName}
              fill
              unoptimized={safePhotos[lightboxIdx].url.endsWith(".svg")}
              className="object-contain"
            />
          </div>

          <div className="mt-4 flex items-center justify-between w-full max-w-4xl text-white gap-4">
            <button
              type="button"
              onClick={() =>
                setLightboxIdx(
                  (lightboxIdx - 1 + safePhotos.length) % safePhotos.length
                )
              }
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-semibold"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>

            <p className="text-xs sm:text-sm text-slate-200 text-center">
              {safePhotos[lightboxIdx].caption || hostelName} ({lightboxIdx + 1}/
              {safePhotos.length})
            </p>

            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx + 1) % safePhotos.length)
              }
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-semibold"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
