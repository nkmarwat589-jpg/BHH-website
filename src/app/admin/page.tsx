import Link from "next/link";
import {
  Building2,
  Clock,
  Users,
  Flag,
  Mail,
  Plus,
  Activity,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  let counts = {
    hostels: 0,
    pending: 0,
    users: 0,
    openReports: 0,
    unreadMessages: 0,
  };
  let recentEvents: Array<{
    id: string;
    event_type: string;
    created_at: string;
    metadata: Record<string, unknown>;
  }> = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const [hAll, hPend, uAll, rOpen, mUnread, evRes] = await Promise.all([
      supabase.from("hostels").select("*", { count: "exact", head: true }),
      supabase
        .from("hostels")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase
        .from("reports")
        .select("*", { count: "exact", head: true })
        .eq("status", "open"),
      supabase
        .from("contact_messages")
        .select("*", { count: "exact", head: true })
        .eq("status", "unread"),
      supabase
        .from("analytics_events")
        .select("id, event_type, created_at, metadata")
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

    counts = {
      hostels: hAll.count ?? 0,
      pending: hPend.count ?? 0,
      users: uAll.count ?? 0,
      openReports: rOpen.count ?? 0,
      unreadMessages: mUnread.count ?? 0,
    };
    recentEvents = (evRes.data as typeof recentEvents) ?? [];
  }

  const statCards = [
    {
      label: "Total hostels",
      value: counts.hostels,
      href: "/admin/hostels",
      icon: Building2,
    },
    {
      label: "Pending approvals",
      value: counts.pending,
      href: "/admin/approvals",
      icon: Clock,
    },
    {
      label: "Registered users",
      value: counts.users,
      href: "/admin/users",
      icon: Users,
    },
    {
      label: "Open reports",
      value: counts.openReports,
      href: "/admin/reports",
      icon: Flag,
    },
    {
      label: "Unread messages",
      value: counts.unreadMessages,
      href: "/admin/messages",
      icon: Mail,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
            Admin overview
          </h1>
          <p className="text-sm text-[#4A5262]">
            Manage hostels, verifications, approvals, reports, messages, and site settings.
          </p>
        </div>
        <Link
          href="/admin/hostels/new"
          className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium transition-colors duration-150"
        >
          <Plus className="w-4 h-4 text-[#F5B301]" strokeWidth={1.5} />
          Add hostel
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="card-surface p-4 hover:border-[rgba(22,27,38,0.2)] transition-colors duration-150 space-y-2.5"
            >
              <span className="w-8 h-8 rounded-lg bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] text-[#6E7687] flex items-center justify-center">
                <Icon className="w-4 h-4" strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-2xl font-medium font-mono tabular-nums text-[#161B26]">{c.value}</p>
                <p className="text-xs text-[#6E7687]">{c.label}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#161B26] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
            Recent platform activity
          </h2>
          <Link
            href="/admin/analytics"
            className="text-xs font-medium text-[#2352D8] hover:underline"
          >
            View analytics
          </Link>
        </div>

        {recentEvents.length === 0 ? (
          <p className="text-sm text-[#6E7687]">
            No tracked events recorded yet. Searches, filter clicks, comparisons, favourites, and warden contact clicks appear here.
          </p>
        ) : (
          <div className="divide-y divide-[rgba(22,27,38,0.08)] text-xs">
            {recentEvents.map((ev) => (
              <div key={ev.id} className="py-2.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded-md bg-[#F7F5F0] font-mono text-[#161B26] capitalize">
                    {ev.event_type.replace("_", " ")}
                  </span>
                  <span className="text-[#4A5262] truncate max-w-md">
                    {JSON.stringify(ev.metadata)}
                  </span>
                </div>
                <span className="text-[#6E7687] font-mono tabular-nums shrink-0">
                  {new Date(ev.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
