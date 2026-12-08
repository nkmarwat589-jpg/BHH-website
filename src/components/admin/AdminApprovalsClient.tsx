"use client";

import React, { useState } from "react";
import { CheckCircle2, XCircle, ShieldCheck, Lock, Save } from "lucide-react";
import type { Hostel, PrivateVerification, VerificationLevel } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { ToastBanner, type ToastMessage } from "@/components/Toast";

interface AdminApprovalsClientProps {
  initialHostels: Hostel[];
  initialVerifications: PrivateVerification[];
}

export function AdminApprovalsClient({
  initialHostels,
  initialVerifications,
}: AdminApprovalsClientProps) {
  const [hostels, setHostels] = useState(initialHostels);
  const [verifications, setVerifications] = useState(initialVerifications);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [selectedHostelId, setSelectedHostelId] = useState(
    initialHostels[0]?.id ?? ""
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedHostel = hostels.find((h) => h.id === selectedHostelId) ?? null;
  const existingPriv = verifications.find(
    (v) => v.hostel_id === selectedHostelId
  );

  const [verLevel, setVerLevel] = useState<VerificationLevel>(
    selectedHostel?.verification_level ?? "none"
  );
  const [cnic, setCnic] = useState(existingPriv?.owner_cnic ?? "");
  const [visitDate, setVisitDate] = useState(existingPriv?.visit_date ?? "");
  const [verifierName, setVerifierName] = useState(
    existingPriv?.verifier_name ?? ""
  );
  const [verNotes, setVerNotes] = useState(
    existingPriv?.verification_notes ?? ""
  );
  const [proofUrlsText, setProofUrlsText] = useState(
    (existingPriv?.proof_photo_urls ?? []).join(", ")
  );

  function selectHostelForVerification(id: string) {
    setSelectedHostelId(id);
    const h = hostels.find((x) => x.id === id);
    const priv = verifications.find((v) => v.hostel_id === id);
    setVerLevel(h?.verification_level ?? "none");
    setCnic(priv?.owner_cnic ?? "");
    setVisitDate(priv?.visit_date ?? "");
    setVerifierName(priv?.verifier_name ?? "");
    setVerNotes(priv?.verification_notes ?? "");
    setProofUrlsText((priv?.proof_photo_urls ?? []).join(", "));
  }

  async function handleApprovalDecision(
    hostelId: string,
    decision: "approve" | "reject"
  ) {
    if (!isSupabaseConfigured()) return;
    const note = notesById[hostelId] ?? "";
    setSaving(true);
    try {
      const supabase = createClient();
      const updatePayload =
        decision === "approve"
          ? { status: "published", rejection_note: "" }
          : { status: "draft", rejection_note: note || "Rejected by admin" };

      const { error } = await supabase
        .from("hostels")
        .update(updatePayload)
        .eq("id", hostelId);

      if (error) {
        setToast({ type: "error", text: error.message });
      } else {
        setHostels((prev) =>
          prev.map((h) =>
            h.id === hostelId
              ? {
                  ...h,
                  status: decision === "approve" ? "published" : "draft",
                  rejection_note: updatePayload.rejection_note,
                }
              : h
          )
        );
        setToast({
          type: "success",
          text:
            decision === "approve"
              ? "Listing approved and published."
              : "Listing returned to draft with note.",
        });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveVerification(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedHostelId || !isSupabaseConfigured()) return;

    setSaving(true);
    try {
      const supabase = createClient();
      const { error: hErr } = await supabase
        .from("hostels")
        .update({ verification_level: verLevel })
        .eq("id", selectedHostelId);

      if (hErr) {
        setToast({ type: "error", text: hErr.message });
        return;
      }

      const proofUrls = proofUrlsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const privPayload: PrivateVerification = {
        hostel_id: selectedHostelId,
        owner_cnic: cnic.trim(),
        visit_date: visitDate || null,
        verifier_name: verifierName.trim(),
        verification_notes: verNotes.trim(),
        proof_photo_urls: proofUrls,
      };

      const { error: pErr } = await supabase
        .from("private_verification")
        .upsert(privPayload);

      if (pErr) {
        setToast({ type: "error", text: pErr.message });
        return;
      }

      setHostels((prev) =>
        prev.map((h) =>
          h.id === selectedHostelId ? { ...h, verification_level: verLevel } : h
        )
      );
      setVerifications((prev) => [
        ...prev.filter((v) => v.hostel_id !== selectedHostelId),
        privPayload,
      ]);
      setToast({
        type: "success",
        text: "Verification level & private CNIC record saved.",
      });
    } finally {
      setSaving(false);
    }
  }

  const pendingHostels = hostels.filter((h) => h.status === "pending");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
          Listing approvals &amp; verification
        </h1>
        <p className="text-sm text-[#4A5262]">
          Review pending owner submissions and manage Basic/Verified badges. CNIC records stay private and are never shown publicly.
        </p>
      </div>

      {/* Pending Queue */}
      <section className="card-surface p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#161B26]">
          Pending approval queue (<span className="font-mono tabular-nums">{pendingHostels.length}</span>)
        </h2>

        {pendingHostels.length === 0 ? (
          <p className="text-sm text-[#6E7687]">
            No listings currently waiting for approval.
          </p>
        ) : (
          <div className="space-y-4">
            {pendingHostels.map((h) => (
              <div
                key={h.id}
                className="p-4 rounded-xl bg-[#FDF5DB]/60 border border-[#F5B301]/30 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-medium text-[#161B26]">{h.name}</h3>
                    <p className="text-xs text-[#4A5262]">
                      {h.area} · {h.address}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleApprovalDecision(h.id, "approve")}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors duration-150"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Approve &amp; publish
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleApprovalDecision(h.id, "reject")}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-medium transition-colors duration-150"
                    >
                      <XCircle className="w-3.5 h-3.5" strokeWidth={1.5} /> Reject
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={notesById[h.id] ?? ""}
                  onChange={(e) =>
                    setNotesById((p) => ({ ...p, [h.id]: e.target.value }))
                  }
                  placeholder="Optional admin note or rejection reason"
                  className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3 text-xs text-[#161B26]"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Verification + Private CNIC Form */}
      <section className="card-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#161B26] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
            Verification badge &amp; private CNIC record
          </h2>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F7F5F0] text-xs font-medium text-[#4A5262]">
            <Lock className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} /> Admin-only private table
          </span>
        </div>

        <form onSubmit={handleSaveVerification} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A5262] mb-1">
                Select hostel
              </label>
              <select
                value={selectedHostelId}
                onChange={(e) => selectHostelForVerification(e.target.value)}
                className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3 text-sm font-medium text-[#161B26]"
              >
                {hostels.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.verification_level})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5262] mb-1">
                Verification level
              </label>
              <select
                value={verLevel}
                onChange={(e) => setVerLevel(e.target.value as VerificationLevel)}
                className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3 text-sm font-medium text-[#161B26]"
              >
                <option value="none">None</option>
                <option value="basic">Basic (Owner CNIC checked)</option>
                <option value="verified">
                  Verified (CNIC + physical visit + photo confirmation)
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A5262] mb-1">
                Owner CNIC (private)
              </label>
              <input
                type="text"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="11101-XXXXXXX-X"
                className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-sm font-mono text-[#161B26]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5262] mb-1">
                Physical visit date
              </label>
              <input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-sm text-[#161B26]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5262] mb-1">
                Verified by
              </label>
              <input
                type="text"
                value={verifierName}
                onChange={(e) => setVerifierName(e.target.value)}
                placeholder="Admin or field verifier name"
                className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-sm text-[#161B26]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5262] mb-1">
              Proof photo URLs (comma-separated, private)
            </label>
            <input
              type="text"
              value={proofUrlsText}
              onChange={(e) => setProofUrlsText(e.target.value)}
              placeholder="https://..."
              className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-sm text-[#161B26]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5262] mb-1">
              Internal verification notes
            </label>
            <textarea
              rows={3}
              value={verNotes}
              onChange={(e) => setVerNotes(e.target.value)}
              placeholder="Physical visit notes, documents checked"
              className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm text-[#161B26]"
            />
          </div>

          <button
            type="submit"
            disabled={saving || !selectedHostelId}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-sm font-medium disabled:opacity-60 transition-colors duration-150"
          >
            <Save className="w-4 h-4" strokeWidth={1.5} />
            Save verification record
          </button>
        </form>
      </section>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
