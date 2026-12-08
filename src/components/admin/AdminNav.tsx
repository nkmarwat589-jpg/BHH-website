"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  ShieldCheck,
  ListChecks,
  Users,
  Flag,
  Mail,
  Settings,
  BarChart3,
} from "lucide-react";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/hostels", label: "Hostels", icon: Building2 },
  { href: "/admin/approvals", label: "Approvals & Verification", icon: ShieldCheck },
  { href: "/admin/catalog", label: "Facilities & Menus", icon: ListChecks },
  { href: "/admin/users", label: "Users & Owners", icon: Users },
  { href: "/admin/reports", label: "Reports", icon: Flag },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <aside className="lg:w-64 shrink-0">
      <nav
        aria-label="Admin navigation"
        className="card-surface p-2.5 flex lg:flex-col gap-0.5 overflow-x-auto lg:sticky lg:top-20"
      >
        <div className="hidden lg:block px-3 py-2 mb-1 border-b border-[rgba(22,27,38,0.08)]">
          <span className="text-xs font-medium text-[#6E7687]">
            Admin panel
          </span>
        </div>
        {ADMIN_LINKS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 h-9 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                active
                  ? "bg-[#0B1F4B] text-white"
                  : "text-[#4A5262] hover:text-[#161B26] hover:bg-[#F7F5F0]"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? "text-[#F5B301]" : "text-[#6E7687]"
                }`}
                strokeWidth={1.5}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
