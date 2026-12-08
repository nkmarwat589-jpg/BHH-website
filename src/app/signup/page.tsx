"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { UserPlus, GraduationCap, Building2, AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialType = searchParams.get("type") === "owner" ? "owner" : "student";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountType, setAccountType] = useState<"student" | "owner">(initialType);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!fullName.trim() || !email.trim() || !mobile.trim()) {
      setError("Please fill in your full name, email, and mobile number.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase is not configured yet in .env.local. Please add your Supabase URL and Anon Key first."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            mobile: mobile.trim(),
            role: accountType,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        router.push(
          accountType === "owner" ? "/dashboard/owner" : "/dashboard/student"
        );
        router.refresh();
      } else {
        setSuccessMsg(
          "Account created. Check your email inbox to confirm your address, then log in."
        );
      }
    } catch {
      setError("Unexpected error creating your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="card-surface p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="w-10 h-10 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] text-[#161B26] flex items-center justify-center mb-3">
            <UserPlus className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
            Create an account
          </h1>
          <p className="text-sm text-[#4A5262]">
            Join as a student or parent to view warden contacts, or as a hostel owner.
          </p>
        </div>

        {/* Account Type Selector */}
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account Type">
          <button
            type="button"
            onClick={() => setAccountType("student")}
            className={`p-3.5 rounded-xl border text-left transition-colors duration-150 flex items-start gap-2.5 ${
              accountType === "student"
                ? "border-[#0B1F4B] bg-[#F7F5F0]"
                : "border-[rgba(22,27,38,0.12)] hover:border-[rgba(22,27,38,0.25)]"
            }`}
          >
            <GraduationCap className="w-4 h-4 text-[#161B26] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <span className="block text-sm font-medium text-[#161B26]">Student</span>
              <span className="block text-xs text-[#6E7687]">
                Save &amp; contact wardens
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setAccountType("owner")}
            className={`p-3.5 rounded-xl border text-left transition-colors duration-150 flex items-start gap-2.5 ${
              accountType === "owner"
                ? "border-[#0B1F4B] bg-[#FDF5DB]/60"
                : "border-[rgba(22,27,38,0.12)] hover:border-[rgba(22,27,38,0.25)]"
            }`}
          >
            <Building2 className="w-4 h-4 text-[#161B26] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <span className="block text-sm font-medium text-[#161B26]">
                Hostel owner
              </span>
              <span className="block text-xs text-[#6E7687]">
                List &amp; manage hostel
              </span>
            </div>
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#7F1D1D] text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-lg bg-[#ECFDF5] border border-[#15803D]/20 text-[#14532D] text-xs font-medium flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="signup-name" className="block text-xs font-medium text-[#4A5262] mb-1">
              Full name
            </label>
            <input
              id="signup-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Muhammad Bilal"
              className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="signup-email" className="block text-xs font-medium text-[#4A5262] mb-1">
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
              />
            </div>

            <div>
              <label htmlFor="signup-mobile" className="block text-xs font-medium text-[#4A5262] mb-1">
                Mobile number
              </label>
              <input
                id="signup-mobile"
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="0333-1234567"
                className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="signup-password" className="block text-xs font-medium text-[#4A5262] mb-1">
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
              />
            </div>

            <div>
              <label htmlFor="signup-confirm" className="block text-xs font-medium text-[#4A5262] mb-1">
                Confirm password
              </label>
              <input
                id="signup-confirm"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white font-medium text-sm transition-colors duration-150 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <div className="pt-4 border-t border-[rgba(22,27,38,0.08)] text-center text-sm text-[#4A5262] space-y-2">
          <p>
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-[#0B1F4B] hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="max-w-lg mx-auto px-4 py-12 text-center text-sm text-slate-500">Loading...</div>}>
      <SignUpForm />
    </Suspense>
  );
}
