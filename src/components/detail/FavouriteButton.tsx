"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";

interface FavouriteButtonProps {
  hostelId: string;
  hostelSlug: string;
  initialSaved: boolean;
  isAuthenticated: boolean;
}

export function FavouriteButton({
  hostelId,
  hostelSlug,
  initialSaved,
  isAuthenticated,
}: FavouriteButtonProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/hostels/${hostelSlug}`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/favourites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hostel_id: hostelId,
          action: saved ? "remove" : "add",
        }),
      });
      if (res.ok) {
        setSaved((v) => !v);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handleToggle}
      className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg font-medium text-sm border transition-colors duration-150 ${
        saved
          ? "bg-[#FDF5DB] border-[#F5B301] text-[#161B26]"
          : "bg-white border-[rgba(22,27,38,0.14)] text-[#161B26] hover:bg-[#F7F5F0]"
      }`}
    >
      <Heart
        className={`w-4 h-4 ${
          saved ? "fill-[#F5B301] text-[#9A6B00]" : "text-[#6E7687]"
        }`}
        strokeWidth={1.5}
      />
      {saved ? "Saved to favourites" : "Save to favourites"}
    </button>
  );
}
