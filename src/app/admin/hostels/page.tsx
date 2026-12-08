import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/data/queries";
import { SAMPLE_HOSTELS } from "@/lib/data/sample-seed";
import { AdminHostelsClient } from "@/components/admin/AdminHostelsClient";
import type { HostelWithRelations } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminHostelsPage() {
  const profile = await getCurrentProfile();
  let hostels: HostelWithRelations[] = SAMPLE_HOSTELS;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("hostels")
      .select("*, rooms (*), hostel_photos (*)")
      .order("created_at", { ascending: false });
    if (data) {
      hostels = data as unknown as HostelWithRelations[];
    }
  }

  return (
    <AdminHostelsClient
      initialHostels={hostels}
      adminUserId={profile?.id ?? ""}
    />
  );
}
