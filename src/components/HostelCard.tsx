"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Wifi,
  Sun,
  Zap,
  PlugZap,
  Utensils,
  Flame,
  Snowflake,
  CheckCircle2,
  Shield,
  ArrowRight,
  BedDouble,
  Heart,
  GitCompareArrows,
  Check,
  Plus,
} from "lucide-react";
import type { HostelWithRelations } from "@/types/database";
import { getCoverPhoto, getHostelStats } from "@/lib/hostel-utils";
import { FacilityIcon } from "./FacilityIcon";

interface HostelCardProps {
  hostel: HostelWithRelations;
  showCompare?: boolean;
  isCompared?: boolean;
  onToggleCompare?: (hostelId: string) => void;
  compareDisabled?: boolean;
  initialSaved?: boolean;
  isAuthenticated?: boolean;
}

interface CardFacilityItem {
  key: string;
  label: string;
  iconKey: string;
}

const COVERED_ICON_KEYS = new Set([
  "wifi",
  "sun",
  "zap",
  "plug-zap",
  "utensils",
  "flame",
  "snowflake",
]);

export function HostelCard({
  hostel,
  showCompare = false,
  isCompared = false,
  onToggleCompare,
  compareDisabled = false,
  initialSaved = false,
  isAuthenticated = false,
}: HostelCardProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [savingFav, setSavingFav] = useState(false);
  const [showAllFacilities, setShowAllFacilities] = useState(false);

  const stats = getHostelStats(hostel);
  const coverUrl = getCoverPhoto(hostel);
  const util = hostel.hostel_utilities;
  const meal = hostel.meal_plans;
  const isSvg = coverUrl.endsWith(".svg");

  const facilityItems = useMemo(() => {
    const rawFacilities = hostel.facilities ?? [];
    const hasIcon = (key: string) => rawFacilities.some((f) => f.icon_key === key);
    const items: CardFacilityItem[] = [];

    if (util?.wifi_available || hasIcon("wifi")) {
      items.push({ key: "wifi", label: "Wi-Fi", iconKey: "wifi" });
    }
    if ((util && util.solar_level !== "none") || hasIcon("sun")) {
      items.push({ key: "solar", label: "Solar", iconKey: "sun" });
    }
    if (util?.has_generator || hasIcon("zap")) {
      items.push({ key: "generator", label: "Generator", iconKey: "zap" });
    }
    if (Boolean(util?.main_supply?.trim()) || hasIcon("plug-zap")) {
      items.push({ key: "electricity", label: "Electricity", iconKey: "plug-zap" });
    }
    if (meal?.mess_available || hasIcon("utensils")) {
      items.push({
        key: "mess",
        label: meal?.food_plan === "included" ? "Food: Included" : "Food / Mess",
        iconKey: "utensils",
      });
    }
    if (util?.hot_water_geyser || hasIcon("flame")) {
      items.push({ key: "hot-water", label: "Hot Water", iconKey: "flame" });
    }
    if (
      hasIcon("snowflake") ||
      rawFacilities.some((f) => f.name.toLowerCase().includes("cold water"))
    ) {
      items.push({ key: "cold-water", label: "Cold Water", iconKey: "snowflake" });
    }

    for (const fac of rawFacilities) {
      if (COVERED_ICON_KEYS.has(fac.icon_key)) continue;
      if (fac.name.toLowerCase().includes("cold water")) continue;
      items.push({
        key: fac.id,
        label: fac.name,
        iconKey: fac.icon_key,
      });
    }

    return items;
  }, [hostel.facilities, util, meal]);

  const MAX_DEFAULT_ITEMS = 6;
  const hasOverflow = facilityItems.length > MAX_DEFAULT_ITEMS;
  const visibleFacilities = showAllFacilities
    ? facilityItems
    : hasOverflow
      ? facilityItems.slice(0, MAX_DEFAULT_ITEMS - 1)
      : facilityItems;
  const remainingCount = facilityItems.length - (MAX_DEFAULT_ITEMS - 1);

  async function handleToggleFavourite(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      router.push(`/login?redirect=/hostels/${hostel.slug}`);
      return;
    }

    setSavingFav(true);
    try {
      const res = await fetch("/api/favourites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hostel_id: hostel.id,
          action: saved ? "remove" : "add",
        }),
      });
      if (res.ok) {
        setSaved((prev) => !prev);
      }
    } finally {
      setSavingFav(false);
    }
  }

  function renderPriorityIcon(iconKey: string) {
    const cls = "w-4 h-4 text-[#2352D8] shrink-0";
    switch (iconKey) {
      case "wifi":
        return <Wifi className={cls} strokeWidth={1.75} />;
      case "sun":
        return <Sun className={cls} strokeWidth={1.75} />;
      case "zap":
        return <Zap className={cls} strokeWidth={1.75} />;
      case "plug-zap":
        return <PlugZap className={cls} strokeWidth={1.75} />;
      case "utensils":
        return <Utensils className={cls} strokeWidth={1.75} />;
      case "flame":
        return <Flame className={cls} strokeWidth={1.75} />;
      case "snowflake":
        return <Snowflake className={cls} strokeWidth={1.75} />;
      default:
        return <FacilityIcon iconKey={iconKey} className={cls} />;
    }
  }

  const availabilityText =
    stats.availableSeats > 0
      ? `${stats.availableSeats} Seats Open`
      : stats.totalRooms === 0
        ? "Check Availability"
        : "Currently Full";

  const showGoldDot = stats.availableSeats > 0 || stats.totalRooms === 0;

  return (
    <article
      className={`group bg-[#FFFFFF] rounded-[18px] border overflow-hidden flex flex-col h-full transition-all duration-300 ${
        isCompared
          ? "border-[#2352D8] ring-2 ring-[#2352D8]/20 shadow-[0_14px_34px_rgba(35,82,216,0.14)]"
          : "border-[rgba(11,31,75,0.09)] shadow-[0_4px_20px_rgba(11,31,75,0.05)] hover:border-[#2352D8]/35 hover:shadow-[0_18px_40px_rgba(11,31,75,0.11)]"
      }`}
    >
      {/* Top Image Area */}
      <div className="relative aspect-[16/10] w-full bg-[#F7F9FC] overflow-hidden">
        <Link
          href={`/hostels/${hostel.slug}`}
          className="block w-full h-full"
          aria-label={`View ${hostel.name}`}
        >
          <Image
            src={coverUrl}
            alt={hostel.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized={isSvg}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Top-left: Favourite Heart Button */}
        <button
          type="button"
          onClick={handleToggleFavourite}
          disabled={savingFav}
          aria-label={saved ? `Remove ${hostel.name} from favourites` : `Save ${hostel.name} to favourites`}
          aria-pressed={saved}
          className="absolute top-3.5 left-3.5 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm border border-[rgba(11,31,75,0.08)] shadow-sm flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              saved ? "fill-[#F5B301] text-[#F5B301]" : "text-[#0B1F4B]"
            }`}
            strokeWidth={1.9}
          />
        </button>

        {/* Top-right: Availability Badge */}
        <div className="absolute top-3.5 right-3.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/95 backdrop-blur-sm border border-[rgba(11,31,75,0.08)] shadow-sm text-[#0B1F4B] tabular-nums">
            <span
              className={`w-2 h-2 rounded-full ${
                showGoldDot ? "bg-[#F5B301]" : "bg-[#0B1F4B]/40"
              }`}
              aria-hidden="true"
            />
            {availabilityText}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          {/* Header: Hostel Name, Location & Room Types */}
          <div className="space-y-2">
            {(hostel.verification_level === "verified" ||
              hostel.verification_level === "basic" ||
              hostel.is_sample) && (
              <div className="flex items-center justify-between gap-2">
                {hostel.verification_level === "verified" ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2352D8]">
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                    Verified Hostel
                  </span>
                ) : hostel.verification_level === "basic" ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2352D8]">
                    <Shield className="w-3.5 h-3.5" strokeWidth={2} />
                    Basic Check
                  </span>
                ) : null}

                {hostel.is_sample && (
                  <span className="px-2 py-0.5 rounded-md bg-[#F7F9FC] border border-[rgba(11,31,75,0.1)] text-[11px] font-mono text-[#64748B]">
                    Sample Data
                  </span>
                )}
              </div>
            )}

            <Link
              href={`/hostels/${hostel.slug}`}
              className="block text-xl font-bold tracking-[-0.02em] leading-snug text-[#0B1F4B] hover:text-[#2352D8] transition-colors duration-150 line-clamp-1"
            >
              {hostel.name}
            </Link>

            <p className="flex items-start gap-1.5 text-sm text-[#475569] font-medium leading-snug">
              <MapPin
                className="w-4 h-4 text-[#2352D8] shrink-0 mt-0.5"
                strokeWidth={1.9}
              />
              <span className="line-clamp-1">
                {!hostel.is_sample && hostel.address
                  ? hostel.address
                  : hostel.area}
              </span>
            </p>

            {stats.seaterTypes.length > 0 && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#0B1F4B]/80 tabular-nums pt-0.5">
                <BedDouble
                  className="w-4 h-4 text-[#2352D8] shrink-0"
                  strokeWidth={1.75}
                />
                <span className="line-clamp-1">
                  {stats.seaterTypes.map((s) => `${s}-Seater`).join(", ")}
                </span>
              </p>
            )}
          </div>

          {/* Facilities 2-Column Clean Icon Grid */}
          {facilityItems.length > 0 && (
            <div className="pt-3.5 border-t border-[rgba(11,31,75,0.08)] grid grid-cols-2 gap-x-3 gap-y-2.5">
              {visibleFacilities.map((fac) => (
                <div
                  key={fac.key}
                  className="flex items-center gap-2 min-w-0 text-[13px] font-medium text-[#0B1F4B]/85"
                >
                  {renderPriorityIcon(fac.iconKey)}
                  <span className="truncate">{fac.label}</span>
                </div>
              ))}

              {hasOverflow && !showAllFacilities && (
                <button
                  type="button"
                  onClick={() => setShowAllFacilities(true)}
                  title={facilityItems
                    .slice(MAX_DEFAULT_ITEMS - 1)
                    .map((f) => f.label)
                    .join(", ")}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2352D8] hover:text-[#0B1F4B] transition-colors text-left"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={2.25} />
                  <span>{remainingCount} More</span>
                </button>
              )}

              {hasOverflow && showAllFacilities && (
                <button
                  type="button"
                  onClick={() => setShowAllFacilities(false)}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#64748B] hover:text-[#0B1F4B] transition-colors text-left"
                >
                  <span>Show less</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Bottom Footer: Prominent Monthly Rent + Actions */}
        <div className="pt-4 border-t border-[rgba(11,31,75,0.08)] space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              {stats.minRent > 0 ? (
                <>
                  <span className="text-xs font-medium text-[#64748B] block mb-0.5">
                    {stats.maxRent > stats.minRent ? "Starting from" : "Monthly Rent"}
                  </span>
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="text-[22px] font-bold tracking-tight tabular-nums text-[#0B1F4B]">
                      Rs. {stats.minRent.toLocaleString()}
                    </span>
                    <span className="text-xs font-semibold text-[#2352D8]">
                      / Person / Month
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <span className="text-xs font-medium text-[#64748B] block mb-0.5">
                    Monthly rent
                  </span>
                  <span className="text-base font-bold text-[#0B1F4B]">
                    Contact for Price
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href={`/hostels/${hostel.slug}`}
              className="flex-1 h-10 px-4 rounded-xl bg-[#2352D8] hover:bg-[#0B1F4B] text-white text-sm font-semibold shadow-[0_6px_16px_rgba(35,82,216,0.22)] inline-flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.98]"
            >
              <span>View Details</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>

            {showCompare && onToggleCompare ? (
              <button
                type="button"
                disabled={compareDisabled && !isCompared}
                onClick={() => onToggleCompare(hostel.id)}
                aria-pressed={isCompared}
                className={`h-10 px-3.5 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.98] ${
                  isCompared
                    ? "bg-[#0B1F4B] border-[#0B1F4B] text-white"
                    : compareDisabled
                      ? "bg-[#F7F9FC] border-[rgba(11,31,75,0.08)] text-[#64748B] cursor-not-allowed"
                      : "bg-white border-[rgba(11,31,75,0.16)] text-[#0B1F4B] hover:border-[#2352D8] hover:text-[#2352D8]"
                }`}
              >
                {isCompared ? (
                  <>
                    <Check className="w-4 h-4 text-[#F5B301]" strokeWidth={2.25} />
                    <span>Selected</span>
                  </>
                ) : (
                  <>
                    <GitCompareArrows className="w-4 h-4" strokeWidth={1.75} />
                    <span>Compare</span>
                  </>
                )}
              </button>
            ) : (
              <Link
                href={`/compare?ids=${hostel.id}`}
                className="h-10 px-3.5 rounded-xl border border-[rgba(11,31,75,0.16)] bg-white hover:border-[#2352D8] hover:text-[#2352D8] text-[#0B1F4B] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all duration-150"
              >
                <GitCompareArrows className="w-4 h-4" strokeWidth={1.75} />
                <span>Compare</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
