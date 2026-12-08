-- =============================================================================
-- Bannu Hostel Hub - Phase 1 Database Schema
-- Compatible with Supabase Postgres (Free Tier Friendly)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger function for updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- -----------------------------------------------------------------------------
-- 1. PROFILES (extends auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  mobile TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'owner', 'admin')),
  owner_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_mobile ON public.profiles(mobile);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Automatically create a profile row when a user signs up in Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT;
BEGIN
  v_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'student');
  IF v_role NOT IN ('student', 'owner') THEN
    v_role := 'student';
  END IF;

  INSERT INTO public.profiles (id, full_name, email, mobile, role, owner_approved)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data ->> 'mobile', ''),
    v_role,
    FALSE
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = CASE WHEN public.profiles.full_name = '' THEN EXCLUDED.full_name ELSE public.profiles.full_name END,
    mobile = CASE WHEN public.profiles.mobile = '' THEN EXCLUDED.mobile ELSE public.profiles.mobile END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Helper function to check current user's role safely in RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Helper for mobile-number login resolution (returns email for a matching mobile)
CREATE OR REPLACE FUNCTION public.resolve_login_email(p_identifier TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean TEXT;
  v_email TEXT;
BEGIN
  v_clean := TRIM(p_identifier);
  IF POSITION('@' IN v_clean) > 0 THEN
    RETURN v_clean;
  END IF;

  SELECT email INTO v_email
  FROM public.profiles
  WHERE REPLACE(REPLACE(mobile, '-', ''), ' ', '') = REPLACE(REPLACE(v_clean, '-', ''), ' ', '')
  LIMIT 1;

  RETURN v_email;
END;
$$;

GRANT EXECUTE ON FUNCTION public.resolve_login_email(TEXT) TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 2. HOSTELS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.hostels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  area TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  landmark TEXT NOT NULL DEFAULT '',
  google_maps_url TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  gender TEXT NOT NULL DEFAULT 'male_students',
  verification_level TEXT NOT NULL DEFAULT 'none' CHECK (verification_level IN ('none', 'basic', 'verified')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'published')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  rejection_note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hostels_status ON public.hostels(status);
CREATE INDEX IF NOT EXISTS idx_hostels_area ON public.hostels(area);
CREATE INDEX IF NOT EXISTS idx_hostels_featured ON public.hostels(is_featured) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_hostels_owner ON public.hostels(owner_id);

CREATE TRIGGER trg_hostels_updated_at
  BEFORE UPDATE ON public.hostels
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 3. HOSTEL PHOTOS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.hostel_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hostel_id UUID NOT NULL REFERENCES public.hostels(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_cover BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hostel_photos_hostel ON public.hostel_photos(hostel_id, sort_order);

-- -----------------------------------------------------------------------------
-- 4. ROOMS AND SEATERS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hostel_id UUID NOT NULL REFERENCES public.hostels(id) ON DELETE CASCADE,
  room_number TEXT NOT NULL,
  floor TEXT NOT NULL DEFAULT 'Ground',
  seater_type INTEGER NOT NULL CHECK (seater_type >= 1 AND seater_type <= 12),
  total_beds INTEGER NOT NULL CHECK (total_beds >= 1),
  occupied_beds INTEGER NOT NULL DEFAULT 0 CHECK (occupied_beds >= 0),
  available_beds INTEGER GENERATED ALWAYS AS (GREATEST(total_beds - occupied_beds, 0)) STORED,
  rent_per_seat INTEGER NOT NULL CHECK (rent_per_seat >= 0),
  full_room_rent INTEGER CHECK (full_room_rent IS NULL OR full_room_rent >= 0),
  attached_bathroom BOOLEAN NOT NULL DEFAULT FALSE,
  balcony BOOLEAN NOT NULL DEFAULT FALSE,
  cooling_heating TEXT NOT NULL DEFAULT 'Fan',
  furniture JSONB NOT NULL DEFAULT '{"bed": true, "mattress": true, "cupboard": true, "study_table": false, "chair": false, "shelf": false}'::jsonb,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'full', 'maintenance')),
  photos TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rooms_hostel ON public.rooms(hostel_id);
CREATE INDEX IF NOT EXISTS idx_rooms_seater ON public.rooms(seater_type);

CREATE TRIGGER trg_rooms_updated_at
  BEFORE UPDATE ON public.rooms
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 5. WARDENS / CONTACTS (phone & WhatsApp hidden from unauthenticated users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.wardens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hostel_id UUID NOT NULL REFERENCES public.hostels(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'warden' CHECK (role IN ('warden', 'owner', 'manager', 'caretaker')),
  phone TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  duty_timing TEXT NOT NULL DEFAULT '',
  languages TEXT[] NOT NULL DEFAULT ARRAY['Urdu', 'Pashto'],
  photo_url TEXT NOT NULL DEFAULT '',
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wardens_hostel ON public.wardens(hostel_id);

-- Public-safe view (omits phone & whatsapp completely for logged-out visitors)
CREATE OR REPLACE VIEW public.wardens_public AS
SELECT
  w.id,
  w.hostel_id,
  w.name,
  w.role,
  w.duty_timing,
  w.languages,
  w.photo_url,
  w.is_primary
FROM public.wardens w
JOIN public.hostels h ON h.id = w.hostel_id
WHERE h.status = 'published';

GRANT SELECT ON public.wardens_public TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 6. HOSTEL UTILITIES (Electricity, Wi-Fi, Water & Washrooms)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.hostel_utilities (
  hostel_id UUID PRIMARY KEY REFERENCES public.hostels(id) ON DELETE CASCADE,
  -- Electricity & Power
  main_supply TEXT NOT NULL DEFAULT 'WAPDA / Grid',
  solar_level TEXT NOT NULL DEFAULT 'none' CHECK (solar_level IN ('none', 'partial', 'full')),
  solar_kw NUMERIC(6, 2),
  has_ups BOOLEAN NOT NULL DEFAULT FALSE,
  has_generator BOOLEAN NOT NULL DEFAULT FALSE,
  backup_hours_per_day INTEGER NOT NULL DEFAULT 0,
  backup_supports TEXT[] NOT NULL DEFAULT ARRAY['Lights', 'Fans'],
  electricity_bill_type TEXT NOT NULL DEFAULT 'included' CHECK (electricity_bill_type IN ('included', 'extra_fixed', 'per_unit', 'per_student')),
  electricity_bill_amount INTEGER NOT NULL DEFAULT 0,
  extra_ac_heater_note TEXT NOT NULL DEFAULT '',
  -- Wi-Fi & Internet
  wifi_available BOOLEAN NOT NULL DEFAULT FALSE,
  wifi_provider TEXT NOT NULL DEFAULT '',
  wifi_speed_mbps INTEGER,
  wifi_type TEXT NOT NULL DEFAULT 'Fibre' CHECK (wifi_type IN ('Fibre', 'DSL', 'Mobile data', 'Other')),
  wifi_coverage TEXT NOT NULL DEFAULT 'All rooms' CHECK (wifi_coverage IN ('All rooms', 'Common area only')),
  wifi_included_in_rent BOOLEAN NOT NULL DEFAULT TRUE,
  wifi_extra_amount INTEGER NOT NULL DEFAULT 0,
  wifi_quality_note TEXT NOT NULL DEFAULT '',
  -- Water & Washrooms
  filtered_water BOOLEAN NOT NULL DEFAULT FALSE,
  hot_water_geyser BOOLEAN NOT NULL DEFAULT FALSE,
  water_24_7 BOOLEAN NOT NULL DEFAULT TRUE,
  washroom_type TEXT NOT NULL DEFAULT 'Shared & Attached',
  washroom_count INTEGER NOT NULL DEFAULT 1,
  washroom_cleaning_schedule TEXT NOT NULL DEFAULT 'Daily',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_hostel_utilities_updated_at
  BEFORE UPDATE ON public.hostel_utilities
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 7. MEAL PLANS & WEEKLY MENU BUILDER
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.meal_plans (
  hostel_id UUID PRIMARY KEY REFERENCES public.hostels(id) ON DELETE CASCADE,
  mess_available BOOLEAN NOT NULL DEFAULT TRUE,
  cooking_allowed BOOLEAN NOT NULL DEFAULT FALSE,
  tea_included BOOLEAN NOT NULL DEFAULT TRUE,
  breakfast_time TEXT NOT NULL DEFAULT '07:00 AM - 08:30 AM',
  lunch_time TEXT NOT NULL DEFAULT '01:00 PM - 02:30 PM',
  dinner_time TEXT NOT NULL DEFAULT '08:00 PM - 09:30 PM',
  meals_per_day INTEGER NOT NULL DEFAULT 3 CHECK (meals_per_day IN (1, 2, 3)),
  food_plan TEXT NOT NULL DEFAULT 'optional_extra' CHECK (food_plan IN ('included', 'optional_extra', 'not_available')),
  monthly_mess_charge INTEGER NOT NULL DEFAULT 0,
  guest_meal_price INTEGER NOT NULL DEFAULT 0,
  special_diet_notes TEXT NOT NULL DEFAULT '',
  kitchen_hygiene_note TEXT NOT NULL DEFAULT '',
  menu_photo_url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.meal_plans
  ADD COLUMN IF NOT EXISTS menu_photo_url TEXT NOT NULL DEFAULT '';

CREATE TRIGGER trg_meal_plans_updated_at
  BEFORE UPDATE ON public.meal_plans
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hostel_id UUID NOT NULL REFERENCES public.hostels(id) ON DELETE CASCADE,
  day_of_week TEXT NOT NULL CHECK (day_of_week IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')),
  meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'tea_snack')),
  items TEXT[] NOT NULL DEFAULT '{}',
  dish_photo_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE (hostel_id, day_of_week, meal_type)
);

CREATE INDEX IF NOT EXISTS idx_menu_items_hostel ON public.menu_items(hostel_id);

CREATE TABLE IF NOT EXISTS public.menu_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  template_data JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 8. FACILITIES MASTER & HOSTEL FACILITIES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  icon_key TEXT NOT NULL DEFAULT 'check',
  category TEXT NOT NULL DEFAULT 'general',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.hostel_facilities (
  hostel_id UUID NOT NULL REFERENCES public.hostels(id) ON DELETE CASCADE,
  facility_id UUID NOT NULL REFERENCES public.facilities(id) ON DELETE CASCADE,
  PRIMARY KEY (hostel_id, facility_id)
);

-- -----------------------------------------------------------------------------
-- 9. HOSTEL RULES, CHARGES & NEARBY PLACES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.hostel_rules (
  hostel_id UUID PRIMARY KEY REFERENCES public.hostels(id) ON DELETE CASCADE,
  curfew_time TEXT NOT NULL DEFAULT '10:30 PM',
  gate_closing_time TEXT NOT NULL DEFAULT '11:00 PM',
  visitors_policy TEXT NOT NULL DEFAULT 'Daytime visitors allowed in common area with ID',
  smoking_policy TEXT NOT NULL DEFAULT 'Strictly prohibited inside rooms',
  quiet_hours TEXT NOT NULL DEFAULT '11:00 PM - 06:00 AM',
  id_requirement TEXT NOT NULL DEFAULT 'Original CNIC copy + Student ID card',
  extra_rules TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS public.hostel_charges (
  hostel_id UUID PRIMARY KEY REFERENCES public.hostels(id) ON DELETE CASCADE,
  advance_months INTEGER NOT NULL DEFAULT 1,
  security_deposit INTEGER NOT NULL DEFAULT 0,
  refund_policy TEXT NOT NULL DEFAULT 'Refundable upon 15 days prior notice if room is undamaged',
  monthly_due_date TEXT NOT NULL DEFAULT '5th of every month',
  extra_charges JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS public.nearby_places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hostel_id UUID NOT NULL REFERENCES public.hostels(id) ON DELETE CASCADE,
  place_type TEXT NOT NULL DEFAULT 'college' CHECK (place_type IN ('college', 'bus_stop', 'market', 'hospital', 'mosque', 'other')),
  name TEXT NOT NULL,
  distance_time TEXT NOT NULL,
  transport_mode TEXT NOT NULL DEFAULT 'walk' CHECK (transport_mode IN ('walk', 'ride'))
);

CREATE INDEX IF NOT EXISTS idx_nearby_places_hostel ON public.nearby_places(hostel_id);

-- -----------------------------------------------------------------------------
-- 10. STUDENT FAVOURITES, REPORTS, CONTACT MESSAGES, ANALYTICS, SETTINGS, PRIVATE VERIFICATION
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.favourites (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  hostel_id UUID NOT NULL REFERENCES public.hostels(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, hostel_id)
);

CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hostel_id UUID NOT NULL REFERENCES public.hostels(id) ON DELETE CASCADE,
  reporter_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  admin_note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL CHECK (event_type IN ('search', 'filter_use', 'compare_use', 'favourite_saved', 'call_click', 'whatsapp_click', 'hostel_view')),
  hostel_id UUID REFERENCES public.hostels(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON public.analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_hostel ON public.analytics_events(hostel_id);
CREATE INDEX IF NOT EXISTS idx_analytics_created ON public.analytics_events(created_at DESC);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_name TEXT NOT NULL DEFAULT 'Bannu Hostel Hub',
  tagline TEXT NOT NULL DEFAULT 'Find Your Hostel. Feel at Home.',
  contact_phone TEXT NOT NULL DEFAULT '+92 333 0000000',
  contact_whatsapp TEXT NOT NULL DEFAULT '+92 333 0000000',
  contact_email TEXT NOT NULL DEFAULT 'info@bannuhostelhub.pk',
  office_address TEXT NOT NULL DEFAULT 'Bannu City, Khyber Pakhtunkhwa, Pakistan',
  social_links JSONB NOT NULL DEFAULT '{"facebook": "", "instagram": "", "tiktok": "", "whatsapp": ""}'::jsonb,
  hero_title TEXT NOT NULL DEFAULT 'Find Your Hostel. Feel at Home.',
  hero_subtitle TEXT NOT NULL DEFAULT 'Compare verified student hostels across Bannu City with transparent rent, real photos, electricity backup, Wi-Fi details, and weekly food menus.',
  about_text TEXT NOT NULL DEFAULT 'Bannu Hostel Hub is a student accommodation website that helps students find suitable and affordable hostels in Bannu City, Pakistan. Every year, students come to Bannu from different cities, villages and districts to study. Many do not know which hostels are good, what rent is reasonable, or what facilities are available. Our platform brings hostel information together in one place so students can view room details, monthly rent, photos, food menus, Wi-Fi, electricity, solar power and other facilities, compare hostels, and choose according to their needs and budget. Our mission is to make hostel searching easier, more transparent and more convenient for every student coming to Bannu.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Strictly Admin-Only Private Verification (CNIC & physical inspection records)
CREATE TABLE IF NOT EXISTS public.private_verification (
  hostel_id UUID PRIMARY KEY REFERENCES public.hostels(id) ON DELETE CASCADE,
  owner_cnic TEXT NOT NULL DEFAULT '',
  visit_date DATE,
  verifier_name TEXT NOT NULL DEFAULT '',
  verification_notes TEXT NOT NULL DEFAULT '',
  proof_photo_urls TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_private_verification_updated_at
  BEFORE UPDATE ON public.private_verification
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
