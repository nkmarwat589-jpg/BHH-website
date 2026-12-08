"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  GitCompareArrows,
  RotateCcw,
} from "lucide-react";
import type { Facility, HostelWithRelations } from "@/types/database";
import { getHostelStats, POPULAR_BANNU_AREAS } from "@/lib/hostel-utils";
import { HostelCard } from "./HostelCard";

interface HostelsDirectoryClientProps {
  initialHostels: HostelWithRelations[];
  masterFacilities: Facility[];
  favouriteIds?: string[];
  isAuthenticated?: boolean;
  initialQuery?: string;
  initialArea?: string;
  initialSeater?: string;
  initialMaxRent?: string;
  initialFacility?: string;
}

type SortOption = "rent_asc" | "rent_desc" | "newest";

export function HostelsDirectoryClient({
  initialHostels,
  masterFacilities,
  favouriteIds = [],
  isAuthenticated = false,
  initialQuery = "",
  initialArea = "all",
  initialSeater = "all",
  initialMaxRent = "",
  initialFacility = "all",
}: HostelsDirectoryClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedArea, setSelectedArea] = useState(initialArea || "all");
  const [minRent, setMinRent] = useState("");
  const [maxRent, setMaxRent] = useState(initialMaxRent);
  const [seaterFilter, setSeaterFilter] = useState<string>(initialSeater || "all");
  const [attachedBathOnly, setAttachedBathOnly] = useState(false);
  const [seatsAvailableOnly, setSeatsAvailableOnly] = useState(false);
  const [wifiIncludedOnly, setWifiIncludedOnly] = useState(false);
  const [generatorOnly, setGeneratorOnly] = useState(initialFacility === "generator");
  const [messAvailableOnly, setMessAvailableOnly] = useState(initialFacility === "mess");
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [quickPowerMess, setQuickPowerMess] = useState({
    wifi: initialFacility === "wifi",
    solar: initialFacility === "solar",
    electricityBackup: false,
    messIncluded: false,
  });
  const [sortBy, setSortBy] = useState<SortOption>("rent_asc");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const areas = useMemo(() => {
    const set = new Set([
      ...POPULAR_BANNU_AREAS,
      ...initialHostels.map((h) => h.area).filter(Boolean),
    ]);
    return Array.from(set).sort();
  }, [initialHostels]);

  function logEvent(eventType: string, metadata: Record<string, unknown>) {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: eventType, metadata }),
    }).catch(() => {});
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    logEvent("search", { query: searchQuery });
  }

  function toggleFacility(id: string) {
    setSelectedFacilities((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      logEvent("filter_use", { facility_ids: next });
      return next;
    });
  }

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
    logEvent("compare_use", { hostel_ids: compareIds });
    router.push(`/compare?ids=${compareIds.join(",")}`);
  }

  function clearAllFilters() {
    setSearchQuery("");
    setSelectedArea("all");
    setMinRent("");
    setMaxRent("");
    setSeaterFilter("all");
    setAttachedBathOnly(false);
    setSeatsAvailableOnly(false);
    setWifiIncludedOnly(false);
    setGeneratorOnly(false);
    setMessAvailableOnly(false);
    setSelectedFacilities([]);
    setQuickPowerMess({
      wifi: false,
      solar: false,
      electricityBackup: false,
      messIncluded: false,
    });
  }

  const filteredHostels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minR = minRent ? Number(minRent) : null;
    const maxR = maxRent ? Number(maxRent) : null;

    const list = initialHostels.filter((h) => {
      const stats = getHostelStats(h);
      const util = h.hostel_utilities;
      const meal = h.meal_plans;

      if (q) {
        const hay = `${h.name} ${h.area} ${h.landmark} ${h.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (selectedArea !== "all" && !h.area.toLowerCase().includes(selectedArea.toLowerCase())) {
        return false;
      }

      if (minR !== null && stats.maxRent < minR) return false;
      if (maxR !== null && (stats.minRent === 0 || stats.minRent > maxR)) return false;

      if (seaterFilter !== "all") {
        if (seaterFilter === "4+") {
          if (!h.rooms.some((r) => r.seater_type >= 4)) return false;
        } else {
          const target = Number(seaterFilter);
          if (!h.rooms.some((r) => r.seater_type === target)) return false;
        }
      }

      if (attachedBathOnly && !stats.hasAttachedBath) return false;
      if (seatsAvailableOnly && stats.availableSeats <= 0) return false;
      if (wifiIncludedOnly && (!util?.wifi_available || !util?.wifi_included_in_rent)) {
        return false;
      }

      if (quickPowerMess.wifi && !util?.wifi_available) return false;
      if (quickPowerMess.solar && (!util || util.solar_level === "none")) return false;
      if (generatorOnly && !util?.has_generator) return false;
      if (messAvailableOnly && !meal?.mess_available) return false;
      if (
        quickPowerMess.electricityBackup &&
        (!util || (!util.has_ups && !util.has_generator && util.solar_level === "none"))
      ) {
        return false;
      }
      if (quickPowerMess.messIncluded && (!meal || meal.food_plan !== "included")) {
        return false;
      }

      if (selectedFacilities.length > 0) {
        const hostFacIds = new Set((h.facilities ?? []).map((f) => f.id));
        if (!selectedFacilities.every((fid) => hostFacIds.has(fid))) return false;
      }

      return true;
    });

    list.sort((a, b) => {
      const sampleDiff = Number(a.is_sample) - Number(b.is_sample);
      if (sampleDiff !== 0) return sampleDiff;
      if (sortBy === "rent_asc") {
        const aRent = getHostelStats(a).minRent || Number.MAX_SAFE_INTEGER;
        const bRent = getHostelStats(b).minRent || Number.MAX_SAFE_INTEGER;
        return aRent - bRent;
      }
      if (sortBy === "rent_desc") {
        return getHostelStats(b).minRent - getHostelStats(a).minRent;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return list;
  }, [
    initialHostels,
    searchQuery,
    selectedArea,
    minRent,
    maxRent,
    seaterFilter,
    attachedBathOnly,
    seatsAvailableOnly,
    wifiIncludedOnly,
    generatorOnly,
    messAvailableOnly,
    quickPowerMess,
    selectedFacilities,
    sortBy,
  ]);

  const selectedCompareHostels = initialHostels.filter((h) =>
    compareIds.includes(h.id)
  );

  const filterPanelContent = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-[#161B26]">Filters</h2>
        <button
          type="button"
          onClick={clearAllFilters}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#4A5262] hover:text-[#161B26] transition-colors duration-150"
        >
          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
          Clear all
        </button>
      </div>

      {/* Area */}
      <div className="space-y-1.5">
        <label htmlFor="filter-area" className="block text-xs font-medium text-[#4A5262]">
          Area in Bannu
        </label>
        <select
          id="filter-area"
          value={selectedArea}
          onChange={(e) => setSelectedArea(e.target.value)}
          className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3 text-sm text-[#161B26]"
        >
          <option value="all">All areas</option>
          {areas.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      {/* Rent Range */}
      <div className="space-y-1.5">
        <span className="block text-xs font-medium text-[#4A5262]">
          Monthly rent (PKR)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            step={500}
            placeholder="Min"
            aria-label="Minimum rent in PKR"
            value={minRent}
            onChange={(e) => setMinRent(e.target.value)}
            className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3 text-sm font-mono tabular-nums text-[#161B26]"
          />
          <input
            type="number"
            min={0}
            step={500}
            placeholder="Max"
            aria-label="Maximum rent in PKR"
            value={maxRent}
            onChange={(e) => setMaxRent(e.target.value)}
            className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3 text-sm font-mono tabular-nums text-[#161B26]"
          />
        </div>
      </div>

      {/* Seater Type */}
      <div className="space-y-2">
        <span className="block text-xs font-medium text-[#4A5262]">
          Seater type
        </span>
        <div className="flex flex-wrap gap-1.5">
          {[
            { value: "all", label: "Any" },
            { value: "1", label: "1-Seater" },
            { value: "2", label: "2-Seater" },
            { value: "3", label: "3-Seater" },
            { value: "4+", label: "4+ Seater" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSeaterFilter(opt.value)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors duration-150 ${
                seaterFilter === opt.value
                  ? "bg-[#0B1F4B] text-white border-[#0B1F4B]"
                  : "bg-[#F7F5F0] text-[#4A5262] border-[rgba(22,27,38,0.08)] hover:text-[#161B26]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Essential Toggles */}
      <div className="space-y-2.5 pt-3 border-t border-[rgba(22,27,38,0.08)]">
        <span className="block text-xs font-medium text-[#4A5262]">
          Room &amp; essentials
        </span>
        {[
          {
            label: "Seats available only",
            checked: seatsAvailableOnly,
            onChange: () => setSeatsAvailableOnly((v) => !v),
          },
          {
            label: "Attached bathroom",
            checked: attachedBathOnly,
            onChange: () => setAttachedBathOnly((v) => !v),
          },
          {
            label: "Wi-Fi included in rent",
            checked: wifiIncludedOnly,
            onChange: () => setWifiIncludedOnly((v) => !v),
          },
          {
            label: "Has Wi-Fi",
            checked: quickPowerMess.wifi,
            onChange: () =>
              setQuickPowerMess((p) => ({ ...p, wifi: !p.wifi })),
          },
          {
            label: "Solar power equipped",
            checked: quickPowerMess.solar,
            onChange: () =>
              setQuickPowerMess((p) => ({ ...p, solar: !p.solar })),
          },
          {
            label: "Electricity backup (UPS/Gen)",
            checked: quickPowerMess.electricityBackup,
            onChange: () =>
              setQuickPowerMess((p) => ({
                ...p,
                electricityBackup: !p.electricityBackup,
              })),
          },
          {
            label: "Food / Mess included",
            checked: quickPowerMess.messIncluded,
            onChange: () =>
              setQuickPowerMess((p) => ({
                ...p,
                messIncluded: !p.messIncluded,
              })),
          },
        ].map((item) => (
          <label
            key={item.label}
            className="flex items-center gap-2.5 text-sm text-[#4A5262] hover:text-[#161B26] cursor-pointer"
          >
            <input
              type="checkbox"
              checked={item.checked}
              onChange={item.onChange}
              className="w-4 h-4 rounded border-[rgba(22,27,38,0.2)] accent-[#0B1F4B]"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>

      {/* Master Facilities */}
      {masterFacilities.length > 0 && (
        <div className="space-y-2.5 pt-3 border-t border-[rgba(22,27,38,0.08)]">
          <span className="block text-xs font-medium text-[#4A5262]">
            Facilities
          </span>
          <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
            {masterFacilities.map((fac) => (
              <label
                key={fac.id}
                className="flex items-center gap-2.5 text-sm text-[#4A5262] hover:text-[#161B26] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedFacilities.includes(fac.id)}
                  onChange={() => toggleFacility(fac.id)}
                  className="w-4 h-4 rounded border-[rgba(22,27,38,0.2)] accent-[#0B1F4B]"
                />
                <span>{fac.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 pb-24">
      {/* Header + Search + Sort */}
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#161B26]">
            Student hostels in Bannu
          </h1>
          <p className="text-sm sm:text-base text-[#4A5262] mt-1">
            Compare rent, seaters, power backup, Wi-Fi, and weekly menus. Select 2 or 3 hostels to compare side by side.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="w-4 h-4 text-[#6E7687] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hostel name, area, or landmark"
              aria-label="Search hostels"
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white text-sm text-[#161B26] placeholder-[#6E7687]"
            />
          </form>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white text-sm font-medium text-[#161B26]"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
              Filters
            </button>

            <label htmlFor="sort-hostels" className="sr-only">
              Sort hostels
            </label>
            <select
              id="sort-hostels"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3.5 text-sm font-medium text-[#161B26]"
            >
              <option value="rent_asc">Rent: Low to high</option>
              <option value="rent_desc">Rent: High to low</option>
              <option value="newest">Newest listings</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid: Sidebar + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block card-surface p-5 sticky top-20">
          {filterPanelContent}
        </aside>

        {/* Mobile Filters Drawer */}
        {mobileFiltersOpen && (
          <div className="lg:hidden card-surface p-5">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-lg text-[#6E7687] hover:bg-[#EFECE4]"
                aria-label="Close filters"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            {filterPanelContent}
          </div>
        )}

        {/* Results Grid */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between text-sm text-[#4A5262]">
            <span>
              Showing <strong className="font-mono tabular-nums font-medium text-[#161B26]">{filteredHostels.length}</strong>{" "}
              {filteredHostels.length === 1 ? "hostel" : "hostels"}
            </span>
            <span className="text-xs text-[#6E7687]">
              Tick &ldquo;Add to compare&rdquo; on 2–3 cards
            </span>
          </div>

          {filteredHostels.length === 0 ? (
            <div className="card-surface p-10 text-center space-y-3">
              <p className="text-lg font-medium text-[#161B26]">
                No hostels match these filters
              </p>
              <p className="text-sm text-[#4A5262] max-w-md mx-auto">
                Adjust your rent range, clear facility filters, or search another area in Bannu.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-2 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white font-medium text-sm transition-colors duration-150"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredHostels.map((hostel) => (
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
          )}
        </div>
      </div>

      {/* Sticky Compare Bar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 inset-x-4 z-40 max-w-4xl mx-auto rounded-xl bg-[#0B1F4B] text-white p-3.5 shadow-[0_12px_32px_rgba(22,27,38,0.2)] border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <GitCompareArrows className="w-4 h-4 text-[#F5B301] shrink-0" strokeWidth={1.5} />
            <span className="text-sm font-medium font-mono tabular-nums">
              Compare ({compareIds.length}/3)
            </span>
            {selectedCompareHostels.map((h) => (
              <span
                key={h.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 text-xs font-medium"
              >
                <span className="max-w-[140px] truncate">{h.name}</span>
                <button
                  type="button"
                  onClick={() => toggleCompare(h.id)}
                  aria-label={`Remove ${h.name} from compare`}
                  className="text-white/70 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="px-3 py-2 rounded-lg text-xs font-medium text-white/75 hover:text-white"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={compareIds.length < 2}
              onClick={handleCompareNavigate}
              className="h-9 px-4 rounded-lg bg-[#F5B301] hover:bg-[#D99E00] disabled:opacity-50 disabled:cursor-not-allowed text-[#161B26] text-xs font-medium transition-colors duration-150"
            >
              {compareIds.length < 2
                ? "Select 1 more to compare"
                : "Compare side by side"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
