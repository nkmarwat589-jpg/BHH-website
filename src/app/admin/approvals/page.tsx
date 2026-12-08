import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { SAMPLE_HOSTELS } from "@/lib/data/sample-seed";
import { AdminApprovalsClient } from "@/components/admin/AdminApprovalsClient";
import type { Hostel, PrivateVerification } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminApprovalsPage() {
  let hostels: Hostel[] = SAMPLE_HOSTELS;
  let verifications: PrivateVerification[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const [hRes, vRes] = await Promise.all([
      supabase.from("hostels").select("*").order("created_at", { ascending: false }),
      supabase.from("private_verification").select("*"),
    ]);
    if (hRes.data) hostels = hRes.data as Hostel[];
    if (vRes.data) verifications = vRes.data as PrivateVerification[];
  }

  return (
    <AdminApprovalsClient
      initialHostels={hostels}
      initialVerifications={verifications}
    />
  );
}
