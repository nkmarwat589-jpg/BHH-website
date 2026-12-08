import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { AdminMessagesClient } from "@/components/admin/AdminMessagesClient";
import type { ContactMessage } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  let messages: ContactMessage[] = [];
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    messages = (data as ContactMessage[]) ?? [];
  }

  return <AdminMessagesClient initialMessages={messages} />;
}
