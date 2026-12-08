import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/data/queries";
import {
  OwnerDashboardClient,
  type OwnerHostelStatRow,
} from "@/components/dashboard/OwnerDashboardClient";
import type { Hostel } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function OwnerDashboardPage() {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login?redirect=/dashboard/owner");
  }
  if (profile.role !== "owner" && profile.role !== "admin") {
    redirect("/dashboard/student");
  }

  let rows: OwnerHostelStatRow[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data: hostels } = await supabase
      .from("hostels")
      .select("*")
      .eq("owner_id", profile.id)
      .order("created_at", { ascending: false });

    const hostelList = (hostels as Hostel[]) ?? [];
    const ids = hostelList.map((h) => h.id);

    let events: Array<{ hostel_id: string | null; event_type: string }> = [];
    if (ids.length > 0) {
      const { data: ev } = await supabase
        .from("analytics_events")
        .select("hostel_id, event_type")
        .in("hostel_id", ids);
      events = (ev as Array<{ hostel_id: string | null; event_type: string }>) ?? [];
    }

    rows = hostelList.map((hostel) => {
      const hEvents = events.filter((e) => e.hostel_id === hostel.id);
      return {
        hostel,
        views: hEvents.filter((e) => e.event_type === "hostel_view").length,
        calls: hEvents.filter((e) => e.event_type === "call_click").length,
        whatsapps: hEvents.filter((e) => e.event_type === "whatsapp_click").length,
      };
    });
  }

  return <OwnerDashboardClient profile={profile} rows={rows} />;
}
