import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  AdminAnalyticsClient,
  type GlobalEventCount,
  type HostelAnalyticsSummary,
} from "@/components/admin/AdminAnalyticsClient";

export const dynamic = "force-dynamic";

const EVENT_TYPES = [
  "search",
  "filter_use",
  "compare_use",
  "favourite_saved",
  "hostel_view",
  "call_click",
  "whatsapp_click",
];

export default async function AdminAnalyticsPage() {
  let events: Array<{ event_type: string; hostel_id: string | null }> = [];
  let hostels: Array<{ id: string; name: string }> = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const [evRes, hRes] = await Promise.all([
      supabase.from("analytics_events").select("event_type, hostel_id"),
      supabase.from("hostels").select("id, name").order("name"),
    ]);
    events = (evRes.data as typeof events) ?? [];
    hostels = (hRes.data as typeof hostels) ?? [];
  }

  const globalCounts: GlobalEventCount[] = EVENT_TYPES.map((type) => ({
    event_type: type,
    count: events.filter((e) => e.event_type === type).length,
  }));

  const perHostel: HostelAnalyticsSummary[] = hostels.map((h) => {
    const hEv = events.filter((e) => e.hostel_id === h.id);
    return {
      hostel_id: h.id,
      hostel_name: h.name,
      views: hEv.filter((e) => e.event_type === "hostel_view").length,
      calls: hEv.filter((e) => e.event_type === "call_click").length,
      whatsapps: hEv.filter((e) => e.event_type === "whatsapp_click").length,
      favourites: hEv.filter((e) => e.event_type === "favourite_saved").length,
    };
  });

  return (
    <AdminAnalyticsClient globalCounts={globalCounts} perHostel={perHostel} />
  );
}
