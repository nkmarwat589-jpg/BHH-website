"use client";

import React from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface ToastMessage {
  type: "success" | "error";
  text: string;
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: ToastMessage | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;

  const isSuccess = toast.type === "success";
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl px-4 py-3 shadow-[0_8px_24px_rgba(22,27,38,0.1)] border flex items-start gap-2.5 text-sm font-medium ${
        isSuccess
          ? "bg-[#ECFDF5] border-[#15803D]/25 text-[#14532D]"
          : "bg-[#FEF2F2] border-[#DC2626]/25 text-[#7F1D1D]"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" strokeWidth={1.5} />
      ) : (
        <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" strokeWidth={1.5} />
      )}
      <span className="flex-1">{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-[#6E7687] hover:text-[#161B26] transition-colors duration-150"
      >
        <X className="w-4 h-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
