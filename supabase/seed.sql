-- =============================================================================
-- Bannu Hostel Hub - Phase 1 Seed Data
-- Includes:
--   1. Site Settings
--   2. Master Facilities List
--   3. Sample Menu Template
--   4. Default Admin Account (CHANGE CREDENTIALS IMMEDIATELY AFTER FIRST LOGIN)
--   5. Two Complete Sample Hostels (marked is_sample = true for easy editing/removal)
-- =============================================================================

-- 1. SITE SETTINGS
INSERT INTO public.site_settings (
  id,
  site_name,
  tagline,
  contact_phone,
  contact_whatsapp,
  contact_email,
  office_address,
  social_links,
  hero_title,
  hero_subtitle,
  about_text
) VALUES (
  1,
  'Bannu Hostel Hub',
  'Find Your Hostel. Feel at Home.',
  '+92 333 0000100',
  '+92 333 0000100',
  'info@bannuhostelhub.pk',
  'Township & University Road, Bannu City, Khyber Pakhtunkhwa, Pakistan',
  '{"facebook": "https://facebook.com", "instagram": "https://instagram.com", "tiktok": "https://tiktok.com", "whatsapp": "https://wa.me/923330000100"}'::jsonb,
  'Find Your Hostel. Feel at Home.',
  'Discover honest, comparable student hostels across Bannu City — real photos, monthly rent in PKR, room seaters, solar & electricity backup, Wi-Fi, and weekly mess menus in one place.',
  'Bannu Hostel Hub is a student accommodation website that helps students find suitable and affordable hostels in Bannu City, Pakistan. Every year, students come to Bannu from different cities, villages and districts to study. Many do not know which hostels are good, what rent is reasonable, or what facilities are available. Our platform brings hostel information together in one place so students can view room details, monthly rent, photos, food menus, Wi-Fi, electricity, solar power and other facilities, compare hostels, and choose according to their needs and budget. Our mission is to make hostel searching easier, more transparent and more convenient for every student coming to Bannu.'
)
ON CONFLICT (id) DO NOTHING;

-- 2. MASTER FACILITIES LIST
INSERT INTO public.facilities (id, name, icon_key, category, sort_order, is_active) VALUES
  ('11111111-1111-1111-1111-111111110001', 'Wi-Fi Internet', 'wifi', 'connectivity', 1, TRUE),
  ('11111111-1111-1111-1111-111111110002', 'Solar Power', 'sun', 'power', 2, TRUE),
  ('11111111-1111-1111-1111-111111110003', 'UPS Backup', 'battery-charging', 'power', 3, TRUE),
  ('11111111-1111-1111-1111-111111110004', 'Backup Generator', 'zap', 'power', 4, TRUE),
  ('11111111-1111-1111-1111-111111110005', 'Mess / Food Plan', 'utensils', 'food', 5, TRUE),
  ('11111111-1111-1111-1111-111111110006', 'Hot Water / Geyser', 'flame', 'water', 6, TRUE),
  ('11111111-1111-1111-1111-111111110007', 'Filtered Drinking Water', 'droplets', 'water', 7, TRUE),
  ('11111111-1111-1111-1111-111111110008', 'Laundry Service', 'shirt', 'living', 8, TRUE),
  ('11111111-1111-1111-1111-111111110009', 'CCTV Cameras', 'video', 'security', 9, TRUE),
  ('11111111-1111-1111-1111-111111110010', '24/7 Security Guard', 'shield-check', 'security', 10, TRUE),
  ('11111111-1111-1111-1111-111111110011', 'Study Room', 'book-open', 'study', 11, TRUE),
  ('11111111-1111-1111-1111-111111110012', 'Prayer Room / Mosque Nearby', 'moon', 'living', 12, TRUE),
  ('11111111-1111-1111-1111-111111110013', 'Bike / Car Parking', 'car', 'living', 13, TRUE),
  ('11111111-1111-1111-1111-111111110014', 'Common Room / TV', 'tv', 'living', 14, TRUE),
  ('11111111-1111-1111-1111-111111110015', 'Tea Corner', 'coffee', 'food', 15, TRUE),
  ('11111111-1111-1111-1111-111111110016', 'Ironing Station', 'sparkles', 'living', 16, TRUE),
  ('11111111-1111-1111-1111-111111110017', 'Electricity', 'plug-zap', 'power', 17, TRUE),
  ('11111111-1111-1111-1111-111111110018', 'Cold Water', 'snowflake', 'water', 18, TRUE)
ON CONFLICT (name) DO NOTHING;

-- 3. SAMPLE MENU TEMPLATE
INSERT INTO public.menu_templates (id, name, description, template_data) VALUES (
  '22222222-2222-2222-2222-222222220001',
  'Standard Pakistani Student Mess (7 Days)',
  'Balanced weekly student hostel menu with Paratha/Chai breakfasts and traditional lunches & dinners.',
  '[
    {"day": "monday", "breakfast": ["Paratha + Fried Egg + Tea"], "lunch": ["Daal Chana + Roti + Salad"], "dinner": ["Chicken Karahi + Naan"]},
    {"day": "tuesday", "breakfast": ["Paratha + Omelette + Tea"], "lunch": ["Aloo Matar + Roti"], "dinner": ["Beef Keema + Roti + Raita"]},
    {"day": "wednesday", "breakfast": ["Bread + Jam + Boiled Egg + Tea"], "lunch": ["Mix Sabzi + Roti"], "dinner": ["Chicken Biryani + Raita"]},
    {"day": "thursday", "breakfast": ["Paratha + Chana + Tea"], "lunch": ["Daal Masoor + Steamed Rice"], "dinner": ["Aloo Gosht + Roti"]},
    {"day": "friday", "breakfast": ["Halwa Puri / Paratha + Tea"], "lunch": ["Chicken Pulao + Salad + Raita"], "dinner": ["Daal Fry + Roti"]},
    {"day": "saturday", "breakfast": ["Paratha + Egg + Tea"], "lunch": ["Rajma / Lobia + Rice"], "dinner": ["Chicken Qorma + Naan"]},
    {"day": "sunday", "breakfast": ["Aloo Paratha + Yogurt + Tea"], "lunch": ["Chana Masala + Roti"], "dinner": ["Special Chicken Karahi + Naan + Cold Drink"]}
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 4. DEFAULT ADMIN ACCOUNT (Sample credentials — change email/password in Supabase Auth!)
-- Email: admin@bannuhostelhub.pk | Password: ChangeMe123!
DO $$
DECLARE
  v_admin_id UUID := '00000000-0000-0000-0000-000000000001';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@bannuhostelhub.pk') THEN
    INSERT INTO auth.users (
      id,
      instance_id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      recovery_token,
      email_change,
      email_change_token_new,
      email_change_token_current,
      reauthentication_token,
      phone_change,
      phone_change_token
    ) VALUES (
      v_admin_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'admin@bannuhostelhub.pk',
      crypt('ChangeMe123!', gen_salt('bf')),
      NOW(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Platform Admin","mobile":"+923330000100","role":"admin"}'::jsonb,
      NOW(),
      NOW(),
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      ''
    );
  END IF;

  INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at)
  SELECT
    u.id, u.id, u.id::text,
    jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true, 'phone_verified', false),
    'email', NOW(), NOW()
  FROM auth.users u
  WHERE u.email = 'admin@bannuhostelhub.pk'
    AND NOT EXISTS (SELECT 1 FROM auth.identities i WHERE i.user_id = u.id AND i.provider = 'email');

  INSERT INTO public.profiles (id, full_name, email, mobile, role, owner_approved)
  SELECT id, 'Platform Admin', email, '+923330000100', 'admin', TRUE
  FROM auth.users
  WHERE email = 'admin@bannuhostelhub.pk'
  ON CONFLICT (id) DO UPDATE SET role = 'admin', owner_approved = TRUE;
END $$;

-- 5. SAMPLE HOSTEL 1 (VERIFIED, FULL SOLAR + UPS, SAMPLE DATA)
INSERT INTO public.hostels (
  id, slug, name, area, address, landmark, google_maps_url, description,
  gender, verification_level, status, is_featured, is_sample
) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001',
  'sample-al-madina-student-hostel-township',
  'Sample Data: Al-Madina Student Hostel',
  'Bannu Township',
  'Plot 14, Street 3, Phase 1, Bannu Township, Bannu',
  'Near Township Degree College & Main Bus Stop',
  'https://maps.google.com/?q=Bannu+Township+KPK+Pakistan',
  'Sample listing for demonstration. Clean, quiet student hostel designed for college and university students coming from surrounding districts. Features full solar + UPS backup, fibre Wi-Fi across all floors, and hygienic daily mess.',
  'male_students',
  'verified',
  'published',
  TRUE,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hostel_photos (hostel_id, url, caption, sort_order, is_cover) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '/images/samples/hostel-1-exterior.svg', 'Front building & main entrance (Sample photo)', 1, TRUE),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '/images/samples/hostel-1-room.svg', 'Furnished 2-seater & 3-seater study room (Sample photo)', 2, FALSE),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '/images/samples/hostel-1-solar.svg', 'Rooftop solar panels & battery backup (Sample photo)', 3, FALSE),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '/images/samples/hostel-1-mess.svg', 'Clean student dining hall (Sample photo)', 4, FALSE);

INSERT INTO public.rooms (hostel_id, room_number, floor, seater_type, total_beds, occupied_beds, rent_per_seat, full_room_rent, attached_bathroom, balcony, cooling_heating, furniture, status) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '101', 'Ground', 2, 2, 1, 7500, 14500, TRUE, FALSE, 'Air Cooler + Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": true, "chair": true, "shelf": true}'::jsonb, 'available'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '102', 'Ground', 2, 2, 2, 7500, 14500, TRUE, FALSE, 'Air Cooler + Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": true, "chair": true, "shelf": true}'::jsonb, 'full'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '103', 'Ground', 3, 3, 2, 5500, 16000, TRUE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": true, "chair": true, "shelf": false}'::jsonb, 'available'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '201', '1st Floor', 3, 3, 1, 5500, 16000, TRUE, TRUE, 'Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": true, "chair": true, "shelf": true}'::jsonb, 'available'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '202', '1st Floor', 4, 4, 2, 4200, 16000, FALSE, TRUE, 'Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": false, "chair": true, "shelf": false}'::jsonb, 'available'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '203', '1st Floor', 4, 4, 3, 4200, 16000, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": false, "chair": true, "shelf": false}'::jsonb, 'available'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '204', '1st Floor', 4, 4, 4, 4000, 15500, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'full');

INSERT INTO public.wardens (hostel_id, name, role, phone, whatsapp, duty_timing, languages, is_primary) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'Haji Muhammad Tariq (Sample)', 'warden', '+923000001101', '+923000001101', '08:00 AM - 10:00 PM', ARRAY['Pashto', 'Urdu'], TRUE),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'Usman Khan (Sample)', 'manager', '+923330001102', '+923330001102', '09:00 AM - 06:00 PM', ARRAY['Pashto', 'Urdu', 'English'], FALSE);

INSERT INTO public.hostel_utilities (
  hostel_id, main_supply, solar_level, solar_kw, has_ups, has_generator, backup_hours_per_day, backup_supports,
  electricity_bill_type, electricity_bill_amount, extra_ac_heater_note,
  wifi_available, wifi_provider, wifi_speed_mbps, wifi_type, wifi_coverage, wifi_included_in_rent, wifi_extra_amount, wifi_quality_note,
  filtered_water, hot_water_geyser, water_24_7, washroom_type, washroom_count, washroom_cleaning_schedule
) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001',
  'WAPDA / PESCO Grid', 'full', 10.0, TRUE, FALSE, 12, ARRAY['Lights', 'Fans', 'Charging', 'Wi-Fi Router'],
  'included', 0, 'Room electric heater or personal AC charged separately per meter (Rs. 1,500/mo approx. in peak season).',
  TRUE, 'PTCL Flash Fiber', 50, 'Fibre', 'All rooms', TRUE, 0, 'Stable speed suitable for online lectures, Zoom, and research downloads.',
  TRUE, TRUE, TRUE, 'Attached & Shared', 10, 'Cleaned daily at 9:00 AM'
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.meal_plans (
  hostel_id, mess_available, cooking_allowed, tea_included, breakfast_time, lunch_time, dinner_time,
  meals_per_day, food_plan, monthly_mess_charge, guest_meal_price, special_diet_notes, kitchen_hygiene_note
) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001',
  TRUE, FALSE, TRUE, '07:00 AM - 08:30 AM', '01:00 PM - 02:30 PM', '08:00 PM - 09:30 PM',
  3, 'optional_extra', 5500, 220, 'Lighter spice option available upon request for students.', 'Filtered water used for cooking; covered dining area inspected weekly by warden.'
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.menu_items (hostel_id, day_of_week, meal_type, items, sort_order) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'monday', 'breakfast', ARRAY['Paratha', 'Fried Egg', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'monday', 'lunch', ARRAY['Daal Chana', 'Tandoori Roti', 'Fresh Salad'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'monday', 'dinner', ARRAY['Chicken Karahi', 'Naan'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'tuesday', 'breakfast', ARRAY['Paratha', 'Omelette', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'tuesday', 'lunch', ARRAY['Aloo Matar', 'Roti'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'tuesday', 'dinner', ARRAY['Beef Keema', 'Roti', 'Raita'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'wednesday', 'breakfast', ARRAY['Bread & Jam', 'Boiled Egg', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'wednesday', 'lunch', ARRAY['Mix Sabzi', 'Roti'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'wednesday', 'dinner', ARRAY['Chicken Biryani', 'Mint Raita'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'thursday', 'breakfast', ARRAY['Paratha', 'Chana', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'thursday', 'lunch', ARRAY['Daal Masoor', 'Boiled Rice'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'thursday', 'dinner', ARRAY['Aloo Gosht', 'Roti'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'friday', 'breakfast', ARRAY['Special Paratha', 'Egg Bhujia', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'friday', 'lunch', ARRAY['Kabuli / Chicken Pulao', 'Salad', 'Raita'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'friday', 'dinner', ARRAY['Daal Makhani', 'Roti'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'saturday', 'breakfast', ARRAY['Paratha', 'Egg', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'saturday', 'lunch', ARRAY['Red Beans (Lobia)', 'Steamed Rice'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'saturday', 'dinner', ARRAY['Chicken Qorma', 'Naan'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'sunday', 'breakfast', ARRAY['Aloo Paratha', 'Yogurt', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'sunday', 'lunch', ARRAY['Chana Masala', 'Roti'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'sunday', 'dinner', ARRAY['Special Chicken Karahi', 'Naan'], 3)
ON CONFLICT (hostel_id, day_of_week, meal_type) DO NOTHING;

INSERT INTO public.hostel_facilities (hostel_id, facility_id)
SELECT 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', id FROM public.facilities
WHERE icon_key IN ('wifi', 'sun', 'battery-charging', 'utensils', 'flame', 'droplets', 'video', 'shield-check', 'book-open', 'moon', 'car', 'coffee')
ON CONFLICT DO NOTHING;

INSERT INTO public.hostel_rules (hostel_id, curfew_time, gate_closing_time, visitors_policy, smoking_policy, quiet_hours, id_requirement, extra_rules) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001',
  '10:30 PM', '11:00 PM',
  'Friends & parents may visit in the ground-floor guest lounge until 8:00 PM with CNIC entry.',
  'No smoking or naswar inside rooms or corridors.',
  '11:00 PM - 06:00 AM (study silence respected)',
  'CNIC copy + College/University Student ID + 2 passport photos',
  ARRAY['Keep rooms clean; inspection every Sunday', 'No unauthorized overnight guests']
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.hostel_charges (hostel_id, advance_months, security_deposit, refund_policy, monthly_due_date, extra_charges) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001',
  1, 3000, 'Security deposit 100% refundable with 15 days notice prior to checkout.', '5th of every month',
  '[{"name": "Admission / Registration Fee (One-time)", "amount": 1000}, {"name": "Laundry (Optional monthly)", "amount": 600}]'::jsonb
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.nearby_places (hostel_id, place_type, name, distance_time, transport_mode) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'college', 'Govt. Degree College Bannu Township', '6 mins', 'walk'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'college', 'UST Bannu (Township Campus)', '10 mins', 'ride'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'mosque', 'Jamia Masjid Township Phase 1', '3 mins', 'walk'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'market', 'Township Main Bazar & Stationary', '5 mins', 'walk'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', 'bus_stop', 'Township Main Wagon Stop', '4 mins', 'walk');

-- 6. SAMPLE HOSTEL 2 (BASIC BADGE, GRID + GENERATOR, SAMPLE DATA)
INSERT INTO public.hostels (
  id, slug, name, area, address, landmark, google_maps_url, description,
  gender, verification_level, status, is_featured, is_sample
) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002',
  'sample-khyber-scholars-lodge-kohat-road',
  'Sample Data: Khyber Scholars Lodge',
  'Kohat Road / Miryan Chowk',
  'Main Kohat Road, Opposite Al-Falah Plaza, Bannu City',
  'Near Miryan Chowk & General Bus Stand',
  'https://maps.google.com/?q=Bannu+City+KPK+Pakistan',
  'Sample listing for demonstration. Budget-friendly hostel near coaching academies and city colleges with generator backup, DSL internet, and optional home-style mess.',
  'male_students',
  'basic',
  'published',
  TRUE,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hostel_photos (hostel_id, url, caption, sort_order, is_cover) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', '/images/samples/hostel-2-exterior.svg', 'Main building near Kohat Road (Sample photo)', 1, TRUE),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', '/images/samples/hostel-2-room.svg', 'Shared 3-seater and 4-seater rooms (Sample photo)', 2, FALSE),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', '/images/samples/hostel-2-common.svg', 'Common lounge & tea corner (Sample photo)', 3, FALSE);

INSERT INTO public.rooms (hostel_id, room_number, floor, seater_type, total_beds, occupied_beds, rent_per_seat, full_room_rent, attached_bathroom, balcony, cooling_heating, furniture, status) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'G-1', 'Ground', 2, 2, 1, 5500, 10500, TRUE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": true, "chair": true, "shelf": false}'::jsonb, 'available'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'G-2', 'Ground', 3, 3, 2, 4200, 12000, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": false, "chair": true, "shelf": false}'::jsonb, 'available'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'F-1', '1st Floor', 3, 3, 3, 4200, 12000, FALSE, TRUE, 'Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": false, "chair": true, "shelf": false}'::jsonb, 'full'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'F-2', '1st Floor', 4, 4, 2, 3400, 13000, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'F-3', '1st Floor', 4, 4, 1, 3200, 12400, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": true, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'S-1', '2nd Floor', 4, 4, 4, 3000, 11500, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": true, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'full');

INSERT INTO public.wardens (hostel_id, name, role, phone, whatsapp, duty_timing, languages, is_primary) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'Malik Gulzar Ahmad (Sample)', 'owner', '+923010002201', '+923010002201', '09:00 AM - 09:00 PM', ARRAY['Pashto', 'Urdu'], TRUE),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'Noor Wali (Sample)', 'caretaker', '+923450002202', '+923450002202', '24 Hours (On-site)', ARRAY['Pashto', 'Urdu'], FALSE);

INSERT INTO public.hostel_utilities (
  hostel_id, main_supply, solar_level, solar_kw, has_ups, has_generator, backup_hours_per_day, backup_supports,
  electricity_bill_type, electricity_bill_amount, extra_ac_heater_note,
  wifi_available, wifi_provider, wifi_speed_mbps, wifi_type, wifi_coverage, wifi_included_in_rent, wifi_extra_amount, wifi_quality_note,
  filtered_water, hot_water_geyser, water_24_7, washroom_type, washroom_count, washroom_cleaning_schedule
) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002',
  'WAPDA / PESCO Grid', 'none', NULL, FALSE, TRUE, 6, ARRAY['Lights', 'Fans', 'Charging'],
  'extra_fixed', 500, 'Generator fuel surcharge Rs. 500/month during peak load-shedding.',
  TRUE, 'PTCL DSL', 20, 'DSL', 'Common area only', FALSE, 300, 'Best signal in ground & first floor corridors.',
  TRUE, FALSE, TRUE, 'Shared per floor', 8, 'Cleaned every morning'
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.meal_plans (
  hostel_id, mess_available, cooking_allowed, tea_included, breakfast_time, lunch_time, dinner_time,
  meals_per_day, food_plan, monthly_mess_charge, guest_meal_price, special_diet_notes, kitchen_hygiene_note
) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002',
  TRUE, TRUE, FALSE, '07:30 AM - 09:00 AM', '01:30 PM - 02:30 PM', '08:00 PM - 09:00 PM',
  3, 'optional_extra', 4800, 180, 'Self-tea corner available for students who prefer making own chai.', 'Home-style cooking by experienced local cook.'
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.menu_items (hostel_id, day_of_week, meal_type, items, sort_order) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'monday', 'breakfast', ARRAY['Paratha', 'Egg', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'monday', 'lunch', ARRAY['Daal Chana', 'Roti'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'monday', 'dinner', ARRAY['Chicken Sabzi', 'Roti'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'tuesday', 'breakfast', ARRAY['Paratha', 'Chana', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'tuesday', 'lunch', ARRAY['Aloo Palak', 'Roti'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'tuesday', 'dinner', ARRAY['Beef Curry', 'Roti'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'wednesday', 'breakfast', ARRAY['Naan', 'Fried Egg', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'wednesday', 'lunch', ARRAY['Kadi Pakora', 'Rice'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'wednesday', 'dinner', ARRAY['Chicken Pulao', 'Raita'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'thursday', 'breakfast', ARRAY['Paratha', 'Omelette', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'thursday', 'lunch', ARRAY['Daal Mash', 'Roti'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'thursday', 'dinner', ARRAY['Aloo Qeema', 'Roti'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'friday', 'breakfast', ARRAY['Paratha', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'friday', 'lunch', ARRAY['Chicken Biryani', 'Raita'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'friday', 'dinner', ARRAY['Mix Daal', 'Roti'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'saturday', 'breakfast', ARRAY['Paratha', 'Boiled Egg', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'saturday', 'lunch', ARRAY['Bhindi / Seasonal Sabzi', 'Roti'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'saturday', 'dinner', ARRAY['Chicken Karahi', 'Naan'], 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'sunday', 'breakfast', ARRAY['Aloo Paratha', 'Tea'], 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'sunday', 'lunch', ARRAY['Chana Pulao', 'Salad'], 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'sunday', 'dinner', ARRAY['Special Chicken Qorma', 'Naan'], 3)
ON CONFLICT (hostel_id, day_of_week, meal_type) DO NOTHING;

INSERT INTO public.hostel_facilities (hostel_id, facility_id)
SELECT 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', id FROM public.facilities
WHERE icon_key IN ('wifi', 'zap', 'utensils', 'droplets', 'video', 'moon', 'tv', 'coffee')
ON CONFLICT DO NOTHING;

INSERT INTO public.hostel_rules (hostel_id, curfew_time, gate_closing_time, visitors_policy, smoking_policy, quiet_hours, id_requirement, extra_rules) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002',
  '11:00 PM', '11:30 PM',
  'Guests allowed only in reception area with caretaker permission.',
  'No smoking inside rooms.',
  '11:30 PM - 06:00 AM',
  'CNIC copy + Guardian phone number',
  ARRAY['Inform caretaker in advance when going home on weekends']
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.hostel_charges (hostel_id, advance_months, security_deposit, refund_policy, monthly_due_date, extra_charges) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002',
  1, 2000, 'Security deposit adjusted in final month rent or refunded at checkout.', '7th of every month',
  '[{"name": "Electricity & Generator Contribution", "amount": 500}, {"name": "Wi-Fi Access (Optional)", "amount": 300}]'::jsonb
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.nearby_places (hostel_id, place_type, name, distance_time, transport_mode) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'bus_stop', 'Miryan Chowk / Kohat Road Stop', '3 mins', 'walk'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'college', 'City Coaching Academies & Colleges', '8 mins', 'walk'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'market', 'Bannu City Main Bazar', '6 mins', 'walk'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'hospital', 'District Headquarters (DHQ) Hospital Bannu', '7 mins', 'ride'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', 'mosque', 'Masjid Al-Falah', '2 mins', 'walk');

-- 7. REAL LISTING: MIRYAN TOWER (Circular Road, near Degree One College)
INSERT INTO public.hostels (
  id, slug, name, area, address, landmark, google_maps_url, description,
  gender, verification_level, status, is_featured, is_sample
) VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001',
  'miryan-tower-circular-road',
  'Miryan Tower',
  'Circular Road',
  'Circular Road, near Degree One College, Bannu',
  'Near Degree One College',
  'https://maps.google.com/?q=Circular+Road+Bannu+KPK+Pakistan',
  'Miryan Tower is located on Circular Road, near Degree One College. The hostel provides multiple room-sharing options (3, 4, 5, 6, and 7-seater rooms) and essential facilities including Wi-Fi, a solar power plant, and generator backup for students.',
  'male_students',
  'none',
  'published',
  TRUE,
  FALSE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hostel_photos (hostel_id, url, caption, sort_order, is_cover) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001', '/images/hostels/miryan-tower-front.jpg', 'Miryan Tower front building on Circular Road', 1, TRUE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001', '/images/hostels/miryan-tower-side.jpg', 'Miryan Tower exterior view', 2, FALSE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001', '/images/hostels/miryan-tower-corridor.jpg', 'Clean indoor hostel corridor', 3, FALSE);

INSERT INTO public.rooms (hostel_id, room_number, floor, seater_type, total_beds, occupied_beds, rent_per_seat, attached_bathroom, balcony, cooling_heating, furniture, status) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001', '3-Seater', 'Multiple Floors', 3, 3, 0, 4000, FALSE, TRUE, 'Ceiling Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001', '4-Seater', 'Multiple Floors', 4, 4, 0, 4000, FALSE, TRUE, 'Ceiling Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001', '5-Seater', 'Multiple Floors', 5, 5, 0, 4000, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001', '6-Seater', 'Multiple Floors', 6, 6, 0, 4000, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001', '7-Seater', 'Multiple Floors', 7, 7, 0, 4000, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available');

INSERT INTO public.hostel_utilities (
  hostel_id, main_supply, solar_level, has_ups, has_generator, backup_hours_per_day, backup_supports,
  electricity_bill_type, electricity_bill_amount,
  wifi_available, wifi_type, wifi_coverage, wifi_included_in_rent, wifi_quality_note
) VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001',
  'WAPDA / Grid', 'full', FALSE, TRUE, 0, ARRAY['Lights', 'Fans', 'Charging'],
  'included', 0,
  TRUE, 'Fibre', 'All rooms', TRUE, 'Wi-Fi available for students.'
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.meal_plans (
  hostel_id, mess_available, cooking_allowed, tea_included, food_plan, monthly_mess_charge, special_diet_notes
) VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001',
  FALSE, FALSE, FALSE, 'not_available', 0, 'Monthly rent PKR 4,000 per person excludes meals/food.'
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.hostel_facilities (hostel_id, facility_id)
SELECT 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001', id FROM public.facilities
WHERE icon_key IN ('wifi', 'sun', 'zap')
ON CONFLICT DO NOTHING;

INSERT INTO public.nearby_places (hostel_id, place_type, name, distance_time, transport_mode) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001', 'college', 'Degree One College', 'Walking distance', 'walk');

-- 8. REAL LISTING: SHAUKAT SONS HOSTEL (Milad Park, Tanchi Bazaar, Bannu)
INSERT INTO public.hostels (
  id, slug, name, area, address, landmark, google_maps_url, description,
  gender, verification_level, status, is_featured, is_sample
) VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002',
  'shaukat-sons-hostel-tanchi-bazaar',
  'Shaukat Sons Hostel',
  'Tanchi Bazaar',
  'Milad Park, Tanchi Bazaar, Bannu',
  'Milad Park',
  'https://maps.google.com/?q=Milad+Park+Tanchi+Bazaar+Bannu+Pakistan',
  'Shaukat Sons Hostel is located at Milad Park, Tanchi Bazaar, Bannu, Pakistan. It provides comfortable 2-Seater, 3-Seater, and 4-Seater student rooms with Wi-Fi, electricity, solar power system, generator backup, cold and hot water supply, and an organized weekly student mess menu.',
  'male_students',
  'none',
  'published',
  TRUE,
  FALSE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hostel_photos (hostel_id, url, caption, sort_order, is_cover) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', '/images/hostels/shaukat-sons-exterior.jpg', 'Shaukat Sons Hostel building exterior at Milad Park, Tanchi Bazaar', 1, TRUE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', '/images/hostels/shaukat-sons-hall.jpg', 'Hostel entrance hall and drinking water station', 2, FALSE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', '/images/hostels/shaukat-sons-corridor-1.jpg', 'Spacious interior student room corridor', 3, FALSE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', '/images/hostels/shaukat-sons-corridor-2.jpg', 'Room hallway equipped with air coolers', 4, FALSE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', '/images/hostels/shaukat-sons-menu.jpg', 'Official Shaukat Sons Hostel weekly food menu board', 5, FALSE);

INSERT INTO public.rooms (hostel_id, room_number, floor, seater_type, total_beds, occupied_beds, rent_per_seat, attached_bathroom, balcony, cooling_heating, furniture, status) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', '2-Seater', 'Multiple Floors', 2, 2, 0, 0, FALSE, FALSE, 'Air Cooler + Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', '3-Seater', 'Multiple Floors', 3, 3, 0, 0, FALSE, FALSE, 'Air Cooler + Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', '4-Seater', 'Multiple Floors', 4, 4, 0, 0, FALSE, FALSE, 'Air Cooler + Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available');

INSERT INTO public.hostel_utilities (
  hostel_id, main_supply, solar_level, has_ups, has_generator, backup_hours_per_day, backup_supports,
  electricity_bill_type, electricity_bill_amount, extra_ac_heater_note,
  wifi_available, wifi_type, wifi_coverage, wifi_included_in_rent, wifi_quality_note,
  filtered_water, hot_water_geyser, water_24_7, washroom_type, washroom_count, washroom_cleaning_schedule
) VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002',
  'WAPDA / Grid Electricity', 'full', FALSE, TRUE, 0, ARRAY['Lights', 'Fans', 'Charging', 'Wi-Fi Router'],
  'included', 0, 'Solar Power System and Generator Backup available.',
  TRUE, 'Fibre', 'All rooms', TRUE, 'Wi-Fi available for students.',
  TRUE, TRUE, TRUE, 'Shared', 0, 'Regular cleaning'
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.meal_plans (
  hostel_id, mess_available, cooking_allowed, tea_included, breakfast_time, lunch_time, dinner_time,
  meals_per_day, food_plan, monthly_mess_charge, guest_meal_price, special_diet_notes, kitchen_hygiene_note, menu_photo_url
) VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002',
  TRUE, FALSE, TRUE,
  '1 hour after Fajr prayer',
  '10:00 AM - 12:00 PM (Summer) / 11:00 AM - 1:00 PM (Winter)',
  '1 hour after Maghrib prayer',
  3, 'optional_extra', 0, 0,
  'Weekly mess menu board includes breakfast, lunch, and dinner across all 7 days.',
  'Follow mess dining hours; meals served in designated mess area.',
  '/images/hostels/shaukat-sons-menu.jpg'
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.menu_items (hostel_id, day_of_week, meal_type, items, dish_photo_url, sort_order) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'saturday', 'breakfast', ARRAY['Tea + Double Roti (چائے + ڈبل روٹی)'], '/images/hostels/shaukat-sons-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'saturday', 'lunch', ARRAY['Moong Daal (مونگ دال)'], '/images/hostels/shaukat-sons-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'saturday', 'dinner', ARRAY['Gosht Chawal (گوشت چاول)'], '/images/hostels/shaukat-sons-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'sunday', 'breakfast', ARRAY['Tea + Paratha (چائے + پراٹھا)'], '/images/hostels/shaukat-sons-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'sunday', 'lunch', ARRAY['Lobia / Red Beans (لوبیا)'], '/images/hostels/shaukat-sons-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'sunday', 'dinner', ARRAY['Chicken (چکن)'], '/images/hostels/shaukat-sons-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'monday', 'breakfast', ARRAY['Tea + Naan (چائے + نان)'], '/images/hostels/shaukat-sons-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'monday', 'lunch', ARRAY['Bara Daal (بڑا دال)'], '/images/hostels/shaukat-sons-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'monday', 'dinner', ARRAY['Chole Chawal (چولے چاول)'], '/images/hostels/shaukat-sons-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'tuesday', 'breakfast', ARRAY['Tea + Double Roti (چائے + ڈبل روٹی)'], '/images/hostels/shaukat-sons-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'tuesday', 'lunch', ARRAY['Sabzi (سبزی)'], '/images/hostels/shaukat-sons-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'tuesday', 'dinner', ARRAY['Chicken (چکن)'], '/images/hostels/shaukat-sons-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'wednesday', 'breakfast', ARRAY['Tea + Naan (چائے + نان)'], '/images/hostels/shaukat-sons-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'wednesday', 'lunch', ARRAY['Chole (چولے)'], '/images/hostels/shaukat-sons-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'wednesday', 'dinner', ARRAY['Kabuli Pulao (کابلی پلاؤ)'], '/images/hostels/shaukat-sons-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'thursday', 'breakfast', ARRAY['Tea + Double Roti (چائے + ڈبل روٹی)'], '/images/hostels/shaukat-sons-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'thursday', 'lunch', ARRAY['Lobia / Red Beans (لوبیا)'], '/images/hostels/shaukat-sons-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'thursday', 'dinner', ARRAY['Gosht (گوشت)'], '/images/hostels/shaukat-sons-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'friday', 'breakfast', ARRAY['Tea + Halwa (چائے + حلوہ)'], '/images/hostels/shaukat-sons-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'friday', 'lunch', ARRAY['Bara Daal (بڑا دال)'], '/images/hostels/shaukat-sons-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'friday', 'dinner', ARRAY['Aloo Qeema (آلو قیمہ)'], '/images/hostels/shaukat-sons-menu.jpg', 3)
ON CONFLICT (hostel_id, day_of_week, meal_type) DO NOTHING;

INSERT INTO public.hostel_facilities (hostel_id, facility_id)
SELECT 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', id FROM public.facilities
WHERE icon_key IN ('wifi', 'plug-zap', 'sun', 'zap', 'snowflake', 'flame')
ON CONFLICT DO NOTHING;

INSERT INTO public.nearby_places (hostel_id, place_type, name, distance_time, transport_mode) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'other', 'Milad Park', 'Adjacent', 'walk'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'market', 'Tanchi Bazaar', 'Walking distance', 'walk');

-- 9. REAL LISTING: HAJI NAWAZ HOSTEL (Circular Road, right side to Lawang Cafe)
INSERT INTO public.hostels (
  id, slug, name, area, address, landmark, google_maps_url, description,
  gender, verification_level, status, is_featured, is_sample
) VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003',
  'haji-nawaz-hostel-circular-road',
  'Haji Nawaz Hostel',
  'Circular Road',
  'Circular Road, right side to Lawang Cafe, Bannu',
  'Right side to Lawang Cafe',
  'https://maps.google.com/?q=Circular+Road+Bannu+KPK+Pakistan',
  'Haji Nawaz Hostel (Haji Nawaz Plaza) is located on Circular Road, right side to Lawang Cafe in Bannu. It offers 3-Seater, 4-Seater, 5-Seater, and 6-Seater student rooms along with a solar power plant, fast Wi-Fi internet, electricity, 3-time daily mess, geyser system, separate study hall, indoor mosque, private canteen, CCTV monitoring, security guard, first aid, and clothes ironing facility near coaching academies.',
  'male_students',
  'none',
  'published',
  TRUE,
  FALSE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hostel_photos (hostel_id, url, caption, sort_order, is_cover) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', '/images/hostels/haji-nawaz-exterior.jpg', 'Haji Nawaz Plaza front building on Circular Road', 1, TRUE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', '/images/hostels/haji-nawaz-corridor-1.jpg', 'Brick-tiled student hostel room corridor', 2, FALSE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', '/images/hostels/haji-nawaz-corridor-2.jpg', 'Main room corridor with 4-seater rooms', 3, FALSE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', '/images/hostels/haji-nawaz-menu.jpg', 'Official Food Menu & Hostel Services board', 4, FALSE);

INSERT INTO public.rooms (hostel_id, room_number, floor, seater_type, total_beds, occupied_beds, rent_per_seat, attached_bathroom, balcony, cooling_heating, furniture, status) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', '3-Seater', 'Multiple Floors', 3, 3, 0, 0, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', '4-Seater', 'Multiple Floors', 4, 4, 0, 0, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', '5-Seater', 'Multiple Floors', 5, 5, 0, 0, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', '6-Seater', 'Multiple Floors', 6, 6, 0, 0, FALSE, FALSE, 'Ceiling Fan', '{"bed": true, "mattress": false, "cupboard": false, "study_table": false, "chair": false, "shelf": false}'::jsonb, 'available');

INSERT INTO public.wardens (hostel_id, name, role, phone, whatsapp, duty_timing, languages, is_primary) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'Haji Nawaz Hostel Office', 'warden', '+923299981293', '+923299981293', 'Daily', ARRAY['Pashto', 'Urdu'], TRUE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'Hostel Management (Alt)', 'manager', '+923357708228', '+923357708228', 'Daily', ARRAY['Pashto', 'Urdu'], FALSE);

INSERT INTO public.hostel_utilities (
  hostel_id, main_supply, solar_level, has_ups, has_generator, backup_hours_per_day, backup_supports,
  electricity_bill_type, electricity_bill_amount, extra_ac_heater_note,
  wifi_available, wifi_type, wifi_coverage, wifi_included_in_rent, wifi_quality_note,
  filtered_water, hot_water_geyser, water_24_7, washroom_type, washroom_count, washroom_cleaning_schedule
) VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003',
  'WAPDA / Grid Electricity', 'full', FALSE, FALSE, 0, ARRAY['Lights', 'Fans', 'Charging', 'Wi-Fi Router'],
  'included', 0, 'Solar Power Plant and Electricity available.',
  TRUE, 'Fibre', 'All rooms', TRUE, 'Fast Wi-Fi internet available for students.',
  TRUE, TRUE, TRUE, 'Shared', 0, 'Neat and clean environment'
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.meal_plans (
  hostel_id, mess_available, cooking_allowed, tea_included, breakfast_time, lunch_time, dinner_time,
  meals_per_day, food_plan, monthly_mess_charge, guest_meal_price, special_diet_notes, kitchen_hygiene_note, menu_photo_url
) VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003',
  TRUE, FALSE, TRUE,
  '05:00 AM - 06:00 AM',
  '11:00 AM - 12:30 PM',
  '07:20 PM - 08:20 PM',
  3, 'optional_extra', 0, 0,
  '3-time quality food (Breakfast, Lunch & Dinner) plus Private Canteen.',
  'Neat and clean dining environment; First Aid also available on-site.',
  '/images/hostels/haji-nawaz-menu.jpg'
)
ON CONFLICT (hostel_id) DO NOTHING;

INSERT INTO public.menu_items (hostel_id, day_of_week, meal_type, items, dish_photo_url, sort_order) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'monday', 'breakfast', ARRAY['Tea & Paratha (چائے، پراٹھا)'], '/images/hostels/haji-nawaz-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'monday', 'lunch', ARRAY['Lobia / Red Beans (لوبیا)'], '/images/hostels/haji-nawaz-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'monday', 'dinner', ARRAY['Chicken (چکن)'], '/images/hostels/haji-nawaz-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'tuesday', 'breakfast', ARRAY['Tea & Paratha (چائے، پراٹھا)'], '/images/hostels/haji-nawaz-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'tuesday', 'lunch', ARRAY['Daal Chana (دال چنہ)'], '/images/hostels/haji-nawaz-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'tuesday', 'dinner', ARRAY['Bannu Pulao + Raita (بنوں پلاؤ + رائتہ)'], '/images/hostels/haji-nawaz-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'wednesday', 'breakfast', ARRAY['Tea & Paratha (چائے، پراٹھا)'], '/images/hostels/haji-nawaz-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'wednesday', 'lunch', ARRAY['Mix Sabzi (مکس سبزی)'], '/images/hostels/haji-nawaz-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'wednesday', 'dinner', ARRAY['Chicken Karahi (چکن کڑاہی)'], '/images/hostels/haji-nawaz-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'thursday', 'breakfast', ARRAY['Tea & Paratha (چائے، پراٹھا)'], '/images/hostels/haji-nawaz-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'thursday', 'lunch', ARRAY['Chole (چھولے)'], '/images/hostels/haji-nawaz-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'thursday', 'dinner', ARRAY['Qeema Sabzi (قیمہ سبزی)'], '/images/hostels/haji-nawaz-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'friday', 'breakfast', ARRAY['Tea & Paratha (چائے، پراٹھا)'], '/images/hostels/haji-nawaz-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'friday', 'lunch', ARRAY['Lobia / Red Beans (لوبیا)'], '/images/hostels/haji-nawaz-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'friday', 'dinner', ARRAY['Kabuli Afghani Pulao + Raita (کابلی افغانی پلاؤ + رائتہ)'], '/images/hostels/haji-nawaz-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'saturday', 'breakfast', ARRAY['Tea & Sewaiyan / Vermicelli (چائے، سویاں)'], '/images/hostels/haji-nawaz-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'saturday', 'lunch', ARRAY['Daal (دال)'], '/images/hostels/haji-nawaz-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'saturday', 'dinner', ARRAY['Sabzi (سبزی)'], '/images/hostels/haji-nawaz-menu.jpg', 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'sunday', 'breakfast', ARRAY['Off / Holiday (چھٹی)'], '/images/hostels/haji-nawaz-menu.jpg', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'sunday', 'lunch', ARRAY['Chole (چھولے)'], '/images/hostels/haji-nawaz-menu.jpg', 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'sunday', 'dinner', ARRAY['Chicken Pulao + Raita (چکن پلاؤ + رائتہ)'], '/images/hostels/haji-nawaz-menu.jpg', 3)
ON CONFLICT (hostel_id, day_of_week, meal_type) DO NOTHING;

INSERT INTO public.hostel_facilities (hostel_id, facility_id)
SELECT 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', id FROM public.facilities
WHERE icon_key IN ('wifi', 'sun', 'plug-zap', 'utensils', 'flame', 'video', 'shield-check', 'book-open', 'moon', 'sparkles')
ON CONFLICT DO NOTHING;

INSERT INTO public.nearby_places (hostel_id, place_type, name, distance_time, transport_mode) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'other', 'Lawang Cafe', 'Right side / Adjacent', 'walk'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'college', 'Coaching Academies (Circular Road)', 'Walking distance', 'walk');
