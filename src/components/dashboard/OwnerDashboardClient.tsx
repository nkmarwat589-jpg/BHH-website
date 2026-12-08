import React from "react";
import Link from "next/link";
import { Plus, Edit3, Eye, PhoneCall, MessageCircle, Clock, CheckCircle2, AlertTriangle } from "lucide-react";
import type { Hostel, Profile } from "@/types/database";

export interface OwnerHostelStatRow {
  hostel: Hostel;
  views: number;
  calls: number;
  whatsapps: number;
}

export function OwnerDashboardClient({
  profile,
  rows,
}: {
  profile: Profile;
  rows: OwnerHostelStatRow[];
}) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#161B26]">
            Hostel owner dashboard
          </h1>
          <p className="text-sm text-[#4A5262] mt-1">
            Manage listings, rooms, weekly menus, and contact clicks for <strong className="font-medium text-[#161B26]">{profile.full_name || profile.email}</strong>
          </p>
        </div>

        <Link
          href="/dashboard/owner/hostels/new"
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white font-medium text-sm transition-colors duration-150"
        >
          <Plus className="w-4 h-4 text-[#F5B301]" strokeWidth={1.5} />
          Submit new hostel
        </Link>
      </div>

      {!profile.owner_approved && (
        <div className="p-4 rounded-xl bg-[#FDF5DB]/70 border border-[#F5B301]/30 text-[#161B26] text-xs sm:text-sm flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-[#9A6B00] shrink-0 mt-0.5" strokeWidth={1.5} />
          <span>
            New hostel submissions are reviewed by our admin team (status:{" "}
            <strong className="font-medium">Pending approval</strong>) before going live to students.
          </span>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="card-surface p-10 text-center space-y-3">
          <h2 className="text-lg font-medium text-[#161B26]">
            No hostels listed yet
          </h2>
          <p className="text-sm text-[#4A5262] max-w-md mx-auto">
            Add hostel details, room availability, power &amp; Wi-Fi info, and your weekly menu so students in Bannu can find you.
          </p>
          <Link
            href="/dashboard/owner/hostels/new"
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0B1F4B] text-white font-medium text-sm"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} /> List your first hostel
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rows.map(({ hostel, views, calls, whatsapps }) => (
            <div key={hostel.id} className="card-surface p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#161B26]">
                    {hostel.name}
                  </h2>
                  <p className="text-xs text-[#6E7687]">{hostel.area}</p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium capitalize ${
                    hostel.status === "published"
                      ? "bg-[#ECFDF5] text-[#15803D]"
                      : hostel.status === "pending"
                      ? "bg-[#FDF5DB] text-[#9A6B00]"
                      : "bg-[#F7F5F0] text-[#4A5262]"
                  }`}
                >
                  {hostel.status === "published" ? (
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  ) : (
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                  )}
                  {hostel.status}
                </span>
              </div>

              {hostel.rejection_note && (
                <p className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-xs text-[#7F1D1D]">
                  <strong className="font-medium">Admin note:</strong> {hostel.rejection_note}
                </p>
              )}

              {/* Contact-Click Analytics */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)]">
                  <Eye className="w-4 h-4 text-[#6E7687] mx-auto mb-1" strokeWidth={1.5} />
                  <span className="block text-base font-medium font-mono tabular-nums text-[#161B26]">
                    {views}
                  </span>
                  <span className="text-xs text-[#6E7687]">Views</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)]">
                  <PhoneCall className="w-4 h-4 text-[#6E7687] mx-auto mb-1" strokeWidth={1.5} />
                  <span className="block text-base font-medium font-mono tabular-nums text-[#161B26]">
                    {calls}
                  </span>
                  <span className="text-xs text-[#6E7687]">Call clicks</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)]">
                  <MessageCircle className="w-4 h-4 text-[#6E7687] mx-auto mb-1" strokeWidth={1.5} />
                  <span className="block text-base font-medium font-mono tabular-nums text-[#161B26]">
                    {whatsapps}
                  </span>
                  <span className="text-xs text-[#6E7687]">WhatsApp</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[rgba(22,27,38,0.08)]">
                <Link
                  href={`/dashboard/owner/hostels/${hostel.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium transition-colors duration-150"
                >
                  <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Edit listing
                </Link>
                {hostel.status === "published" && (
                  <Link
                    href={`/hostels/${hostel.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg border border-[rgba(22,27,38,0.14)] text-xs font-medium text-[#161B26] hover:bg-[#F7F5F0] transition-colors duration-150"
                  >
                    View live
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
