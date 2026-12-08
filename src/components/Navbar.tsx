"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Heart,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  ChevronDown,
  User,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import { Logo } from "./Logo";
import { getDictionary } from "@/i18n";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";

interface NavbarProps {
  initialProfile?: Profile | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  tagline?: string | null;
}

export function Navbar({
  initialProfile = null,
  contactPhone = null,
  contactEmail = null,
  tagline = null,
}: NavbarProps) {
  const t = getDictionary("en");
  const pathname = usePathname();
  const isHome = pathname === "/";
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(initialProfile);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        setProfile(null);
        return;
      }
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();
      if (data) setProfile(data as Profile);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAvatarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAvatarOpen(false);
  }, [pathname]);

  async function handleLogout() {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    setProfile(null);
    setAvatarOpen(false);
    router.push("/");
    router.refresh();
  }

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/hostels", label: t.nav.hostels },
    { href: "/about", label: t.nav.about },
    { href: "/contact", label: t.nav.contact },
  ];

  const dashboardHref =
    profile?.role === "admin"
      ? "/admin"
      : profile?.role === "owner"
        ? "/dashboard/owner"
        : "/dashboard/student";

  const initials = profile?.full_name
    ? profile.full_name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()
    : "U";

  const hasContactInfo = Boolean(contactPhone?.trim() || contactEmail?.trim());

  return (
    <header
      className={
        isHome
          ? "relative z-50 bg-white"
          : "sticky top-0 z-50 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[rgba(11,31,75,0.08)]"
      }
    >
      {/* Top Information Bar */}
      <div className="bg-white border-b border-[rgba(11,31,75,0.08)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-[#0B1F4B]">
            <MapPin className="w-3.5 h-3.5 text-[#2352D8] shrink-0" strokeWidth={2} />
            <span>Bannu City, Pakistan</span>
          </div>

          <p className="hidden md:block text-[#475569] truncate">
            {tagline?.trim() ||
              "Discover verified student hostels across Bannu City"}
          </p>

          {hasContactInfo ? (
            <div className="flex items-center gap-3 text-[#0B1F4B] shrink-0">
              {contactPhone?.trim() && (
                <a
                  href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-1.5 font-medium hover:text-[#2352D8] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#2352D8]" strokeWidth={1.75} />
                  <span>{contactPhone}</span>
                </a>
              )}
              {contactPhone?.trim() && contactEmail?.trim() && (
                <span className="text-[#CBD5E1] hidden sm:inline">|</span>
              )}
              {contactEmail?.trim() && (
                <a
                  href={`mailto:${contactEmail.trim()}`}
                  className="hidden sm:inline-flex items-center gap-1.5 font-medium hover:text-[#2352D8] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#2352D8]" strokeWidth={1.75} />
                  <span>{contactEmail}</span>
                </a>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5 text-[#2352D8] font-medium">
              <span>Verified Student Living</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Navigation Bar (Transparent overlay on Hero for /, white sticky on inner pages) */}
      <div
        className={
          isHome
            ? "absolute top-full inset-x-0 z-40 bg-gradient-to-b from-[#0B1F4B]/80 via-[#0B1F4B]/45 to-transparent"
            : ""
        }
      >
        <nav
          aria-label="Main navigation"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4"
        >
          {/* Left: Logo + Name */}
          <Link
            href="/"
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-[#2352D8]"
            aria-label="Bannu Hostel Hub Home"
          >
            <Logo darkText={!isHome} />
          </Link>

          {/* Centre: Navigation Links */}
          <ul className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                      isHome
                        ? active
                          ? "bg-white/15 text-white"
                          : "text-white/90 hover:text-white hover:bg-white/10"
                        : active
                          ? "bg-[#F7F9FC] text-[#0B1F4B]"
                          : "text-[#475569] hover:text-[#0B1F4B] hover:bg-[#F7F9FC]"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right: Auth / Avatar Menu */}
          <div className="hidden md:flex items-center gap-2.5">
            {!profile ? (
              <>
                <Link
                  href="/signup?type=owner"
                  className={`hidden lg:inline-flex px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    isHome
                      ? "text-[#F5B301] hover:bg-white/10"
                      : "text-[#2352D8] hover:bg-[#F7F9FC]"
                  }`}
                >
                  {t.nav.listYourHostel}
                </Link>
                <Link
                  href="/login"
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    isHome
                      ? "text-white hover:bg-white/10"
                      : "text-[#0B1F4B] hover:bg-[#F7F9FC]"
                  }`}
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/signup"
                  className={`h-9 px-4 rounded-lg text-sm font-semibold inline-flex items-center transition-colors duration-150 active:scale-[0.98] ${
                    isHome
                      ? "bg-[#2352D8] hover:bg-[#F5B301] hover:text-[#0B1F4B] text-white shadow-sm"
                      : "bg-[#0B1F4B] hover:bg-[#2352D8] text-white"
                  }`}
                >
                  {t.nav.signUp}
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setAvatarOpen((v) => !v)}
                  aria-expanded={avatarOpen}
                  aria-haspopup="menu"
                  className={`flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-lg border transition-colors duration-150 ${
                    isHome
                      ? "border-white/25 bg-white/15 backdrop-blur-md text-white hover:bg-white/25"
                      : "border-[rgba(11,31,75,0.12)] hover:border-[#2352D8]/40 bg-white text-[#0B1F4B]"
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-md text-xs font-medium flex items-center justify-center font-mono ${
                      isHome
                        ? "bg-[#F5B301] text-[#0B1F4B]"
                        : "bg-[#0B1F4B] text-white"
                    }`}
                  >
                    {initials}
                  </span>
                  <span className="text-sm font-medium max-w-[120px] truncate">
                    {profile.full_name || "Account"}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 ${isHome ? "text-white/80" : "text-[#64748B]"}`}
                  />
                </button>

              {avatarOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-[rgba(11,31,75,0.1)] shadow-[0_8px_24px_rgba(11,31,75,0.08)] py-1.5 z-50"
                >
                  <div className="px-4 py-2 border-b border-[rgba(11,31,75,0.08)]">
                    <p className="text-xs font-mono text-[#2352D8] capitalize">
                      {profile.role}
                    </p>
                    <p className="text-sm font-medium text-[#0B1F4B] truncate">
                      {profile.email}
                    </p>
                  </div>

                  {profile.role === "student" && (
                    <Link
                      href="/dashboard/student?tab=favourites"
                      role="menuitem"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#475569] hover:text-[#0B1F4B] hover:bg-[#F7F9FC]"
                    >
                      <Heart className="w-4 h-4 text-[#64748B]" strokeWidth={1.5} />
                      {t.nav.myFavourites}
                    </Link>
                  )}

                  <Link
                    href={dashboardHref}
                    role="menuitem"
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#475569] hover:text-[#0B1F4B] hover:bg-[#F7F9FC]"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#64748B]" strokeWidth={1.5} />
                    {t.nav.dashboard}
                  </Link>

                  {profile.role === "admin" && (
                    <Link
                      href="/admin"
                      role="menuitem"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#475569] hover:text-[#0B1F4B] hover:bg-[#F7F9FC]"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#64748B]" strokeWidth={1.5} />
                      {t.nav.adminPanel}
                    </Link>
                  )}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#DC2626] hover:bg-red-50 border-t border-[rgba(11,31,75,0.08)] mt-1"
                  >
                    <LogOut className="w-4 h-4" strokeWidth={1.5} />
                    {t.nav.logout}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className={`md:hidden p-2 rounded-lg transition-colors ${
              isHome
                ? "text-white hover:bg-white/10"
                : "text-[#0B1F4B] hover:bg-[#F7F9FC]"
            }`}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>
        </nav>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-[rgba(11,31,75,0.08)] px-4 py-4 space-y-3 shadow-[0_12px_32px_rgba(11,31,75,0.14)]">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium ${active
                      ? "bg-[#F7F9FC] text-[#0B1F4B]"
                      : "text-[#475569] hover:bg-[#F7F9FC]"
                    }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[rgba(11,31,75,0.08)] flex flex-col gap-2">
            {!profile ? (
              <>
                <Link
                  href="/signup?type=owner"
                  className="w-full text-center px-4 py-2 rounded-lg text-sm font-medium text-[#2352D8] hover:bg-[#F7F9FC]"
                >
                  {t.nav.listYourHostel}
                </Link>
                <Link
                  href="/login"
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-medium border border-[rgba(11,31,75,0.14)] bg-white text-[#0B1F4B]"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/signup"
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-medium bg-[#0B1F4B] text-white"
                >
                  {t.nav.signUp}
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2.5 px-2 py-1 text-sm text-[#475569]">
                  <User className="w-4 h-4 text-[#64748B]" strokeWidth={1.5} />
                  <span className="font-medium text-[#0B1F4B]">{profile.full_name}</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-[#F7F9FC] text-[#2352D8] capitalize">
                    {profile.role}
                  </span>
                </div>
                {profile.role === "student" && (
                  <Link
                    href="/dashboard/student?tab=favourites"
                    className="px-3 py-2 rounded-lg text-sm font-medium text-[#475569] hover:bg-[#F7F9FC]"
                  >
                    {t.nav.myFavourites}
                  </Link>
                )}
                <Link
                  href={dashboardHref}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-[#475569] hover:bg-[#F7F9FC]"
                >
                  {t.nav.dashboard}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-left px-3 py-2 rounded-lg text-sm font-medium text-[#DC2626] hover:bg-red-50"
                >
                  {t.nav.logout}
                </button>
              </>
            )}
          </div>
        </div>
        )}
      </div>
    </header>
  );
}
