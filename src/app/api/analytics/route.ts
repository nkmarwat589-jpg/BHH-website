import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const ALLOWED_EVENTS = new Set([
  "search",
  "filter_use",
  "compare_use",
  "favourite_saved",
  "call_click",
  "whatsapp_click",
  "hostel_view",
]);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const eventType = String(body.event_type ?? "");
    const hostelId = body.hostel_id ? String(body.hostel_id) : null;
    const metadata =
      body.metadata && typeof body.metadata === "object" ? body.metadata : {};

    if (!ALLOWED_EVENTS.has(eventType)) {
      return NextResponse.json({ error: "Invalid event_type" }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, mode: "local-preview" });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase.from("analytics_events").insert({
      event_type: eventType,
      hostel_id: hostelId,
      user_id: user?.id ?? null,
      metadata,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
