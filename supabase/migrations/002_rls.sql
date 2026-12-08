-- =============================================================================
-- Bannu Hostel Hub - Phase 1 Row Level Security (RLS) & Storage Policies
-- =============================================================================

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wardens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_utilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_charges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nearby_places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favourites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.private_verification ENABLE ROW LEVEL SECURITY;

-- Helper: can the current user manage this hostel (owner of hostel or admin)?
CREATE OR REPLACE FUNCTION public.can_manage_hostel(p_hostel_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_admin() OR EXISTS (
    SELECT 1 FROM public.hostels
    WHERE id = p_hostel_id AND owner_id = auth.uid()
  );
$$;

-- Helper: is this hostel publicly visible?
CREATE OR REPLACE FUNCTION public.is_hostel_published(p_hostel_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.hostels
    WHERE id = p_hostel_id AND status = 'published'
  );
$$;

-- -----------------------------------------------------------------------------
-- PROFILES
-- -----------------------------------------------------------------------------
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Users can update own profile without escalating role"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (
      id = auth.uid()
      AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
      AND owner_approved = (SELECT owner_approved FROM public.profiles WHERE id = auth.uid())
    )
  );

-- -----------------------------------------------------------------------------
-- HOSTELS
-- -----------------------------------------------------------------------------
CREATE POLICY "Public reads published hostels; owners read own; admin reads all"
  ON public.hostels FOR SELECT
  USING (status = 'published' OR owner_id = auth.uid() OR public.is_admin());

CREATE POLICY "Owners and admins can create hostels"
  ON public.hostels FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR (
      owner_id = auth.uid()
      AND status IN ('draft', 'pending')
      AND verification_level = 'none'
      AND is_featured = FALSE
      AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner')
    )
  );

CREATE POLICY "Owners edit own hostels (cannot self-publish/verify); admins edit all"
  ON public.hostels FOR UPDATE
  USING (owner_id = auth.uid() OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (
      owner_id = auth.uid()
      AND status IN ('draft', 'pending')
      AND verification_level = (SELECT verification_level FROM public.hostels WHERE id = hostels.id)
      AND is_featured = (SELECT is_featured FROM public.hostels WHERE id = hostels.id)
    )
  );

CREATE POLICY "Only admins can delete hostels"
  ON public.hostels FOR DELETE
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- HOSTEL CHILD TABLES (Public reads if published; owner/admin writes)
-- -----------------------------------------------------------------------------

-- hostel_photos
CREATE POLICY "Public reads published hostel photos"
  ON public.hostel_photos FOR SELECT
  USING (public.is_hostel_published(hostel_id) OR public.can_manage_hostel(hostel_id));

CREATE POLICY "Owner or admin manages hostel photos"
  ON public.hostel_photos FOR ALL
  USING (public.can_manage_hostel(hostel_id))
  WITH CHECK (public.can_manage_hostel(hostel_id));

-- rooms
CREATE POLICY "Public reads published hostel rooms"
  ON public.rooms FOR SELECT
  USING (public.is_hostel_published(hostel_id) OR public.can_manage_hostel(hostel_id));

CREATE POLICY "Owner or admin manages rooms"
  ON public.rooms FOR ALL
  USING (public.can_manage_hostel(hostel_id))
  WITH CHECK (public.can_manage_hostel(hostel_id));

-- wardens (STRICT: Only authenticated users, owners, or admins can read phone/whatsapp)
CREATE POLICY "Authenticated users read published wardens; owners/admin manage"
  ON public.wardens FOR SELECT
  USING (
    (auth.uid() IS NOT NULL AND public.is_hostel_published(hostel_id))
    OR public.can_manage_hostel(hostel_id)
  );

CREATE POLICY "Owner or admin manages wardens"
  ON public.wardens FOR ALL
  USING (public.can_manage_hostel(hostel_id))
  WITH CHECK (public.can_manage_hostel(hostel_id));

-- hostel_utilities
CREATE POLICY "Public reads published hostel utilities"
  ON public.hostel_utilities FOR SELECT
  USING (public.is_hostel_published(hostel_id) OR public.can_manage_hostel(hostel_id));

CREATE POLICY "Owner or admin manages hostel utilities"
  ON public.hostel_utilities FOR ALL
  USING (public.can_manage_hostel(hostel_id))
  WITH CHECK (public.can_manage_hostel(hostel_id));

-- meal_plans
CREATE POLICY "Public reads published meal plans"
  ON public.meal_plans FOR SELECT
  USING (public.is_hostel_published(hostel_id) OR public.can_manage_hostel(hostel_id));

CREATE POLICY "Owner or admin manages meal plans"
  ON public.meal_plans FOR ALL
  USING (public.can_manage_hostel(hostel_id))
  WITH CHECK (public.can_manage_hostel(hostel_id));

-- menu_items
CREATE POLICY "Public reads published menu items"
  ON public.menu_items FOR SELECT
  USING (public.is_hostel_published(hostel_id) OR public.can_manage_hostel(hostel_id));

CREATE POLICY "Owner or admin manages menu items"
  ON public.menu_items FOR ALL
  USING (public.can_manage_hostel(hostel_id))
  WITH CHECK (public.can_manage_hostel(hostel_id));

-- menu_templates (Admin & Owners can read; Admin manages)
CREATE POLICY "Authenticated owners and admins read menu templates"
  ON public.menu_templates FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins manage menu templates"
  ON public.menu_templates FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- facilities (Public read; Admin write)
CREATE POLICY "Public reads facilities master list"
  ON public.facilities FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins manage facilities master list"
  ON public.facilities FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- hostel_facilities
CREATE POLICY "Public reads published hostel facilities"
  ON public.hostel_facilities FOR SELECT
  USING (public.is_hostel_published(hostel_id) OR public.can_manage_hostel(hostel_id));

CREATE POLICY "Owner or admin manages hostel facilities"
  ON public.hostel_facilities FOR ALL
  USING (public.can_manage_hostel(hostel_id))
  WITH CHECK (public.can_manage_hostel(hostel_id));

-- hostel_rules
CREATE POLICY "Public reads published hostel rules"
  ON public.hostel_rules FOR SELECT
  USING (public.is_hostel_published(hostel_id) OR public.can_manage_hostel(hostel_id));

CREATE POLICY "Owner or admin manages hostel rules"
  ON public.hostel_rules FOR ALL
  USING (public.can_manage_hostel(hostel_id))
  WITH CHECK (public.can_manage_hostel(hostel_id));

-- hostel_charges
CREATE POLICY "Public reads published hostel charges"
  ON public.hostel_charges FOR SELECT
  USING (public.is_hostel_published(hostel_id) OR public.can_manage_hostel(hostel_id));

CREATE POLICY "Owner or admin manages hostel charges"
  ON public.hostel_charges FOR ALL
  USING (public.can_manage_hostel(hostel_id))
  WITH CHECK (public.can_manage_hostel(hostel_id));

-- nearby_places
CREATE POLICY "Public reads published nearby places"
  ON public.nearby_places FOR SELECT
  USING (public.is_hostel_published(hostel_id) OR public.can_manage_hostel(hostel_id));

CREATE POLICY "Owner or admin manages nearby places"
  ON public.nearby_places FOR ALL
  USING (public.can_manage_hostel(hostel_id))
  WITH CHECK (public.can_manage_hostel(hostel_id));

-- -----------------------------------------------------------------------------
-- FAVOURITES, REPORTS, CONTACT MESSAGES, ANALYTICS, SETTINGS, PRIVATE VERIFICATION
-- -----------------------------------------------------------------------------
CREATE POLICY "Users manage own favourites"
  ON public.favourites FOR ALL
  USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Anyone can submit a report; admin reads and updates"
  ON public.reports FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "Admin reads and manages reports"
  ON public.reports FOR SELECT
  USING (public.is_admin() OR reporter_id = auth.uid());

CREATE POLICY "Admin updates/deletes reports"
  ON public.reports FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin deletes reports"
  ON public.reports FOR DELETE
  USING (public.is_admin());

CREATE POLICY "Anyone can send a contact message"
  ON public.contact_messages FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "Only admin reads and manages contact messages"
  ON public.contact_messages FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Anyone can log analytics events"
  ON public.analytics_events FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "Admin reads all analytics; owner reads own hostel analytics"
  ON public.analytics_events FOR SELECT
  USING (
    public.is_admin()
    OR (
      hostel_id IS NOT NULL
      AND EXISTS (SELECT 1 FROM public.hostels WHERE id = analytics_events.hostel_id AND owner_id = auth.uid())
    )
  );

CREATE POLICY "Public reads site settings"
  ON public.site_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "Only admin edits site settings"
  ON public.site_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Strictly admin only access to private verification (CNIC)"
  ON public.private_verification FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- STORAGE BUCKET: hostel-photos
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'hostel-photos',
  'hostel-photos',
  TRUE,
  5242880,
  ARRAY['image/webp', 'image/jpeg', 'image/png', 'image/avif']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view hostel photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'hostel-photos');

CREATE POLICY "Authenticated owners and admins can upload hostel photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'hostel-photos'
    AND auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Owners and admins can delete uploaded photos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'hostel-photos'
    AND (
      public.is_admin()
      OR owner = auth.uid()
    )
  );
