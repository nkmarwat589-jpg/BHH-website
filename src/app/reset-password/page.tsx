"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateErr } = await supabase.auth.updateUser({ password });
      if (updateErr) {
        setError(updateErr.message);
      } else {
        setDone(true);
        setTimeout(() => router.push("/login"), 1500);
      }
    } catch {
      setError("Failed to update password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="card-surface p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="w-10 h-10 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] text-[#161B26] flex items-center justify-center mb-3">
            <KeyRound className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
            Set new password
          </h1>
        </div>

        {done ? (
          <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#15803D]/20 text-[#14532D] text-sm text-center space-y-2">
            <CheckCircle2 className="w-7 h-7 text-[#15803D] mx-auto" strokeWidth={1.5} />
            <p className="font-medium">Password updated. Redirecting to log in...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#7F1D1D] text-xs font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="new-pass" className="block text-xs font-medium text-[#4A5262] mb-1">
                New password
              </label>
              <input
                id="new-pass"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
              />
            </div>

            <div>
              <label htmlFor="confirm-pass" className="block text-xs font-medium text-[#4A5262] mb-1">
                Confirm new password
              </label>
              <input
                id="confirm-pass"
                type="password"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white font-medium text-sm disabled:opacity-60 transition-colors duration-150"
            >
              {loading ? "Saving..." : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
