import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  AdminReportsClient,
  type ReportRow,
} from "@/components/admin/AdminReportsClient";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  let reports: ReportRow[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("reports")
      .select("*, hostels(name)")
      .order("created_at", { ascending: false });

    reports = (data ?? []).map((row) => ({
      ...(row as unknown as ReportRow),
      hostel_name: (row as { hostels?: { name?: string } | null }).hostels?.name,
    }));
  }

  return <AdminReportsClient initialReports={reports} />;
}
