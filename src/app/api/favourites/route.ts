import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const hostelId = String(body.hostel_id ?? "").trim();
    const action = body.action === "remove" ? "remove" : "add";

    if (!hostelId) {
      return NextResponse.json({ error: "hostel_id required" }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Please log in after configuring Supabase to save favourites." },
        { status: 401 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    if (action === "remove") {
      const { error } = await supabase
        .from("favourites")
        .delete()
        .eq("user_id", user.id)
        .eq("hostel_id", hostelId);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ ok: true, saved: false });
    }

    const { error } = await supabase
      .from("favourites")
      .upsert({ user_id: user.id, hostel_id: hostelId });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("analytics_events").insert({
      event_type: "favourite_saved",
      hostel_id: hostelId,
      user_id: user.id,
    });

    return NextResponse.json({ ok: true, saved: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
