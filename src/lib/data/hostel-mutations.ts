import type { SupabaseClient } from "@supabase/supabase-js";
import {
  slugifyHostelName,
  type HostelWizardFormData,
} from "./hostel-wizard-types";
import type { HostelWithRelations } from "@/types/database";

export async function saveHostelFromWizard(
  supabase: SupabaseClient,
  data: HostelWizardFormData,
  mode: "owner" | "admin",
  userId: string
): Promise<{ hostelId: string; slug: string }> {
  const cleanSlug = data.slug.trim() || `${slugifyHostelName(data.name)}-${Date.now().toString().slice(-4)}`;

  const hostelPayload: Record<string, unknown> = {
    slug: cleanSlug,
    name: data.name.trim(),
    area: data.area.trim(),
    address: data.address.trim(),
    landmark: data.landmark.trim(),
    google_maps_url: data.google_maps_url.trim(),
    description: data.description.trim(),
    gender: data.gender || "male_students",
  };

  if (mode === "owner") {
    hostelPayload.owner_id = userId;
    hostelPayload.status = data.status === "draft" ? "draft" : "pending";
  } else {
    hostelPayload.status = data.status;
    hostelPayload.verification_level = data.verification_level;
    hostelPayload.is_featured = data.is_featured;
  }

  let hostelId = data.id;
  if (hostelId) {
    const { error } = await supabase
      .from("hostels")
      .update(hostelPayload)
      .eq("id", hostelId);
    if (error) throw new Error(`Hostel update failed: ${error.message}`);
  } else {
    const { data: inserted, error } = await supabase
      .from("hostels")
      .insert(hostelPayload)
      .select("id")
      .single();
    if (error || !inserted) {
      throw new Error(`Hostel create failed: ${error?.message ?? "unknown"}`);
    }
    hostelId = inserted.id as string;
  }

  // Replace child lists cleanly in parallel-friendly batches
  await supabase.from("hostel_photos").delete().eq("hostel_id", hostelId);
  if (data.photos.length > 0) {
    const hasCover = data.photos.some((p) => p.is_cover);
    const { error } = await supabase.from("hostel_photos").insert(
      data.photos.map((p, idx) => ({
        hostel_id: hostelId,
        url: p.url,
        caption: p.caption,
        sort_order: idx + 1,
        is_cover: hasCover ? p.is_cover : idx === 0,
      }))
    );
    if (error) throw new Error(`Photos save failed: ${error.message}`);
  }

  await supabase.from("rooms").delete().eq("hostel_id", hostelId);
  if (data.rooms.length > 0) {
    const { error } = await supabase.from("rooms").insert(
      data.rooms.map((r) => ({
        hostel_id: hostelId,
        room_number: r.room_number || "101",
        floor: r.floor || "Ground",
        seater_type: Number(r.seater_type) || 1,
        total_beds: Math.max(1, Number(r.total_beds) || 1),
        occupied_beds: Math.min(
          Math.max(0, Number(r.occupied_beds) || 0),
          Math.max(1, Number(r.total_beds) || 1)
        ),
        rent_per_seat: Math.max(0, Number(r.rent_per_seat) || 0),
        full_room_rent: r.full_room_rent ? Number(r.full_room_rent) : null,
        attached_bathroom: Boolean(r.attached_bathroom),
        balcony: Boolean(r.balcony),
        cooling_heating: r.cooling_heating || "Ceiling Fan",
        furniture: r.furniture,
        status: r.status || "available",
      }))
    );
    if (error) throw new Error(`Rooms save failed: ${error.message}`);
  }

  await supabase.from("wardens").delete().eq("hostel_id", hostelId);
  const validWardens = data.wardens.filter((w) => w.name.trim());
  if (validWardens.length > 0) {
    const { error } = await supabase.from("wardens").insert(
      validWardens.map((w, idx) => ({
        hostel_id: hostelId,
        name: w.name.trim(),
        role: w.role,
        phone: w.phone.trim(),
        whatsapp: w.whatsapp.trim() || w.phone.trim(),
        duty_timing: w.duty_timing.trim(),
        languages: w.languages,
        is_primary: idx === 0 ? true : w.is_primary,
      }))
    );
    if (error) throw new Error(`Wardens save failed: ${error.message}`);
  }

  const { error: utilErr } = await supabase
    .from("hostel_utilities")
    .upsert({ hostel_id: hostelId, ...data.utilities });
  if (utilErr) throw new Error(`Utilities save failed: ${utilErr.message}`);

  const { error: mealErr } = await supabase
    .from("meal_plans")
    .upsert({ hostel_id: hostelId, ...data.meal_plan });
  if (mealErr) throw new Error(`Meal plan save failed: ${mealErr.message}`);

  await supabase.from("menu_items").delete().eq("hostel_id", hostelId);
  const nonEmptyMenu = data.menu_items.filter((m) => m.items.length > 0);
  if (nonEmptyMenu.length > 0) {
    const { error } = await supabase.from("menu_items").insert(
      nonEmptyMenu.map((m, idx) => ({
        hostel_id: hostelId,
        day_of_week: m.day_of_week,
        meal_type: m.meal_type,
        items: m.items,
        dish_photo_url: m.dish_photo_url || "",
        sort_order: idx + 1,
      }))
    );
    if (error) throw new Error(`Menu items save failed: ${error.message}`);
  }

  await supabase.from("hostel_facilities").delete().eq("hostel_id", hostelId);
  if (data.facility_ids.length > 0) {
    const { error } = await supabase.from("hostel_facilities").insert(
      data.facility_ids.map((fid) => ({
        hostel_id: hostelId,
        facility_id: fid,
      }))
    );
    if (error) throw new Error(`Facilities save failed: ${error.message}`);
  }

  const { error: rulesErr } = await supabase
    .from("hostel_rules")
    .upsert({ hostel_id: hostelId, ...data.rules });
  if (rulesErr) throw new Error(`Rules save failed: ${rulesErr.message}`);

  const { error: chargesErr } = await supabase
    .from("hostel_charges")
    .upsert({ hostel_id: hostelId, ...data.charges });
  if (chargesErr) throw new Error(`Charges save failed: ${chargesErr.message}`);

  await supabase.from("nearby_places").delete().eq("hostel_id", hostelId);
  const validPlaces = data.nearby_places.filter((p) => p.name.trim());
  if (validPlaces.length > 0) {
    const { error } = await supabase.from("nearby_places").insert(
      validPlaces.map((p) => ({
        hostel_id: hostelId,
        place_type: p.place_type,
        name: p.name.trim(),
        distance_time: p.distance_time.trim(),
        transport_mode: p.transport_mode,
      }))
    );
    if (error) throw new Error(`Nearby places save failed: ${error.message}`);
  }

  return { hostelId, slug: cleanSlug };
}

export function hostelToWizardData(h: HostelWithRelations): HostelWizardFormData {
  return {
    id: h.id,
    slug: h.slug,
    name: h.name,
    area: h.area,
    address: h.address,
    landmark: h.landmark,
    google_maps_url: h.google_maps_url,
    description: h.description,
    gender: h.gender,
    status: h.status,
    verification_level: h.verification_level,
    is_featured: h.is_featured,
    photos: (h.hostel_photos ?? []).map((p) => ({
      url: p.url,
      caption: p.caption,
      is_cover: p.is_cover,
    })),
    rooms: (h.rooms ?? []).map((r) => ({
      room_number: r.room_number,
      floor: r.floor,
      seater_type: r.seater_type,
      total_beds: r.total_beds,
      occupied_beds: r.occupied_beds,
      rent_per_seat: r.rent_per_seat,
      full_room_rent: r.full_room_rent,
      attached_bathroom: r.attached_bathroom,
      balcony: r.balcony,
      cooling_heating: r.cooling_heating,
      furniture: r.furniture,
      status: r.status,
    })),
    wardens: (h.wardens ?? []).map((w) => ({
      name: w.name,
      role: w.role,
      phone: w.phone,
      whatsapp: w.whatsapp,
      duty_timing: w.duty_timing,
      languages: w.languages,
      is_primary: w.is_primary,
    })),
    utilities: h.hostel_utilities ?? {
      main_supply: "WAPDA / PESCO Grid",
      solar_level: "none",
      solar_kw: null,
      has_ups: false,
      has_generator: false,
      backup_hours_per_day: 0,
      backup_supports: ["Lights", "Fans"],
      electricity_bill_type: "included",
      electricity_bill_amount: 0,
      extra_ac_heater_note: "",
      wifi_available: false,
      wifi_provider: "",
      wifi_speed_mbps: null,
      wifi_type: "Fibre",
      wifi_coverage: "All rooms",
      wifi_included_in_rent: true,
      wifi_extra_amount: 0,
      wifi_quality_note: "",
      filtered_water: true,
      hot_water_geyser: false,
      water_24_7: true,
      washroom_type: "Shared",
      washroom_count: 2,
      washroom_cleaning_schedule: "Daily",
    },
    meal_plan: h.meal_plans ?? {
      mess_available: true,
      cooking_allowed: false,
      tea_included: true,
      breakfast_time: "07:00 AM - 08:30 AM",
      lunch_time: "01:00 PM - 02:30 PM",
      dinner_time: "08:00 PM - 09:30 PM",
      meals_per_day: 3,
      food_plan: "optional_extra",
      monthly_mess_charge: 5000,
      guest_meal_price: 200,
      special_diet_notes: "",
      kitchen_hygiene_note: "",
    },
    menu_items: (h.menu_items ?? []).map((m) => ({
      day_of_week: m.day_of_week,
      meal_type: m.meal_type,
      items: m.items,
      dish_photo_url: m.dish_photo_url,
    })),
    facility_ids: (h.facilities ?? []).map((f) => f.id),
    rules: h.hostel_rules ?? {
      curfew_time: "10:30 PM",
      gate_closing_time: "11:00 PM",
      visitors_policy: "Daytime visitors allowed in reception area",
      smoking_policy: "No smoking inside rooms",
      quiet_hours: "11:00 PM - 06:00 AM",
      id_requirement: "CNIC copy + Student ID",
      extra_rules: [],
    },
    charges: h.hostel_charges ?? {
      advance_months: 1,
      security_deposit: 2000,
      refund_policy: "Refundable with 15 days notice prior to checkout",
      monthly_due_date: "5th of every month",
      extra_charges: [],
    },
    nearby_places: (h.nearby_places ?? []).map((p) => ({
      place_type: p.place_type,
      name: p.name,
      distance_time: p.distance_time,
      transport_mode: p.transport_mode,
    })),
  };
}
