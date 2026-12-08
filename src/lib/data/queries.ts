import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  DEFAULT_SITE_SETTINGS,
  SAMPLE_FACILITIES,
  SAMPLE_HOSTELS,
} from "./sample-seed";
import type {
  Facility,
  HostelWithRelations,
  MenuTemplate,
  Profile,
  SiteSettings,
  Warden,
  WardenPublic,
} from "@/types/database";

export async function getCurrentProfile(): Promise<Profile | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (data as Profile) ?? null;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_SITE_SETTINGS;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .single();

    if (error || !data) return DEFAULT_SITE_SETTINGS;
    return data as SiteSettings;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getMasterFacilities(): Promise<Facility[]> {
  if (!isSupabaseConfigured()) return SAMPLE_FACILITIES;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("facilities")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return SAMPLE_FACILITIES;
    return data as Facility[];
  } catch {
    return SAMPLE_FACILITIES;
  }
}

function normalizeHostelRow(raw: Record<string, unknown>): HostelWithRelations {
  const photos = Array.isArray(raw.hostel_photos)
    ? [...raw.hostel_photos].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
      )
    : [];

  const hf = Array.isArray(raw.hostel_facilities) ? raw.hostel_facilities : [];
  const facilities: Facility[] = hf
    .map((item: { facilities?: Facility | null }) => item.facilities)
    .filter((f): f is Facility => Boolean(f));

  const utilRaw = Array.isArray(raw.hostel_utilities)
    ? raw.hostel_utilities[0] ?? null
    : raw.hostel_utilities ?? null;
  const mealRaw = Array.isArray(raw.meal_plans)
    ? raw.meal_plans[0] ?? null
    : raw.meal_plans ?? null;
  const rulesRaw = Array.isArray(raw.hostel_rules)
    ? raw.hostel_rules[0] ?? null
    : raw.hostel_rules ?? null;
  const chargesRaw = Array.isArray(raw.hostel_charges)
    ? raw.hostel_charges[0] ?? null
    : raw.hostel_charges ?? null;

  return {
    ...(raw as unknown as HostelWithRelations),
    hostel_photos: photos,
    rooms: Array.isArray(raw.rooms) ? raw.rooms : [],
    hostel_utilities: utilRaw,
    meal_plans: mealRaw,
    hostel_rules: rulesRaw,
    hostel_charges: chargesRaw,
    menu_items: Array.isArray(raw.menu_items) ? raw.menu_items : [],
    nearby_places: Array.isArray(raw.nearby_places) ? raw.nearby_places : [],
    facilities,
  };
}

export async function getPublishedHostels(): Promise<HostelWithRelations[]> {
  if (!isSupabaseConfigured()) {
    return SAMPLE_HOSTELS;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("hostels")
      .select(
        `
        *,
        hostel_photos (*),
        rooms (*),
        hostel_utilities (*),
        meal_plans (*),
        hostel_facilities (
          facilities (*)
        )
      `
      )
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error || !data) return SAMPLE_HOSTELS;
    return data.map((row) => normalizeHostelRow(row as Record<string, unknown>));
  } catch {
    return SAMPLE_HOSTELS;
  }
}

export async function getFeaturedHostels(): Promise<HostelWithRelations[]> {
  const all = await getPublishedHostels();
  const real = all.filter((h) => !h.is_sample);
  const pool = real.length > 0 ? real : all;
  const featured = pool.filter((h) => h.is_featured);
  return featured.length > 0 ? featured.slice(0, 6) : pool.slice(0, 6);
}

export async function getHostelBySlug(
  slug: string,
  isAuthenticated: boolean
): Promise<HostelWithRelations | null> {
  if (!isSupabaseConfigured()) {
    return SAMPLE_HOSTELS.find((h) => h.slug === slug) ?? null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("hostels")
      .select(
        `
        *,
        hostel_photos (*),
        rooms (*),
        hostel_utilities (*),
        meal_plans (*),
        menu_items (*),
        hostel_rules (*),
        hostel_charges (*),
        nearby_places (*),
        hostel_facilities (
          facilities (*)
        )
      `
      )
      .eq("slug", slug)
      .single();

    if (error || !data) {
      return SAMPLE_HOSTELS.find((h) => h.slug === slug) ?? null;
    }

    const hostel = normalizeHostelRow(data as Record<string, unknown>);

    if (isAuthenticated) {
      const { data: wardens } = await supabase
        .from("wardens")
        .select("*")
        .eq("hostel_id", hostel.id)
        .order("is_primary", { ascending: false });
      hostel.wardens = (wardens as Warden[]) ?? [];
    } else {
      const { data: wardensPublic } = await supabase
        .from("wardens_public")
        .select("*")
        .eq("hostel_id", hostel.id)
        .order("is_primary", { ascending: false });
      hostel.wardens_public = (wardensPublic as WardenPublic[]) ?? [];
    }

    return hostel;
  } catch {
    return SAMPLE_HOSTELS.find((h) => h.slug === slug) ?? null;
  }
}

export async function getHostelsByIds(ids: string[]): Promise<HostelWithRelations[]> {
  if (ids.length === 0) return [];
  if (!isSupabaseConfigured()) {
    return SAMPLE_HOSTELS.filter((h) => ids.includes(h.id));
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("hostels")
      .select(
        `
        *,
        hostel_photos (*),
        rooms (*),
        hostel_utilities (*),
        meal_plans (*),
        hostel_facilities (
          facilities (*)
        )
      `
      )
      .in("id", ids)
      .eq("status", "published");

    if (error || !data) {
      return SAMPLE_HOSTELS.filter((h) => ids.includes(h.id));
    }

    return data.map((row) => normalizeHostelRow(row as Record<string, unknown>));
  } catch {
    return SAMPLE_HOSTELS.filter((h) => ids.includes(h.id));
  }
}

export async function getUserFavouriteIds(userId?: string): Promise<string[]> {
  if (!userId || !isSupabaseConfigured()) return [];

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("favourites")
      .select("hostel_id")
      .eq("user_id", userId);
    return (data ?? []).map((row) => row.hostel_id as string);
  } catch {
    return [];
  }
}

export async function getMenuTemplates(): Promise<MenuTemplate[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("menu_templates")
      .select("*")
      .order("created_at", { ascending: false });
    return (data as MenuTemplate[]) ?? [];
  } catch {
    return [];
  }
}

export async function getHostelByIdForEditor(
  hostelId: string
): Promise<HostelWithRelations | null> {
  if (!isSupabaseConfigured()) {
    return SAMPLE_HOSTELS.find((h) => h.id === hostelId) ?? null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("hostels")
      .select(
        `
        *,
        hostel_photos (*),
        rooms (*),
        wardens (*),
        hostel_utilities (*),
        meal_plans (*),
        menu_items (*),
        hostel_rules (*),
        hostel_charges (*),
        nearby_places (*),
        hostel_facilities (
          facilities (*)
        )
      `
      )
      .eq("id", hostelId)
      .single();

    if (error || !data) return null;
    const normalized = normalizeHostelRow(data as Record<string, unknown>);
    normalized.wardens = Array.isArray((data as Record<string, unknown>).wardens)
      ? ((data as Record<string, unknown>).wardens as Warden[])
      : [];
    return normalized;
  } catch {
    return null;
  }
}
