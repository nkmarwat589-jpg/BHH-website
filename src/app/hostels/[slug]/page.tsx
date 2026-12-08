import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  MapPin,
  CheckCircle2,
  Shield,
  Wifi,
  Sun,
  Zap,
  BatteryCharging,
  Utensils,
  BedDouble,
  Bath,
  Wind,
  ShieldAlert,
  Banknote,
  ExternalLink,
  Droplets,
  Flame,
  Navigation,
  AlertTriangle,
} from "lucide-react";
import {
  getCurrentProfile,
  getHostelBySlug,
  getPublishedHostels,
  getUserFavouriteIds,
} from "@/lib/data/queries";
import {
  formatElectricityBill,
  formatSeaterLabel,
  getCoverPhoto,
  getHostelStats,
  groupRoomsBySeater,
} from "@/lib/hostel-utils";
import { PhotoGallery } from "@/components/detail/PhotoGallery";
import { WeeklyMenuViewer } from "@/components/detail/WeeklyMenuViewer";
import { WardenContactSection } from "@/components/detail/WardenContactSection";
import { FavouriteButton } from "@/components/detail/FavouriteButton";
import { ReportListingButton } from "@/components/detail/ReportListingButton";
import { HostelViewTracker } from "@/components/detail/HostelViewTracker";
import { FacilityIcon } from "@/components/FacilityIcon";
import { HostelCard } from "@/components/HostelCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hostel = await getHostelBySlug(slug, false);
  if (!hostel) return { title: "Hostel Not Found" };
  const cover = getCoverPhoto(hostel);
  return {
    title: `${hostel.name} — ${hostel.area}`,
    description: hostel.description.slice(0, 155),
    openGraph: {
      title: `${hostel.name} | Bannu Hostel Hub`,
      description: hostel.description.slice(0, 155),
      images: [{ url: cover }],
    },
  };
}

export default async function HostelDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await getCurrentProfile();
  const isAuthenticated = Boolean(profile);

  const hostel = await getHostelBySlug(slug, isAuthenticated);
  if (!hostel) notFound();

  const [allPublished, favIds] = await Promise.all([
    getPublishedHostels(),
    getUserFavouriteIds(profile?.id),
  ]);

  const stats = getHostelStats(hostel);
  const seaterGroups = groupRoomsBySeater(hostel.rooms);
  const util = hostel.hostel_utilities;
  const meal = hostel.meal_plans;
  const rules = hostel.hostel_rules;
  const charges = hostel.hostel_charges;
  const isSaved = favIds.includes(hostel.id);

  const similarHostels = allPublished
    .filter((h) => h.id !== hostel.id)
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hostel",
    name: hostel.name,
    description: hostel.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: hostel.address,
      addressLocality: "Bannu",
      addressRegion: "Khyber Pakhtunkhwa",
      addressCountry: "PK",
    },
    priceRange:
      stats.minRent > 0 ? `PKR ${stats.minRent} - ${stats.maxRent}` : "Contact for Rent",
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <HostelViewTracker hostelId={hostel.id} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Breadcrumb + Sample Note */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6E7687]">
        <div className="flex items-center gap-2">
          <Link href="/" className="hover:text-[#161B26] font-medium transition-colors duration-150">
            Home
          </Link>
          <span>/</span>
          <Link href="/hostels" className="hover:text-[#161B26] font-medium transition-colors duration-150">
            Hostels
          </Link>
          <span>/</span>
          <span className="text-[#161B26] font-medium truncate max-w-[240px]">
            {hostel.name}
          </span>
        </div>
        {hostel.is_sample && (
          <span className="font-mono text-xs text-[#9A6B00] bg-[#FDF5DB] px-2.5 py-1 rounded-md">
            Sample listing — editable in admin panel
          </span>
        )}
      </div>

      {/* Title Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl sm:text-4xl font-medium tracking-[-0.02em] text-[#161B26]">
            {hostel.name}
          </h1>
          {hostel.verification_level === "verified" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#ECFDF5] text-[#15803D]">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Verified hostel
            </span>
          )}
          {hostel.verification_level === "basic" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white border border-[rgba(22,27,38,0.1)] text-[#2352D8]">
              <Shield className="w-3.5 h-3.5" strokeWidth={1.5} /> Basic check
            </span>
          )}
        </div>
        <p className="flex items-center gap-1.5 text-sm text-[#4A5262]">
          <MapPin className="w-4 h-4 text-[#6E7687] shrink-0" strokeWidth={1.5} />
          <span>
            {hostel.address.toLowerCase().includes(hostel.area.toLowerCase())
              ? hostel.address
              : `${hostel.area} · ${hostel.address}`}
          </span>
        </p>
      </div>

      {/* 1. PHOTO GALLERY WITH LIGHTBOX */}
      <PhotoGallery photos={hostel.hostel_photos} hostelName={hostel.name} />

      {/* 2. SUMMARY BAR */}
      <section
        aria-label="Hostel Summary"
        className="card-surface p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
      >
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <span className="text-xs text-[#6E7687] block">
              {stats.minRent > 0
                ? stats.maxRent > stats.minRent
                  ? "Monthly rent from"
                  : "Monthly rent"
                : "Monthly rent"}
            </span>
            {stats.minRent > 0 ? (
              <>
                <span className="text-2xl font-bold font-mono tabular-nums text-[#0B1F4B]">
                  Rs. {stats.minRent.toLocaleString()}
                </span>
                <span className="text-xs font-semibold text-[#2352D8]">
                  {" "}
                  / Person / Month
                </span>
              </>
            ) : (
              <span className="text-lg font-medium text-[#161B26]">
                Contact hostel
              </span>
            )}
          </div>

          <div className="h-10 w-px bg-[rgba(22,27,38,0.08)] hidden sm:block" />

          <div>
            <span className="text-xs text-[#6E7687] block">
              Seat availability
            </span>
            <span
              className={`inline-flex items-center gap-1.5 mt-0.5 text-sm font-mono tabular-nums font-medium ${
                stats.availableSeats > 0 ? "text-[#15803D]" : "text-[#DC2626]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  stats.availableSeats > 0 ? "bg-[#15803D]" : "bg-[#DC2626]"
                }`}
                aria-hidden="true"
              />
              {stats.availableSeats > 0
                ? `${stats.availableSeats} of ${stats.totalSeats} seats open`
                : "Currently full"}
            </span>
          </div>
        </div>

        {/* Quick Icons: Wi-Fi / Electricity / Solar / Food */}
        <div className="flex flex-wrap gap-2 text-xs font-medium text-[#4A5262]">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F7F5F0]">
            <Wifi className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} />
            {util?.wifi_available ? "Wi-Fi available" : "No Wi-Fi"}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F7F5F0]">
            <Zap className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} />
            {util?.electricity_bill_type === "included"
              ? "Electricity included"
              : "Electricity extra"}
          </span>
          {util && util.solar_level !== "none" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F7F5F0]">
              <Sun className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} />
              {util.solar_level === "full" ? "Full solar" : "Partial solar"}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F7F5F0]">
            <Utensils className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} />
            {meal?.mess_available
              ? meal.food_plan === "included"
                ? "Food / Mess: Included"
                : "Food / Mess available"
              : "No mess"}
          </span>
        </div>
      </section>

      {hostel.description && (
        <p className="text-sm sm:text-base text-[#4A5262] leading-relaxed card-surface p-5">
          {hostel.description}
        </p>
      )}

      {/* Honest Verification Disclaimer */}
      <div className="rounded-xl bg-[#FDF5DB]/70 border border-[#F5B301]/30 px-5 py-3.5 flex items-center gap-3 text-sm text-[#161B26]">
        <AlertTriangle className="w-4 h-4 text-[#9A6B00] shrink-0" strokeWidth={1.5} />
        <span>
          We verify what we can, but always visit and confirm details before paying.
        </span>
      </div>

      {/* 3. ROOMS AND SEATERS */}
      <section aria-labelledby="rooms-heading" className="card-surface p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2
            id="rooms-heading"
            className="text-xl font-semibold text-[#161B26] flex items-center gap-2"
          >
            <BedDouble className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
            Rooms &amp; seaters
          </h2>
          <p className="text-xs font-mono tabular-nums text-[#4A5262]">
            {stats.totalRooms} rooms · {stats.totalSeats} total beds ·{" "}
            <strong className="font-medium text-[#15803D]">{stats.availableSeats} open</strong>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {seaterGroups.map((group) => {
            const sampleFurniture = group.rooms[0]?.furniture;
            const furnitureItems = sampleFurniture
              ? [
                  sampleFurniture.bed && "Bed",
                  sampleFurniture.mattress && "Mattress",
                  sampleFurniture.cupboard && "Cupboard/Locker",
                  sampleFurniture.study_table && "Study Table",
                  sampleFurniture.chair && "Chair",
                  sampleFurniture.shelf && "Shelf",
                ].filter(Boolean)
              : [];

            return (
              <div
                key={group.seaterType}
                className="p-4 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-medium text-[#161B26]">
                      {formatSeaterLabel(group.seaterType)} room
                    </h3>
                    <span
                      className={`font-mono tabular-nums text-xs font-medium ${
                        group.availableBeds > 0
                          ? "text-[#15803D]"
                          : "text-[#DC2626]"
                      }`}
                    >
                      {group.availableBeds > 0
                        ? `${group.availableBeds} open`
                        : "Full"}
                    </span>
                  </div>

                  {group.minRent > 0 ? (
                    <p className="text-lg font-medium font-mono tabular-nums text-[#161B26]">
                      Rs. {group.minRent.toLocaleString()}
                      {group.maxRent > group.minRent
                        ? ` – ${group.maxRent.toLocaleString()}`
                        : ""}
                      <span className="font-sans text-xs font-normal text-[#6E7687]">
                        {" "}
                        / Person / Month
                      </span>
                    </p>
                  ) : (
                    <p className="text-sm font-medium text-[#4A5262]">
                      Contact hostel for monthly rent
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3 text-xs text-[#4A5262]">
                    <span className="inline-flex items-center gap-1.5">
                      <Bath className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} />
                      {group.hasAttachedBath && group.hasSharedBath
                        ? "Attached & shared bath"
                        : group.hasAttachedBath
                        ? "Attached bath"
                        : "Shared bath"}
                    </span>
                    {group.rooms[0]?.cooling_heating && (
                      <span className="inline-flex items-center gap-1.5">
                        <Wind className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} />
                        {group.rooms[0].cooling_heating}
                      </span>
                    )}
                  </div>
                </div>

                {furnitureItems.length > 0 && (
                  <div className="pt-2.5 border-t border-[rgba(22,27,38,0.08)] flex flex-wrap gap-1.5">
                    {furnitureItems.map((item) => (
                      <span
                        key={String(item)}
                        className="px-2 py-0.5 rounded-md bg-white border border-[rgba(22,27,38,0.08)] text-xs text-[#4A5262]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. ELECTRICITY AND POWER + 5. WI-FI */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 4. Electricity and Power */}
        <section aria-labelledby="electricity-heading" className="card-surface p-6 space-y-4">
          <h2
            id="electricity-heading"
            className="text-xl font-semibold text-[#161B26] flex items-center gap-2"
          >
            <Zap className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
            Electricity &amp; power
          </h2>

          {util ? (
            <div className="space-y-3 text-sm text-[#4A5262]">
              <div className="p-3 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] font-medium text-[#161B26]">
                {formatElectricityBill(
                  util.electricity_bill_type,
                  util.electricity_bill_amount
                )}
              </div>

              <ul className="space-y-2">
                <li className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
                  <span>Main supply: {util.main_supply}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
                  <span>
                    Solar:{" "}
                    {util.solar_level === "none"
                      ? "Not installed"
                      : `${util.solar_level === "full" ? "Full" : "Partial"}${
                          util.solar_kw ? ` (${util.solar_kw} kW)` : ""
                        }`}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <BatteryCharging className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
                  <span>
                    Backup:{" "}
                    {[
                      util.has_ups ? "UPS / Battery" : null,
                      util.has_generator ? "Generator" : null,
                    ]
                      .filter(Boolean)
                      .join(" + ") || "None"}
                    {util.backup_hours_per_day > 0
                      ? ` (${util.backup_hours_per_day} hrs/day)`
                      : ""}
                  </span>
                </li>
              </ul>

              {util.backup_supports.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-xs text-[#6E7687] mr-1">
                    Backup powers:
                  </span>
                  {util.backup_supports.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-md bg-[#F7F5F0] text-xs text-[#4A5262]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}

              {util.extra_ac_heater_note && (
                <p className="text-xs text-[#6E7687] pt-1">
                  Note: {util.extra_ac_heater_note}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-[#6E7687]">Power details not added yet.</p>
          )}
        </section>

        {/* 5. Wi-Fi */}
        <section aria-labelledby="wifi-heading" className="card-surface p-6 space-y-4">
          <h2
            id="wifi-heading"
            className="text-xl font-semibold text-[#161B26] flex items-center gap-2"
          >
            <Wifi className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
            Wi-Fi &amp; internet
          </h2>

          {util?.wifi_available ? (
            <div className="space-y-3 text-sm text-[#4A5262]">
              <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#15803D]/20 font-medium text-[#14532D]">
                {util.wifi_included_in_rent
                  ? "Wi-Fi included in monthly rent"
                  : `Wi-Fi extra: Rs. ${util.wifi_extra_amount.toLocaleString()} / month`}
              </div>

              <ul className="space-y-2">
                <li>
                  <strong className="font-medium text-[#161B26]">Connection:</strong> {util.wifi_type}
                  {util.wifi_provider ? ` (${util.wifi_provider})` : ""}
                </li>
                {util.wifi_speed_mbps && (
                  <li>
                    <strong className="font-medium text-[#161B26]">Speed:</strong> Up to{" "}
                    <span className="font-mono tabular-nums">{util.wifi_speed_mbps}</span> Mbps
                  </li>
                )}
                <li>
                  <strong className="font-medium text-[#161B26]">Coverage:</strong> {util.wifi_coverage}
                </li>
              </ul>

              {util.wifi_quality_note && (
                <p className="text-xs text-[#4A5262] bg-[#F7F5F0] p-3 rounded-xl border border-[rgba(22,27,38,0.08)]">
                  {util.wifi_quality_note}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-[#6E7687]">
              Wi-Fi internet is not available at this hostel.
            </p>
          )}
        </section>
      </div>

      {/* 6. FOOD AND WEEKLY MENU */}
      <WeeklyMenuViewer mealPlan={meal} menuItems={hostel.menu_items ?? []} />

      {/* 7. FACILITIES (including Water & Washrooms) */}
      <section aria-labelledby="facilities-heading" className="card-surface p-6 space-y-5">
        <h2 id="facilities-heading" className="text-xl font-semibold text-[#161B26]">
          Facilities, water &amp; washrooms
        </h2>

        {(hostel.facilities ?? []).length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {(hostel.facilities ?? []).map((fac) => (
              <div
                key={fac.id}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] text-sm font-medium text-[#161B26]"
              >
                <FacilityIcon iconKey={fac.icon_key} className="w-4 h-4 text-[#6E7687] shrink-0" />
                <span className="truncate">{fac.name}</span>
              </div>
            ))}
          </div>
        )}

        {util && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[rgba(22,27,38,0.08)] text-sm">
            <div className="flex items-start gap-2.5">
              <Droplets className="w-4 h-4 text-[#6E7687] mt-0.5 shrink-0" strokeWidth={1.5} />
              <div>
                <p className="font-medium text-[#161B26]">Cold &amp; drinking water</p>
                <p className="text-xs text-[#4A5262]">
                  {util.filtered_water ? "Cold & filtered water available" : "Tap water"} ·{" "}
                  {util.water_24_7 ? "24/7 water supply" : "Scheduled water supply"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Flame className="w-4 h-4 text-[#6E7687] mt-0.5 shrink-0" strokeWidth={1.5} />
              <div>
                <p className="font-medium text-[#161B26]">Hot water / geyser</p>
                <p className="text-xs text-[#4A5262]">
                  {util.hot_water_geyser ? "Hot water available" : "Not available"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Bath className="w-4 h-4 text-[#6E7687] mt-0.5 shrink-0" strokeWidth={1.5} />
              <div>
                <p className="font-medium text-[#161B26]">Washrooms</p>
                <p className="text-xs text-[#4A5262]">
                  {util.washroom_type}
                  {util.washroom_count > 0 ? ` (${util.washroom_count} total)` : ""} ·{" "}
                  {util.washroom_cleaning_schedule}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 8. RULES + 9. CHARGES AND PAYMENT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 8. Rules */}
        <section aria-labelledby="rules-heading" className="card-surface p-6 space-y-4">
          <h2
            id="rules-heading"
            className="text-xl font-semibold text-[#161B26] flex items-center gap-2"
          >
            <ShieldAlert className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
            Hostel rules
          </h2>

          {rules ? (
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4 py-2 border-b border-[rgba(22,27,38,0.08)]">
                <dt className="text-[#6E7687]">Curfew / gate closing</dt>
                <dd className="font-mono tabular-nums font-medium text-[#161B26] text-right">
                  {rules.curfew_time} / {rules.gate_closing_time}
                </dd>
              </div>
              <div className="py-2 border-b border-[rgba(22,27,38,0.08)]">
                <dt className="text-[#6E7687]">Visitors policy</dt>
                <dd className="text-[#161B26] mt-0.5">{rules.visitors_policy}</dd>
              </div>
              <div className="py-2 border-b border-[rgba(22,27,38,0.08)]">
                <dt className="text-[#6E7687]">Smoking policy</dt>
                <dd className="text-[#161B26] mt-0.5">{rules.smoking_policy}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2 border-b border-[rgba(22,27,38,0.08)]">
                <dt className="text-[#6E7687]">Quiet hours</dt>
                <dd className="font-mono tabular-nums text-[#161B26] text-right">{rules.quiet_hours}</dd>
              </div>
              <div className="py-2">
                <dt className="text-[#6E7687]">ID requirement</dt>
                <dd className="text-[#161B26] mt-0.5">{rules.id_requirement}</dd>
              </div>
              {rules.extra_rules && rules.extra_rules.length > 0 && (
                <ul className="pt-2 space-y-1 text-xs text-[#4A5262] list-disc pl-5">
                  {rules.extra_rules.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              )}
            </dl>
          ) : (
            <p className="text-sm text-[#6E7687]">Ask warden for hostel rules.</p>
          )}
        </section>

        {/* 9. Charges and Payment */}
        <section
          aria-labelledby="charges-heading"
          className="card-surface p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="charges-heading"
              className="text-xl font-semibold text-[#161B26] flex items-center gap-2"
            >
              <Banknote className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
              Charges &amp; payment
            </h2>
            <span className="px-2.5 py-1 rounded-md bg-[#ECFDF5] text-[#15803D] text-xs font-medium">
              No hidden charges
            </span>
          </div>

          {charges ? (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)]">
                  <span className="text-xs text-[#6E7687] block">Advance rent</span>
                  <strong className="font-mono tabular-nums font-medium text-[#161B26]">
                    {charges.advance_months} month(s)
                  </strong>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)]">
                  <span className="text-xs text-[#6E7687] block">Security deposit</span>
                  <strong className="font-mono tabular-nums font-medium text-[#161B26]">
                    Rs. {charges.security_deposit.toLocaleString()}
                  </strong>
                </div>
              </div>

              <p className="text-xs text-[#4A5262]">
                <strong className="font-medium text-[#161B26]">Monthly due date:</strong> {charges.monthly_due_date}
              </p>
              <p className="text-xs text-[#4A5262]">
                <strong className="font-medium text-[#161B26]">Refund policy:</strong> {charges.refund_policy}
              </p>

              {charges.extra_charges && charges.extra_charges.length > 0 && (
                <div className="pt-3 border-t border-[rgba(22,27,38,0.08)] space-y-1.5">
                  <span className="text-xs font-medium text-[#6E7687]">
                    Declared extra charges
                  </span>
                  {charges.extra_charges.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs text-[#4A5262]">
                      <span>{item.name}</span>
                      <strong className="font-mono tabular-nums font-medium text-[#161B26]">
                        Rs. {Number(item.amount).toLocaleString()}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-[#6E7687]">Payment terms not specified yet.</p>
          )}
        </section>
      </div>

      {/* 10. LOCATION AND NEARBY */}
      <section aria-labelledby="location-heading" className="card-surface p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              id="location-heading"
              className="text-xl font-semibold text-[#161B26] flex items-center gap-2"
            >
              <Navigation className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
              Location &amp; nearby places
            </h2>
            <p className="text-sm text-[#4A5262] mt-1">
              {hostel.address} {hostel.landmark ? `· Landmark: ${hostel.landmark}` : ""}
            </p>
          </div>

          {hostel.google_maps_url && (
            <a
              href={hostel.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium shrink-0 transition-colors duration-150"
            >
              Open in Google Maps
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </a>
          )}
        </div>

        {(hostel.nearby_places ?? []).length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(hostel.nearby_places ?? []).map((place) => (
              <div
                key={place.id}
                className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] flex items-center justify-between gap-3"
              >
                <div>
                  <span className="text-xs text-[#6E7687] capitalize">
                    {place.place_type.replace("_", " ")}
                  </span>
                  <p className="text-sm font-medium text-[#161B26]">{place.name}</p>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded-md bg-white border border-[rgba(22,27,38,0.08)] text-xs font-mono tabular-nums text-[#4A5262]">
                  {place.distance_time} {place.transport_mode}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 11. WARDEN / CONTACT (after login) */}
      <WardenContactSection
        hostelId={hostel.id}
        hostelName={hostel.name}
        hostelSlug={hostel.slug}
        isAuthenticated={isAuthenticated}
        wardens={hostel.wardens ?? []}
        wardensPublic={hostel.wardens_public ?? []}
      />

      {/* 12. SAVE TO FAVOURITES + 13. REPORT THIS LISTING */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 card-surface">
        <FavouriteButton
          hostelId={hostel.id}
          hostelSlug={hostel.slug}
          initialSaved={isSaved}
          isAuthenticated={isAuthenticated}
        />

        <ReportListingButton hostelId={hostel.id} hostelName={hostel.name} />
      </div>

      {/* 14. SIMILAR HOSTELS */}
      {similarHostels.length > 0 && (
        <section aria-labelledby="similar-heading" className="space-y-5 pt-4">
          <h2 id="similar-heading" className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
            Similar hostels in Bannu
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarHostels.map((sim) => (
              <HostelCard key={sim.id} hostel={sim} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
