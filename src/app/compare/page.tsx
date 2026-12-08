import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CheckCircle2, Shield, AlertCircle } from "lucide-react";
import type { Metadata } from "next";
import { getHostelsByIds } from "@/lib/data/queries";
import {
  formatElectricityBill,
  formatFoodPlan,
  formatSeaterLabel,
  getCoverPhoto,
  getHostelStats,
  groupRoomsBySeater,
} from "@/lib/hostel-utils";

export const metadata: Metadata = {
  title: "Compare Hostels",
  description: "Side-by-side comparison of student hostels in Bannu City.",
};

export const dynamic = "force-dynamic";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const params = await searchParams;
  const ids = (params.ids ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  const hostels = await getHostelsByIds(ids);

  if (hostels.length < 2) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
        <AlertCircle className="w-8 h-8 text-[#6E7687] mx-auto" strokeWidth={1.5} />
        <h1 className="text-2xl font-medium text-[#161B26]">
          Select 2 to 3 hostels to compare
        </h1>
        <p className="text-[#4A5262] text-sm">
          Go to the Hostels page and tick &ldquo;Add to compare&rdquo; on 2 or 3 hostel cards to compare them side by side.
        </p>
        <Link
          href="/hostels"
          className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white font-medium text-sm transition-colors duration-150"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          Browse hostels
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/hostels"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A5262] hover:text-[#161B26] mb-2 transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            Back to hostels
          </Link>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#161B26]">
            Side-by-side hostel comparison
          </h1>
        </div>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full min-w-[680px] text-left border-collapse">
          <thead>
            <tr className="border-b border-[rgba(22,27,38,0.08)] bg-[#F7F5F0]">
              <th className="p-4 text-xs font-medium text-[#6E7687] w-44">
                Feature
              </th>
              {hostels.map((h) => {
                const cover = getCoverPhoto(h);
                return (
                  <th key={h.id} className="p-4 align-top font-normal">
                    <div className="space-y-2.5">
                      <div className="relative h-32 rounded-lg overflow-hidden bg-[#EFECE4] border border-[rgba(22,27,38,0.08)]">
                        <Image
                          src={cover}
                          alt={h.name}
                          fill
                          unoptimized={cover.endsWith(".svg")}
                          className="object-cover"
                        />
                      </div>
                      <Link
                        href={`/hostels/${h.slug}`}
                        className="block text-base font-semibold text-[#161B26] hover:text-[#2352D8] transition-colors duration-150"
                      >
                        {h.name}
                      </Link>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-[rgba(22,27,38,0.08)] text-sm">
            {/* Verification Badge */}
            <tr>
              <td className="p-4 font-medium text-[#161B26] bg-[#F7F5F0]/50">Verification</td>
              {hostels.map((h) => (
                <td key={h.id} className="p-4">
                  {h.verification_level === "verified" ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Verified
                    </span>
                  ) : h.verification_level === "basic" ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2352D8]">
                      <Shield className="w-3.5 h-3.5" strokeWidth={1.5} /> Basic check
                    </span>
                  ) : (
                    <span className="text-xs text-[#6E7687]">Unverified</span>
                  )}
                </td>
              ))}
            </tr>

            {/* Area */}
            <tr>
              <td className="p-4 font-medium text-[#161B26] bg-[#F7F5F0]/50">Area</td>
              {hostels.map((h) => (
                <td key={h.id} className="p-4 text-[#4A5262]">
                  {h.area}
                </td>
              ))}
            </tr>

            {/* Monthly Rent Range */}
            <tr>
              <td className="p-4 font-medium text-[#161B26] bg-[#F7F5F0]/50">Monthly rent</td>
              {hostels.map((h) => {
                const s = getHostelStats(h);
                return (
                  <td key={h.id} className="p-4 font-mono tabular-nums font-medium text-[#161B26]">
                    {s.minRent > 0
                      ? s.maxRent > s.minRent
                        ? `Rs. ${s.minRent.toLocaleString()} – Rs. ${s.maxRent.toLocaleString()}`
                        : `Rs. ${s.minRent.toLocaleString()}`
                      : "Contact hostel"}
                  </td>
                );
              })}
            </tr>

            {/* Seater Types */}
            <tr>
              <td className="p-4 font-medium text-[#161B26] bg-[#F7F5F0]/50">Seater types</td>
              {hostels.map((h) => {
                const s = getHostelStats(h);
                return (
                  <td key={h.id} className="p-4 text-[#4A5262]">
                    {s.seaterTypes.map(formatSeaterLabel).join(", ") || "—"}
                  </td>
                );
              })}
            </tr>

            {/* Rent Per Seat */}
            <tr>
              <td className="p-4 font-medium text-[#161B26] bg-[#F7F5F0]/50">Rent per seat</td>
              {hostels.map((h) => {
                const groups = groupRoomsBySeater(h.rooms);
                return (
                  <td key={h.id} className="p-4 space-y-1">
                    {groups.map((g) => (
                      <div key={g.seaterType} className="text-xs text-[#4A5262] font-mono tabular-nums">
                        <strong className="font-sans font-medium text-[#161B26]">
                          {formatSeaterLabel(g.seaterType)}:
                        </strong>{" "}
                        {g.minRent > 0 ? (
                          <>
                            Rs. {g.minRent.toLocaleString()}
                            {g.maxRent > g.minRent ? `–${g.maxRent.toLocaleString()}` : ""}
                          </>
                        ) : (
                          "Ask hostel"
                        )}
                      </div>
                    ))}
                  </td>
                );
              })}
            </tr>

            {/* Available Seats */}
            <tr>
              <td className="p-4 font-medium text-[#161B26] bg-[#F7F5F0]/50">Available seats</td>
              {hostels.map((h) => {
                const s = getHostelStats(h);
                return (
                  <td key={h.id} className="p-4">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-mono tabular-nums font-medium ${
                        s.availableSeats > 0
                          ? "text-[#15803D]"
                          : "text-[#DC2626]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          s.availableSeats > 0 ? "bg-[#15803D]" : "bg-[#DC2626]"
                        }`}
                        aria-hidden="true"
                      />
                      {s.availableSeats > 0
                        ? `${s.availableSeats} of ${s.totalSeats} seats open`
                        : "Full"}
                    </span>
                  </td>
                );
              })}
            </tr>

            {/* Attached Bathroom */}
            <tr>
              <td className="p-4 font-medium text-[#161B26] bg-[#F7F5F0]/50">Attached bathroom</td>
              {hostels.map((h) => {
                const s = getHostelStats(h);
                return (
                  <td key={h.id} className="p-4 text-[#4A5262]">
                    {s.hasAttachedBath ? "Yes (select rooms)" : "Shared washrooms"}
                  </td>
                );
              })}
            </tr>

            {/* Electricity */}
            <tr>
              <td className="p-4 font-medium text-[#161B26] bg-[#F7F5F0]/50">Electricity &amp; power</td>
              {hostels.map((h) => {
                const u = h.hostel_utilities;
                if (!u) return <td key={h.id} className="p-4">—</td>;
                return (
                  <td key={h.id} className="p-4 space-y-1 text-xs text-[#4A5262]">
                    <p className="font-medium text-[#161B26]">
                      {formatElectricityBill(u.electricity_bill_type, u.electricity_bill_amount)}
                    </p>
                    <p>
                      Solar: {u.solar_level === "none" ? "No" : `${u.solar_level}${u.solar_kw ? ` (${u.solar_kw} kW)` : ""}`}
                    </p>
                    <p>
                      Backup: {[u.has_ups ? "UPS" : null, u.has_generator ? "Generator" : null].filter(Boolean).join(" + ") || "None"}
                      {u.backup_hours_per_day > 0 ? ` (${u.backup_hours_per_day} hrs/day)` : ""}
                    </p>
                  </td>
                );
              })}
            </tr>

            {/* Wi-Fi */}
            <tr>
              <td className="p-4 font-medium text-[#161B26] bg-[#F7F5F0]/50">Wi-Fi</td>
              {hostels.map((h) => {
                const u = h.hostel_utilities;
                if (!u?.wifi_available) {
                  return <td key={h.id} className="p-4 text-[#6E7687]">Not available</td>;
                }
                return (
                  <td key={h.id} className="p-4 space-y-1 text-xs text-[#4A5262]">
                    <p className="font-medium text-[#161B26]">
                      {u.wifi_type} {u.wifi_speed_mbps ? `(${u.wifi_speed_mbps} Mbps)` : ""}
                    </p>
                    <p>Coverage: {u.wifi_coverage}</p>
                    <p>
                      {u.wifi_included_in_rent
                        ? "Included in rent"
                        : `Rs. ${u.wifi_extra_amount}/mo extra`}
                    </p>
                  </td>
                );
              })}
            </tr>

            {/* Food Plan */}
            <tr>
              <td className="p-4 font-medium text-[#161B26] bg-[#F7F5F0]/50">Food plan</td>
              {hostels.map((h) => {
                const m = h.meal_plans;
                if (!m) return <td key={h.id} className="p-4">—</td>;
                return (
                  <td key={h.id} className="p-4 space-y-1 text-xs text-[#4A5262]">
                    <p className="font-medium text-[#161B26]">
                      {formatFoodPlan(m.food_plan, m.monthly_mess_charge)}
                    </p>
                    {m.mess_available && <p>{m.meals_per_day} meals/day</p>}
                  </td>
                );
              })}
            </tr>

            {/* Facilities */}
            <tr>
              <td className="p-4 font-medium text-[#161B26] bg-[#F7F5F0]/50">Facilities</td>
              {hostels.map((h) => (
                <td key={h.id} className="p-4">
                  <div className="flex flex-wrap gap-1.5">
                    {(h.facilities ?? []).map((f) => (
                      <span
                        key={f.id}
                        className="px-2 py-0.5 rounded-md bg-[#F7F5F0] text-xs text-[#4A5262]"
                      >
                        {f.name}
                      </span>
                    ))}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
