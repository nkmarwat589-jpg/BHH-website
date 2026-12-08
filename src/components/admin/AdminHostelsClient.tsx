"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Edit3,
  Copy,
  Trash2,
  Star,
  Globe,
  EyeOff,
  Search,
  ExternalLink,
} from "lucide-react";
import type { HostelWithRelations } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  hostelToWizardData,
  saveHostelFromWizard,
} from "@/lib/data/hostel-mutations";
import { getHostelStats } from "@/lib/hostel-utils";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ToastBanner, type ToastMessage } from "@/components/Toast";

interface AdminHostelsClientProps {
  initialHostels: HostelWithRelations[];
  adminUserId: string;
}

export function AdminHostelsClient({
  initialHostels,
  adminUserId,
}: AdminHostelsClientProps) {
  const router = useRouter();
  const [hostels, setHostels] = useState(initialHostels);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HostelWithRelations | null>(
    null
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const filtered = hostels.filter((h) => {
    if (statusFilter !== "all" && h.status !== statusFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return `${h.name} ${h.area}`.toLowerCase().includes(q);
    }
    return true;
  });

  async function togglePublish(h: HostelWithRelations) {
    if (!isSupabaseConfigured()) return;
    const nextStatus = h.status === "published" ? "draft" : "published";
    setBusyId(h.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("hostels")
        .update({ status: nextStatus })
        .eq("id", h.id);
      if (error) {
        setToast({ type: "error", text: error.message });
      } else {
        setHostels((prev) =>
          prev.map((item) =>
            item.id === h.id ? { ...item, status: nextStatus } : item
          )
        );
        setToast({
          type: "success",
          text:
            nextStatus === "published"
              ? `${h.name} is now published.`
              : `${h.name} moved to draft.`,
        });
      }
    } finally {
      setBusyId(null);
    }
  }

  async function toggleFeatured(h: HostelWithRelations) {
    if (!isSupabaseConfigured()) return;
    const nextFeatured = !h.is_featured;
    setBusyId(h.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("hostels")
        .update({ is_featured: nextFeatured })
        .eq("id", h.id);
      if (error) {
        setToast({ type: "error", text: error.message });
      } else {
        setHostels((prev) =>
          prev.map((item) =>
            item.id === h.id ? { ...item, is_featured: nextFeatured } : item
          )
        );
        setToast({
          type: "success",
          text: nextFeatured
            ? `${h.name} featured on Home page.`
            : `${h.name} removed from Featured.`,
        });
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDuplicate(h: HostelWithRelations) {
    if (!isSupabaseConfigured()) return;
    setBusyId(h.id);
    try {
      const supabase = createClient();
      const { data: fullData } = await supabase
        .from("hostels")
        .select(
          `
          *,
          hostel_photos (*),
          rooms (*),
          wardens (*),
          hostel_utilities (*),
          meal_plans (*),
          menu_items (*),
          hostel_rules (*),
          hostel_charges (*),
          nearby_places (*),
          hostel_facilities (facilities (*))
        `
        )
        .eq("id", h.id)
        .single();

      if (!fullData) {
        setToast({ type: "error", text: "Could not load hostel to duplicate." });
        return;
      }

      const wizardData = hostelToWizardData(fullData as unknown as HostelWithRelations);
      wizardData.id = undefined;
      wizardData.name = `${h.name} (Copy)`;
      wizardData.slug = `${h.slug}-copy-${Date.now().toString().slice(-4)}`;
      wizardData.status = "draft";
      wizardData.is_featured = false;

      await saveHostelFromWizard(supabase, wizardData, "admin", adminUserId);
      setToast({ type: "success", text: `Duplicated "${h.name}" as draft.` });
      router.refresh();
    } catch (e) {
      setToast({
        type: "error",
        text: e instanceof Error ? e.message : "Duplicate failed.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || !isSupabaseConfigured()) return;
    setBusyId(deleteTarget.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("hostels")
        .delete()
        .eq("id", deleteTarget.id);
      if (error) {
        setToast({ type: "error", text: error.message });
      } else {
        setHostels((prev) => prev.filter((item) => item.id !== deleteTarget.id));
        setToast({ type: "success", text: `Deleted "${deleteTarget.name}".` });
      }
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
            Manage hostels (<span className="font-mono tabular-nums">{hostels.length}</span>)
          </h1>
          <p className="text-sm text-[#4A5262]">
            Add, edit, duplicate, feature, publish, or delete hostel listings.
          </p>
        </div>

        <Link
          href="/admin/hostels/new"
          className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium transition-colors duration-150"
        >
          <Plus className="w-4 h-4 text-[#F5B301]" strokeWidth={1.5} />
          Add hostel
        </Link>
      </div>

      {/* Search + Status Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6E7687] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by hostel name or area"
            className="w-full h-9 pl-10 pr-4 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white text-sm text-[#161B26]"
          />
        </div>
        <select
          aria-label="Filter hostels by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3.5 text-sm font-medium text-[#161B26]"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="pending">Pending</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Hostels Table */}
      <div className="card-surface overflow-x-auto">
        <table className="w-full min-w-[760px] text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F7F5F0] border-b border-[rgba(22,27,38,0.08)] text-xs font-medium text-[#6E7687]">
              <th className="p-3.5">Hostel</th>
              <th className="p-3.5">Rent &amp; seats</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Verification</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(22,27,38,0.08)]">
            {filtered.map((h) => {
              const stats = getHostelStats(h);
              return (
                <tr key={h.id} className="hover:bg-[#F7F5F0]/50">
                  <td className="p-3.5">
                    <div className="font-medium text-[#161B26] flex items-center gap-2">
                      <span>{h.name}</span>
                      {h.is_sample && (
                        <span className="px-2 py-0.5 rounded-md bg-[#FDF5DB] text-[#9A6B00] text-xs font-mono">
                          Sample
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6E7687]">{h.area}</p>
                  </td>
                  <td className="p-3.5 text-xs">
                    <p className="font-mono tabular-nums font-medium text-[#161B26]">
                      From Rs. {stats.minRent.toLocaleString()}
                    </p>
                    <p className="font-mono tabular-nums text-[#6E7687]">
                      {stats.availableSeats}/{stats.totalSeats} seats open
                    </p>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-xs font-medium capitalize ${
                        h.status === "published"
                          ? "bg-[#ECFDF5] text-[#15803D]"
                          : h.status === "pending"
                          ? "bg-[#FDF5DB] text-[#9A6B00]"
                          : "bg-[#F7F5F0] text-[#4A5262]"
                      }`}
                    >
                      {h.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-xs font-medium capitalize text-[#4A5262]">
                    {h.verification_level}
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/hostels/${h.id}`}
                        className="p-2 rounded-lg bg-[#0B1F4B] text-white hover:bg-[#142C63]"
                        title="Edit Hostel"
                      >
                        <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </Link>
                      <button
                        type="button"
                        disabled={busyId === h.id}
                        onClick={() => togglePublish(h)}
                        className="p-2 rounded-lg bg-[#F7F5F0] hover:bg-[#EFECE4] text-[#161B26]"
                        title={h.status === "published" ? "Unpublish" : "Publish"}
                      >
                        {h.status === "published" ? (
                          <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                        ) : (
                          <Globe className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.5} />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === h.id}
                        onClick={() => toggleFeatured(h)}
                        className={`p-2 rounded-lg ${
                          h.is_featured
                            ? "bg-[#FDF5DB] text-[#9A6B00]"
                            : "bg-[#F7F5F0] text-[#6E7687] hover:bg-[#EFECE4]"
                        }`}
                        title="Toggle Featured on Home"
                      >
                        <Star className={`w-3.5 h-3.5 ${h.is_featured ? "fill-[#F5B301]" : ""}`} strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === h.id}
                        onClick={() => handleDuplicate(h)}
                        className="p-2 rounded-lg bg-[#F7F5F0] hover:bg-[#EFECE4] text-[#4A5262]"
                        title="Duplicate Hostel"
                      >
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                      {h.status === "published" && (
                        <Link
                          href={`/hostels/${h.slug}`}
                          target="_blank"
                          className="p-2 rounded-lg bg-[#F7F5F0] hover:bg-[#EFECE4] text-[#2352D8]"
                          title="View Public Page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </Link>
                      )}
                      <button
                        type="button"
                        disabled={busyId === h.id}
                        onClick={() => setDeleteTarget(h)}
                        className="p-2 rounded-lg bg-[#FEF2F2] hover:bg-red-100 text-[#DC2626]"
                        title="Delete Hostel"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Hostel?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"? All rooms, photos, wardens, and weekly menu items for this hostel will be removed.`}
        confirmLabel="Yes, Delete Hostel"
        loading={busyId !== null}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
