"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, AlertCircle, Building2 } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!identifier.trim() || !password) {
      setError("Please enter your email or mobile number and password.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase is not configured yet in .env.local. Add your Supabase URL and Anon Key to enable login."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      let loginEmail = identifier.trim();

      if (!loginEmail.includes("@")) {
        const { data: resolved, error: rpcErr } = await supabase.rpc(
          "resolve_login_email",
          { p_identifier: loginEmail }
        );
        if (rpcErr || !resolved) {
          setError("No account found for that mobile number.");
          setLoading(false);
          return;
        }
        loginEmail = resolved as string;
      }

      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password,
      });

      if (signInErr) {
        setError(signInErr.message);
        return;
      }

      if (redirectTo) {
        router.push(redirectTo);
        router.refresh();
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profile?.role === "admin") {
        router.push("/admin");
      } else if (profile?.role === "owner") {
        router.push("/dashboard/owner");
      } else {
        router.push("/dashboard/student");
      }
      router.refresh();
    } catch {
      setError("Could not log in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="card-surface p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="w-10 h-10 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] text-[#161B26] flex items-center justify-center mb-3">
            <LogIn className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
            Log in to your account
          </h1>
          <p className="text-sm text-[#4A5262]">
            View warden contacts, saved hostels, or manage your hostel listing.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#7F1D1D] text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-identifier" className="block text-xs font-medium text-[#4A5262] mb-1">
              Email or mobile number
            </label>
            <input
              id="login-identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com or 0333-1234567"
              className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="login-password" className="block text-xs font-medium text-[#4A5262]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#2352D8] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white font-medium text-sm transition-colors duration-150 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <div className="pt-4 border-t border-[rgba(22,27,38,0.08)] text-center text-sm text-[#4A5262] space-y-2.5">
          <p>
            New to Bannu Hostel Hub?{" "}
            <Link href="/signup" className="font-medium text-[#0B1F4B] hover:underline">
              Create an account
            </Link>
          </p>
          <p>
            <Link
              href="/signup?type=owner"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A5262] hover:text-[#161B26]"
            >
              <Building2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              Hostel owner? List your hostel
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="max-w-md mx-auto px-4 py-12 text-center text-sm text-slate-500">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
