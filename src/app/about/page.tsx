import Link from "next/link";
import type { Metadata } from "next";
import { ShieldCheck, Search, GitCompareArrows, AlertTriangle, ArrowRight } from "lucide-react";
import { getSiteSettings } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Bannu Hostel Hub's mission to make student hostel searching in Bannu City transparent, comparable, and convenient.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <section className="rounded-2xl bg-[#0B1F4B] text-white p-8 sm:p-12 space-y-4">
        <div className="inline-flex items-center gap-2 text-xs text-white/75">
          <span className="w-4 h-0.5 bg-[#F5B301] rounded-full" aria-hidden="true" />
          <span>{settings.tagline}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.02em]">
          About {settings.site_name}
        </h1>
        <p className="text-white/80 text-base sm:text-lg leading-relaxed max-w-3xl">
          {settings.about_text}
        </p>
      </section>

      {/* Problem We Solve */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-surface p-6 space-y-3">
          <span className="w-9 h-9 rounded-lg bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] text-[#4A5262] flex items-center justify-center">
            <Search className="w-4 h-4" strokeWidth={1.5} />
          </span>
          <h2 className="text-base font-semibold text-[#161B26]">
            The problem we solve
          </h2>
          <p className="text-sm text-[#4A5262] leading-relaxed">
            Students arriving in Bannu from outside districts often rely on scattered WhatsApp forwards, word-of-mouth, or brokers. Rent, extra utility bills, and room conditions stay unclear until arrival.
          </p>
        </div>

        <div className="card-surface p-6 space-y-3">
          <span className="w-9 h-9 rounded-lg bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] text-[#4A5262] flex items-center justify-center">
            <GitCompareArrows className="w-4 h-4" strokeWidth={1.5} />
          </span>
          <h2 className="text-base font-semibold text-[#161B26]">
            Side-by-side comparison
          </h2>
          <p className="text-sm text-[#4A5262] leading-relaxed">
            Every listing separates seat rent, electricity billing, solar and UPS backup hours, Wi-Fi coverage, weekly mess menus, rules, and security deposits into one consistent layout.
          </p>
        </div>

        <div className="card-surface p-6 space-y-3">
          <span className="w-9 h-9 rounded-lg bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] text-[#4A5262] flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
          </span>
          <h2 className="text-base font-semibold text-[#161B26]">
            Safety &amp; verification
          </h2>
          <p className="text-sm text-[#4A5262] leading-relaxed">
            Basic checks confirm owner CNIC details; Verified badges confirm CNIC plus a physical visit. Warden contacts stay gated behind login, and any listing can be reported.
          </p>
        </div>
      </section>

      {/* Honest Disclaimer */}
      <div className="rounded-xl bg-[#FDF5DB]/70 border border-[#F5B301]/30 p-5 flex items-start gap-3 text-sm text-[#161B26]">
        <AlertTriangle className="w-4 h-4 text-[#9A6B00] shrink-0 mt-0.5" strokeWidth={1.5} />
        <p>
          <strong className="font-medium">Student safety reminder:</strong> Verification reduces risk, not eliminates it. Always visit the hostel in person and confirm room, food, and payment terms before paying an advance or deposit.
        </p>
      </div>

      {/* CTAs */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/hostels"
          className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white font-medium text-sm transition-colors duration-150"
        >
          Browse hostels <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
        </Link>
        <Link
          href="/signup?type=owner"
          className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#F5B301] hover:bg-[#D99E00] text-[#161B26] font-medium text-sm transition-colors duration-150"
        >
          List your hostel
        </Link>
      </div>
    </div>
  );
}
