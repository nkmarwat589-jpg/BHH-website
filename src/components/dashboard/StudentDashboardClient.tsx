"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, User, GitCompareArrows, Trash2, Save } from "lucide-react";
import type { HostelWithRelations, Profile } from "@/types/database";
import { HostelCard } from "@/components/HostelCard";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { ToastBanner, type ToastMessage } from "@/components/Toast";

interface StudentDashboardClientProps {
  profile: Profile;
  initialFavourites: HostelWithRelations[];
  initialTab?: string;
}

export function StudentDashboardClient({
  profile,
  initialFavourites,
  initialTab = "favourites",
}: StudentDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"favourites" | "profile">(
    initialTab === "profile" ? "profile" : "favourites"
  );
  const [favourites, setFavourites] = useState<HostelWithRelations[]>(initialFavourites);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const [fullName, setFullName] = useState(profile.full_name);
  const [mobile, setMobile] = useState(profile.mobile);
  const [savingProfile, setSavingProfile] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  function toggleCompare(hostelId: string) {
    setCompareIds((prev) => {
      if (prev.includes(hostelId)) return prev.filter((id) => id !== hostelId);
      if (prev.length >= 3) return prev;
      return [...prev, hostelId];
    });
  }

  async function removeFavourite(hostelId: string) {
    const res = await fetch("/api/favourites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hostel_id: hostelId, action: "remove" }),
    });
    if (res.ok) {
      setFavourites((prev) => prev.filter((h) => h.id !== hostelId));
      setCompareIds((prev) => prev.filter((id) => id !== hostelId));
      setToast({ type: "success", text: "Removed from favourites." });
    } else {
      setToast({ type: "error", text: "Could not remove favourite." });
    }
  }

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) {
      setToast({ type: "error", text: "Full name cannot be empty." });
      return;
    }
    if (!isSupabaseConfigured()) {
      setToast({ type: "error", text: "Supabase is not configured." });
      return;
    }

    setSavingProfile(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          mobile: mobile.trim(),
        })
        .eq("id", profile.id);

      if (error) {
        setToast({ type: "error", text: error.message });
      } else {
        setToast({ type: "success", text: "Personal details updated." });
        router.refresh();
      }
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#161B26]">
            Student dashboard
          </h1>
          <p className="text-sm text-[#4A5262] mt-1">
            Saved hostels and personal details for <strong className="font-medium text-[#161B26]">{fullName || profile.email}</strong>
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("favourites")}
            className={`inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium transition-colors duration-150 ${
              tab === "favourites"
                ? "bg-[#0B1F4B] text-white"
                : "bg-white border border-[rgba(22,27,38,0.14)] text-[#4A5262] hover:text-[#161B26]"
            }`}
          >
            <Heart className="w-4 h-4 text-[#F5B301]" strokeWidth={1.5} />
            Saved favourites (<span className="font-mono tabular-nums">{favourites.length}</span>)
          </button>
          <button
            type="button"
            onClick={() => setTab("profile")}
            className={`inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium transition-colors duration-150 ${
              tab === "profile"
                ? "bg-[#0B1F4B] text-white"
                : "bg-white border border-[rgba(22,27,38,0.14)] text-[#4A5262] hover:text-[#161B26]"
            }`}
          >
            <User className="w-4 h-4" strokeWidth={1.5} />
            Personal details
          </button>
        </div>
      </div>

      {tab === "favourites" ? (
        <div className="space-y-4">
          {compareIds.length >= 2 && (
            <div className="p-4 rounded-xl bg-[#0B1F4B] text-white flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-medium inline-flex items-center gap-2">
                <GitCompareArrows className="w-4 h-4 text-[#F5B301]" strokeWidth={1.5} />
                <span className="font-mono tabular-nums">{compareIds.length}</span> favourite hostels selected to compare
              </span>
              <button
                type="button"
                onClick={() => router.push(`/compare?ids=${compareIds.join(",")}`)}
                className="h-9 px-4 rounded-lg bg-[#F5B301] hover:bg-[#D99E00] text-[#161B26] text-xs font-medium"
              >
                Compare now
              </button>
            </div>
          )}

          {favourites.length === 0 ? (
            <div className="card-surface p-10 text-center space-y-3">
              <Heart className="w-8 h-8 text-[#6E7687] mx-auto" strokeWidth={1.5} />
              <h2 className="text-lg font-medium text-[#161B26]">
                No saved hostels yet
              </h2>
              <p className="text-sm text-[#4A5262] max-w-md mx-auto">
                Browse hostels in Bannu and click &ldquo;Save to favourites&rdquo; to shortlist and compare them here.
              </p>
              <button
                type="button"
                onClick={() => router.push("/hostels")}
                className="h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white font-medium text-sm"
              >
                Explore hostels
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favourites.map((h) => (
                <div key={h.id} className="space-y-2">
                  <HostelCard
                    hostel={h}
                    showCompare
                    isCompared={compareIds.includes(h.id)}
                    onToggleCompare={toggleCompare}
                    compareDisabled={compareIds.length >= 3}
                  />
                  <button
                    type="button"
                    onClick={() => removeFavourite(h.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 h-9 rounded-lg text-xs font-medium text-[#DC2626] bg-[#FEF2F2] hover:bg-red-100 transition-colors duration-150"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Remove from favourites
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleProfileSave} className="card-surface p-6 max-w-xl space-y-4">
          <h2 className="text-base font-semibold text-[#161B26]">
            Update personal details
          </h2>

          <div>
            <label htmlFor="st-name" className="block text-xs font-medium text-[#4A5262] mb-1">
              Full name
            </label>
            <input
              id="st-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
            />
          </div>

          <div>
            <label htmlFor="st-mobile" className="block text-xs font-medium text-[#4A5262] mb-1">
              Mobile number
            </label>
            <input
              id="st-mobile"
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5262] mb-1">
              Email address
            </label>
            <input
              type="email"
              disabled
              value={profile.email}
              className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.08)] bg-[#F7F5F0] px-3.5 text-sm text-[#6E7687]"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-sm font-medium disabled:opacity-60 transition-colors duration-150"
          >
            <Save className="w-4 h-4" strokeWidth={1.5} />
            {savingProfile ? "Saving..." : "Save changes"}
          </button>
        </form>
      )}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
