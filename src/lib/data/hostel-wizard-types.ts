import type {
  DayOfWeek,
  ElectricityBillType,
  FoodPlan,
  HostelStatus,
  MealType,
  RoomFurniture,
  RoomStatus,
  SolarLevel,
  VerificationLevel,
  WardenRole,
} from "@/types/database";

export interface HostelWizardFormData {
  id?: string;
  slug: string;
  name: string;
  area: string;
  address: string;
  landmark: string;
  google_maps_url: string;
  description: string;
  gender: string;
  status: HostelStatus;
  verification_level: VerificationLevel;
  is_featured: boolean;

  photos: Array<{
    url: string;
    caption: string;
    is_cover: boolean;
  }>;

  rooms: Array<{
    room_number: string;
    floor: string;
    seater_type: number;
    total_beds: number;
    occupied_beds: number;
    rent_per_seat: number;
    full_room_rent: number | null;
    attached_bathroom: boolean;
    balcony: boolean;
    cooling_heating: string;
    furniture: RoomFurniture;
    status: RoomStatus;
  }>;

  wardens: Array<{
    name: string;
    role: WardenRole;
    phone: string;
    whatsapp: string;
    duty_timing: string;
    languages: string[];
    is_primary: boolean;
  }>;

  utilities: {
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
  };

  meal_plan: {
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
  };

  menu_items: Array<{
    day_of_week: DayOfWeek;
    meal_type: MealType;
    items: string[];
    dish_photo_url: string;
  }>;

  facility_ids: string[];

  rules: {
    curfew_time: string;
    gate_closing_time: string;
    visitors_policy: string;
    smoking_policy: string;
    quiet_hours: string;
    id_requirement: string;
    extra_rules: string[];
  };

  charges: {
    advance_months: number;
    security_deposit: number;
    refund_policy: string;
    monthly_due_date: string;
    extra_charges: Array<{ name: string; amount: number }>;
  };

  nearby_places: Array<{
    place_type: "college" | "bus_stop" | "market" | "hospital" | "mosque" | "other";
    name: string;
    distance_time: string;
    transport_mode: "walk" | "ride";
  }>;
}

export function slugifyHostelName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 55);
  return base || `hostel-${Date.now()}`;
}

export function createEmptyWizardData(): HostelWizardFormData {
  return {
    slug: "",
    name: "",
    area: "",
    address: "",
    landmark: "",
    google_maps_url: "",
    description: "",
    gender: "male_students",
    status: "pending",
    verification_level: "none",
    is_featured: false,
    photos: [],
    rooms: [
      {
        room_number: "101",
        floor: "Ground",
        seater_type: 3,
        total_beds: 3,
        occupied_beds: 0,
        rent_per_seat: 4500,
        full_room_rent: null,
        attached_bathroom: false,
        balcony: false,
        cooling_heating: "Ceiling Fan",
        furniture: {
          bed: true,
          mattress: true,
          cupboard: true,
          study_table: false,
          chair: false,
          shelf: false,
        },
        status: "available",
      },
    ],
    wardens: [
      {
        name: "",
        role: "warden",
        phone: "",
        whatsapp: "",
        duty_timing: "08:00 AM - 10:00 PM",
        languages: ["Pashto", "Urdu"],
        is_primary: true,
      },
    ],
    utilities: {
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
      wifi_available: true,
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
      washroom_type: "Attached & Shared",
      washroom_count: 4,
      washroom_cleaning_schedule: "Daily",
    },
    meal_plan: {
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
    menu_items: [],
    facility_ids: [],
    rules: {
      curfew_time: "10:30 PM",
      gate_closing_time: "11:00 PM",
      visitors_policy: "Daytime visitors allowed in reception area",
      smoking_policy: "No smoking inside rooms",
      quiet_hours: "11:00 PM - 06:00 AM",
      id_requirement: "CNIC copy + Student ID",
      extra_rules: [],
    },
    charges: {
      advance_months: 1,
      security_deposit: 2000,
      refund_policy: "Refundable with 15 days notice prior to checkout",
      monthly_due_date: "5th of every month",
      extra_charges: [],
    },
    nearby_places: [],
  };
}
