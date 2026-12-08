"use client";

import React, { useState } from "react";
import { CheckCircle2, EyeOff, Trash2 } from "lucide-react";
import type { Report } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ToastBanner, type ToastMessage } from "@/components/Toast";

export interface ReportRow extends Report {
  hostel_name?: string;
}

export function AdminReportsClient({
  initialReports,
}: {
  initialReports: ReportRow[];
}) {
  const [reports, setReports] = useState(initialReports);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [unpublishTarget, setUnpublishTarget] = useState<ReportRow | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  async function updateReportStatus(
    id: string,
    status: "open" | "resolved" | "dismissed"
  ) {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("reports")
      .update({
        status,
        admin_note: notes[id] ?? "",
        resolved_at: status === "resolved" ? new Date().toISOString() : null,
      })
      .eq("id", id);

    if (error) {
      setToast({ type: "error", text: error.message });
    } else {
      setReports((p) =>
        p.map((r) => (r.id === id ? { ...r, status, admin_note: notes[id] ?? r.admin_note } : r))
      );
      setToast({ type: "success", text: `Report marked as ${status}.` });
    }
  }

  async function confirmUnpublish() {
    if (!unpublishTarget || !isSupabaseConfigured()) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("hostels")
      .update({ status: "draft" })
      .eq("id", unpublishTarget.hostel_id);

    if (error) {
      setToast({ type: "error", text: error.message });
    } else {
      await updateReportStatus(unpublishTarget.id, "resolved");
      setToast({
        type: "success",
        text: `Unpublished "${unpublishTarget.hostel_name || "hostel"}" and resolved report.`,
      });
    }
    setUnpublishTarget(null);
  }

  async function deleteReport(id: string) {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const { error } = await supabase.from("reports").delete().eq("id", id);
    if (!error) {
      setReports((p) => p.filter((r) => r.id !== id));
      setToast({ type: "success", text: "Report deleted." });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
          Listing reports (<span className="font-mono tabular-nums">{reports.length}</span>)
        </h1>
        <p className="text-sm text-[#4A5262]">
          Review student reports, unpublish misleading listings, or mark reports resolved.
        </p>
      </div>

      {reports.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-[#6E7687]">
          No reports submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r.id} className="card-surface p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-xs font-medium capitalize ${
                      r.status === "open"
                        ? "bg-[#FEF2F2] text-[#DC2626]"
                        : "bg-[#ECFDF5] text-[#15803D]"
                    }`}
                  >
                    {r.status}
                  </span>
                  <h2 className="text-base font-medium text-[#161B26] mt-1.5">
                    {r.hostel_name || r.hostel_id} — {r.reason}
                  </h2>
                  <p className="text-xs font-mono tabular-nums text-[#6E7687]">
                    {new Date(r.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateReportStatus(r.id, "resolved")}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#15803D] text-white text-xs font-medium"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Mark resolved
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnpublishTarget(r)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#DC2626] text-white text-xs font-medium"
                  >
                    <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} /> Unpublish listing
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteReport(r.id)}
                    aria-label="Delete report"
                    className="p-2 rounded-lg bg-[#F7F5F0] text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {r.details && <p className="text-sm text-[#4A5262]">{r.details}</p>}

              <input
                type="text"
                value={notes[r.id] ?? r.admin_note}
                onChange={(e) => setNotes((p) => ({ ...p, [r.id]: e.target.value }))}
                placeholder="Admin resolution note"
                className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-xs text-[#161B26]"
              />
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(unpublishTarget)}
        title="Unpublish Reported Listing?"
        description={`This will immediately hide "${unpublishTarget?.hostel_name}" from public listings and mark this report resolved.`}
        confirmLabel="Unpublish Listing"
        onConfirm={confirmUnpublish}
        onCancel={() => setUnpublishTarget(null)}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
