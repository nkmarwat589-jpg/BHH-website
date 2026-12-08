import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const hostelId = String(body.hostel_id ?? "").trim();
    const reason = String(body.reason ?? "").trim();
    const details = String(body.details ?? "").trim();

    if (!hostelId || !reason) {
      return NextResponse.json(
        { error: "Hostel and reason are required." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        ok: true,
        message: "Report recorded in preview mode. Connect Supabase to persist reports.",
      });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("reports").insert({
      hostel_id: hostelId,
      reporter_id: user?.id ?? null,
      reason,
      details,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
