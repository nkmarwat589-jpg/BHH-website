"use client";

import React, { useState } from "react";
import { Flag, X, CheckCircle2 } from "lucide-react";

interface ReportListingButtonProps {
  hostelId: string;
  hostelName: string;
}

const REASONS = [
  "Incorrect rent or hidden charges",
  "Fake or outdated photos",
  "Wrong room availability / seats already full",
  "Warden number unreachable or wrong",
  "Suspected misleading / fraud listing",
  "Other issue",
];

export function ReportListingButton({
  hostelId,
  hostelName,
}: ReportListingButtonProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostel_id: hostelId, reason, details }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Could not submit report.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Network error while submitting report.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSubmitted(false);
          setOpen(true);
        }}
        className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg font-medium text-sm border border-[#DC2626]/20 text-[#DC2626] bg-[#FEF2F2]/60 hover:bg-[#FEF2F2] transition-colors duration-150"
      >
        <Flag className="w-4 h-4" strokeWidth={1.5} />
        Report listing
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Report listing"
          className="fixed inset-0 z-50 bg-[#161B26]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[rgba(22,27,38,0.1)] max-w-md w-full p-6 space-y-4 shadow-[0_12px_32px_rgba(22,27,38,0.12)]">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#161B26]">
                Report listing
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#6E7687] hover:bg-[#EFECE4]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {submitted ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-9 h-9 text-[#15803D] mx-auto" strokeWidth={1.5} />
                <p className="font-medium text-[#161B26]">Report submitted</p>
                <p className="text-sm text-[#4A5262]">
                  Thank you for helping keep Bannu Hostel Hub honest. Our admin team will review this listing.
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="h-9 px-4 rounded-lg bg-[#0B1F4B] text-white text-sm font-medium"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-xs text-[#4A5262]">
                  Reporting: <strong className="font-medium text-[#161B26]">{hostelName}</strong>
                </p>

                <div className="space-y-1.5">
                  <label
                    htmlFor="report-reason"
                    className="block text-xs font-medium text-[#4A5262]"
                  >
                    Reason
                  </label>
                  <select
                    id="report-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-sm text-[#161B26]"
                  >
                    {REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="report-details"
                    className="block text-xs font-medium text-[#4A5262]"
                  >
                    Details (optional)
                  </label>
                  <textarea
                    id="report-details"
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Share what looked wrong or misleading"
                    className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm text-[#161B26]"
                  />
                </div>

                {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="h-9 px-4 rounded-lg text-sm font-medium text-[#4A5262] hover:bg-[#F7F5F0]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-9 px-4 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-medium disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "Submit report"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
