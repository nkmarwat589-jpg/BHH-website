"use client";

import React from "react";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-[#161B26]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl border border-[rgba(22,27,38,0.1)] max-w-md w-full p-6 space-y-4 shadow-[0_12px_32px_rgba(22,27,38,0.12)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                danger ? "bg-[#FEF2F2] text-[#DC2626]" : "bg-[#FDF5DB] text-[#9A6B00]"
              }`}
            >
              <AlertTriangle className="w-4 h-4" strokeWidth={1.5} />
            </span>
            <h3 className="text-base font-semibold text-[#161B26]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="p-1.5 rounded-lg text-[#6E7687] hover:bg-[#EFECE4] transition-colors duration-150"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <p className="text-sm text-[#4A5262] leading-relaxed">{description}</p>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-[rgba(22,27,38,0.14)] text-xs font-medium text-[#4A5262] hover:bg-[#F7F5F0] transition-colors duration-150"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-xs font-medium text-white disabled:opacity-60 transition-colors duration-150 ${
              danger
                ? "bg-[#DC2626] hover:bg-[#B91C1C]"
                : "bg-[#0B1F4B] hover:bg-[#142C63]"
            }`}
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
