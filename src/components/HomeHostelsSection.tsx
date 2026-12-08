"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, GitCompareArrows, X } from "lucide-react";
import type { HostelWithRelations } from "@/types/database";
import { HostelCard } from "./HostelCard";

interface HomeHostelsSectionProps {
  hostels: HostelWithRelations[];
  favouriteIds: string[];
  isAuthenticated: boolean;
  viewAllLabel: string;
}

export function HomeHostelsSection({
  hostels,
  favouriteIds,
  isAuthenticated,
  viewAllLabel,
}: HomeHostelsSectionProps) {
  const router = useRouter();
  const [compareIds, setCompareIds] = useState<string[]>([]);

  function toggleCompare(hostelId: string) {
    setCompareIds((prev) => {
      if (prev.includes(hostelId)) {
        return prev.filter((id) => id !== hostelId);
      }
      if (prev.length >= 3) return prev;
      return [...prev, hostelId];
    });
  }

  function handleCompareNavigate() {
    if (compareIds.length < 2) return;
    router.push(`/compare?ids=${compareIds.join(",")}`);
  }

  const selectedHostels = hostels.filter((h) => compareIds.includes(h.id));

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2.5 max-w-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0B1F4B]">
            Discover the Best Hostels in{" "}
            <span className="text-[#2352D8] underline decoration-[#F5B301] decoration-2 underline-offset-8">
              Bannu
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            Explore comfortable accommodation options that match your needs and
            budget.
          </p>
        </div>

        <Link
          href="/hostels"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2352D8] hover:text-[#0B1F4B] transition-colors duration-150 shrink-0"
        >
          <span>{viewAllLabel}</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
        {hostels.map((hostel) => (
          <HostelCard
            key={hostel.id}
            hostel={hostel}
            showCompare
            isCompared={compareIds.includes(hostel.id)}
            onToggleCompare={toggleCompare}
            compareDisabled={compareIds.length >= 3}
            initialSaved={favouriteIds.includes(hostel.id)}
            isAuthenticated={isAuthenticated}
          />
        ))}
      </div>

      {/* Floating Compare Bar on Homepage */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 inset-x-4 z-40 max-w-4xl mx-auto rounded-2xl bg-[#0B1F4B] text-white p-4 shadow-[0_16px_40px_rgba(11,31,75,0.28)] border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <GitCompareArrows
              className="w-4 h-4 text-[#F5B301] shrink-0"
              strokeWidth={1.75}
            />
            <span className="text-sm font-semibold font-mono tabular-nums">
              Compare ({compareIds.length}/3)
            </span>
            {selectedHostels.map((h) => (
              <span
                key={h.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-xs font-medium"
              >
                <span className="max-w-[150px] truncate">{h.name}</span>
                <button
                  type="button"
                  onClick={() => toggleCompare(h.id)}
                  aria-label={`Remove ${h.name} from compare`}
                  className="text-white/75 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="px-3 py-2 rounded-lg text-xs font-medium text-white/75 hover:text-white transition-colors"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={compareIds.length < 2}
              onClick={handleCompareNavigate}
              className="h-9 px-4 rounded-xl bg-[#F5B301] hover:bg-[#D99E00] disabled:opacity-50 disabled:cursor-not-allowed text-[#0B1F4B] text-xs font-bold transition-colors duration-150"
            >
              {compareIds.length < 2
                ? "Select 1 more to compare"
                : "Compare Side by Side"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
