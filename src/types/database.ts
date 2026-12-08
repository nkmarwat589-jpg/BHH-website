export type UserRole = "student" | "owner" | "admin";
export type VerificationLevel = "none" | "basic" | "verified";
export type HostelStatus = "draft" | "pending" | "published";
export type WardenRole = "warden" | "owner" | "manager" | "caretaker";
export type RoomStatus = "available" | "full" | "maintenance";
export type SolarLevel = "none" | "partial" | "full";
export type ElectricityBillType = "included" | "extra_fixed" | "per_unit" | "per_student";
export type FoodPlan = "included" | "optional_extra" | "not_available";
export type DayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";
export type MealType = "breakfast" | "lunch" | "dinner" | "tea_snack";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  mobile: string;
  role: UserRole;
  owner_approved: boolean;
  created_at: string;
  updated_at: string;
}

export interface Hostel {
  id: string;
  owner_id: string | null;
  slug: string;
  name: string;
  area: string;
  address: string;
  landmark: string;
  google_maps_url: string;
  description: string;
  gender: string;
  verification_level: VerificationLevel;
  status: HostelStatus;
  is_featured: boolean;
  is_sample: boolean;
  rejection_note: string;
  created_at: string;
  updated_at: string;
}

export interface HostelPhoto {
  id: string;
  hostel_id: string;
  url: string;
  caption: string;
  sort_order: number;
  is_cover: boolean;
}

export interface RoomFurniture {
  bed: boolean;
  mattress: boolean;
  cupboard: boolean;
  study_table: boolean;
  chair: boolean;
  shelf: boolean;
}

export interface Room {
  id: string;
  hostel_id: string;
  room_number: string;
  floor: string;
  seater_type: number;
  total_beds: number;
  occupied_beds: number;
  available_beds: number;
  rent_per_seat: number;
  full_room_rent: number | null;
  attached_bathroom: boolean;
  balcony: boolean;
  cooling_heating: string;
  furniture: RoomFurniture;
  status: RoomStatus;
  photos: string[];
}

export interface WardenPublic {
  id: string;
  hostel_id: string;
  name: string;
  role: WardenRole;
  duty_timing: string;
  languages: string[];
  photo_url: string;
  is_primary: boolean;
}

export interface Warden extends WardenPublic {
  phone: string;
  whatsapp: string;
}

export interface HostelUtilities {
  hostel_id: string;
  main_supply: string;
  solar_level: SolarLevel;
  solar_kw: number | null;
  has_ups: boolean;
  has_generator: boolean;
  backup_hours_per_day: number;
  backup_supports: string[];
  electricity_bill_type: ElectricityBillType;
  electricity_bill_amount: number;
  extra_ac_heater_note: string;
  wifi_available: boolean;
  wifi_provider: string;
  wifi_speed_mbps: number | null;
  wifi_type: "Fibre" | "DSL" | "Mobile data" | "Other";
  wifi_coverage: "All rooms" | "Common area only";
  wifi_included_in_rent: boolean;
  wifi_extra_amount: number;
  wifi_quality_note: string;
  filtered_water: boolean;
  hot_water_geyser: boolean;
  water_24_7: boolean;
  washroom_type: string;
  washroom_count: number;
  washroom_cleaning_schedule: string;
}

export interface MealPlan {
  hostel_id: string;
  mess_available: boolean;
  cooking_allowed: boolean;
  tea_included: boolean;
  breakfast_time: string;
  lunch_time: string;
  dinner_time: string;
  meals_per_day: 1 | 2 | 3;
  food_plan: FoodPlan;
  monthly_mess_charge: number;
  guest_meal_price: number;
  special_diet_notes: string;
  kitchen_hygiene_note: string;
  menu_photo_url?: string | null;
}

export interface MenuItem {
  id: string;
  hostel_id: string;
  day_of_week: DayOfWeek;
  meal_type: MealType;
  items: string[];
  dish_photo_url: string;
  sort_order: number;
}

export interface MenuTemplate {
  id: string;
  name: string;
  description: string;
  template_data: Array<{
    day: DayOfWeek;
    breakfast?: string[];
    lunch?: string[];
    dinner?: string[];
    tea_snack?: string[];
  }>;
}

export interface Facility {
  id: string;
  name: string;
  icon_key: string;
  category: string;
  sort_order: number;
  is_active: boolean;
}

export interface HostelRules {
  hostel_id: string;
  curfew_time: string;
  gate_closing_time: string;
  visitors_policy: string;
  smoking_policy: string;
  quiet_hours: string;
  id_requirement: string;
  extra_rules: string[];
}

export interface ExtraCharge {
  name: string;
  amount: number;
}

export interface HostelCharges {
  hostel_id: string;
  advance_months: number;
  security_deposit: number;
  refund_policy: string;
  monthly_due_date: string;
  extra_charges: ExtraCharge[];
}

export interface NearbyPlace {
  id: string;
  hostel_id: string;
  place_type: "college" | "bus_stop" | "market" | "hospital" | "mosque" | "other";
  name: string;
  distance_time: string;
  transport_mode: "walk" | "ride";
}

export interface SiteSettings {
  id: number;
  site_name: string;
  tagline: string;
  contact_phone: string;
  contact_whatsapp: string;
  contact_email: string;
  office_address: string;
  social_links: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    whatsapp?: string;
  };
  hero_title: string;
  hero_subtitle: string;
  about_text: string;
}

export interface Report {
  id: string;
  hostel_id: string;
  reporter_id: string | null;
  reason: string;
  details: string;
  status: "open" | "resolved" | "dismissed";
  admin_note: string;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  mobile: string;
  subject: string;
  message: string;
  status: "unread" | "read" | "replied";
  created_at: string;
}

export interface PrivateVerification {
  hostel_id: string;
  owner_cnic: string;
  visit_date: string | null;
  verifier_name: string;
  verification_notes: string;
  proof_photo_urls: string[];
}

export interface HostelWithRelations extends Hostel {
  hostel_photos: HostelPhoto[];
  rooms: Room[];
  hostel_utilities: HostelUtilities | null;
  meal_plans: MealPlan | null;
  menu_items?: MenuItem[];
  facilities?: Facility[];
  hostel_rules?: HostelRules | null;
  hostel_charges?: HostelCharges | null;
  nearby_places?: NearbyPlace[];
  wardens_public?: WardenPublic[];
  wardens?: Warden[];
}
