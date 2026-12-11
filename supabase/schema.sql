-- ============================================================================
-- CarCare - Smart Car Repair & Service Booking System
-- Complete Supabase PostgreSQL Schema, Triggers, RLS Policies & Storage Setup
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT UNIQUE,
  phone TEXT DEFAULT '',
  address TEXT DEFAULT '',
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'kn', 'hi', 'ta', 'te', 'ml')),
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helper function to check admin role without recursive RLS issues
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Automatically create a profile row when a new user registers
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    CASE
      WHEN NEW.raw_user_meta_data->>'role' = 'admin' THEN 'admin'
      ELSE 'customer'
    END
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. SERVICE CENTRES
CREATE TABLE IF NOT EXISTS public.service_centres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  supports_pickup BOOLEAN NOT NULL DEFAULT TRUE,
  max_bookings_per_slot INTEGER NOT NULL DEFAULT 2 CHECK (max_bookings_per_slot > 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. MECHANICS
CREATE TABLE IF NOT EXISTS public.mechanics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_centre_id UUID REFERENCES public.service_centres(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  specialization TEXT NOT NULL,
  phone TEXT NOT NULL,
  experience_years INTEGER NOT NULL DEFAULT 3,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. SERVICES CATALOG
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  plain_explanation TEXT NOT NULL,
  base_price NUMERIC(10, 2) NOT NULL CHECK (base_price >= 0),
  estimated_parts_cost NUMERIC(10, 2) NOT NULL DEFAULT 0,
  estimated_labour_cost NUMERIC(10, 2) NOT NULL DEFAULT 0,
  duration_text TEXT NOT NULL,
  requires_inspection BOOLEAN NOT NULL DEFAULT FALSE,
  icon_name TEXT NOT NULL DEFAULT 'Wrench',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. CUSTOMER VEHICLES
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  manufacturer TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL CHECK (year >= 1980 AND year <= 2030),
  fuel_type TEXT NOT NULL CHECK (fuel_type IN ('Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid')),
  registration_number TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. APPOINTMENT SLOT AVAILABILITY OVERRIDES (Admin Managed)
CREATE TABLE IF NOT EXISTS public.slot_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_centre_id UUID NOT NULL REFERENCES public.service_centres(id) ON DELETE CASCADE,
  slot_date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  capacity_override INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (service_centre_id, slot_date, time_slot)
);

-- 7. BOOKINGS
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT UNIQUE NOT NULL,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  vehicle_snapshot JSONB NOT NULL,
  service_centre_id UUID NOT NULL REFERENCES public.service_centres(id) ON DELETE RESTRICT,
  mechanic_id UUID REFERENCES public.mechanics(id) ON DELETE SET NULL,
  booking_date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected')),
  repair_stage TEXT NOT NULL DEFAULT 'Booking Confirmed' CHECK (
    repair_stage IN (
      'Booking Confirmed',
      'Vehicle Received',
      'Inspection in Progress',
      'Repair in Progress',
      'Quality Check',
      'Ready for Delivery',
      'Completed'
    )
  ),
  problem_symptoms TEXT[] NOT NULL DEFAULT '{}',
  problem_description TEXT DEFAULT '',
  is_drivable BOOLEAN NOT NULL DEFAULT TRUE,
  address TEXT NOT NULL,
  customer_lat NUMERIC(9, 6),
  customer_lng NUMERIC(9, 6),
  pickup_requested BOOLEAN NOT NULL DEFAULT FALSE,
  media_urls TEXT[] NOT NULL DEFAULT '{}',
  service_charge NUMERIC(10, 2) NOT NULL DEFAULT 0,
  parts_estimate NUMERIC(10, 2) NOT NULL DEFAULT 0,
  labour_charge NUMERIC(10, 2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total_estimated_cost NUMERIC(10, 2) NOT NULL DEFAULT 0,
  extra_inspection_cost NUMERIC(10, 2) NOT NULL DEFAULT 0,
  extra_inspection_note TEXT DEFAULT '',
  extra_cost_status TEXT NOT NULL DEFAULT 'none' CHECK (extra_cost_status IN ('none', 'pending_approval', 'approved', 'declined')),
  final_approved_cost NUMERIC(10, 2) NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid')),
  payment_method TEXT DEFAULT 'Pay at Service Centre',
  additional_requests TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. BOOKING SERVICES (Many-to-Many)
CREATE TABLE IF NOT EXISTS public.booking_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  service_name TEXT NOT NULL,
  price_snapshot NUMERIC(10, 2) NOT NULL
);

-- 9. REPAIR STATUS TIMELINE LOGS
CREATE TABLE IF NOT EXISTS public.repair_status_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  stage TEXT NOT NULL,
  note TEXT DEFAULT '',
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. EMERGENCY ASSISTANCE REQUESTS
CREATE TABLE IF NOT EXISTS public.emergency_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_code TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  issue_type TEXT NOT NULL,
  vehicle_info TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Dispatched', 'Resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. REVIEWS & RATINGS
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID UNIQUE NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  mechanic_name TEXT DEFAULT '',
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  reported_issue TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. CUSTOMER SUPPORT TICKETS
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  preferred_language TEXT NOT NULL DEFAULT 'en',
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- PREVENT DOUBLE BOOKING TRIGGER & LIVE SLOT AVAILABILITY RPC
-- ============================================================================

CREATE OR REPLACE FUNCTION public.prevent_double_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  slot_capacity INTEGER;
  is_slot_blocked BOOLEAN := FALSE;
  existing_count INTEGER := 0;
BEGIN
  -- Skip capacity checks when cancelling or rejecting
  IF NEW.status IN ('Cancelled', 'Rejected') THEN
    RETURN NEW;
  END IF;

  SELECT sc.max_bookings_per_slot
    INTO slot_capacity
    FROM public.service_centres sc
    WHERE sc.id = NEW.service_centre_id;

  IF slot_capacity IS NULL THEN
    RAISE EXCEPTION 'Selected service centre not found.';
  END IF;

  SELECT COALESCE(so.is_blocked, FALSE), COALESCE(so.capacity_override, slot_capacity)
    INTO is_slot_blocked, slot_capacity
    FROM public.slot_overrides so
    WHERE so.service_centre_id = NEW.service_centre_id
      AND so.slot_date = NEW.booking_date
      AND so.time_slot = NEW.time_slot;

  IF is_slot_blocked THEN
    RAISE EXCEPTION 'Selected time slot is unavailable or blocked by the service centre.';
  END IF;

  SELECT COUNT(*)
    INTO existing_count
    FROM public.bookings b
    WHERE b.service_centre_id = NEW.service_centre_id
      AND b.booking_date = NEW.booking_date
      AND b.time_slot = NEW.time_slot
      AND b.status NOT IN ('Cancelled', 'Rejected')
      AND b.id IS DISTINCT FROM NEW.id;

  IF existing_count >= slot_capacity THEN
    RAISE EXCEPTION 'This time slot is already fully booked. Please select another slot.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS check_booking_slot_capacity ON public.bookings;
CREATE TRIGGER check_booking_slot_capacity
  BEFORE INSERT OR UPDATE OF service_centre_id, booking_date, time_slot, status
  ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_double_booking();

-- Public RPC to check slot availability without exposing customer PII
CREATE OR REPLACE FUNCTION public.get_slot_availability(
  p_service_centre_id UUID,
  p_date DATE
)
RETURNS TABLE (
  time_slot TEXT,
  booked_count INTEGER,
  capacity INTEGER,
  is_available BOOLEAN
)
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  WITH default_slots AS (
    SELECT unnest(ARRAY[
      '09:00 AM - 10:00 AM',
      '10:00 AM - 11:00 AM',
      '11:00 AM - 12:00 PM',
      '02:00 PM - 03:00 PM',
      '03:00 PM - 04:00 PM',
      '04:00 PM - 05:00 PM'
    ]) AS slot_label
  ),
  centre AS (
    SELECT max_bookings_per_slot FROM public.service_centres WHERE id = p_service_centre_id
  )
  SELECT
    ds.slot_label AS time_slot,
    COALESCE(COUNT(b.id), 0)::INTEGER AS booked_count,
    COALESCE(so.capacity_override, (SELECT max_bookings_per_slot FROM centre), 2)::INTEGER AS capacity,
    (
      NOT COALESCE(so.is_blocked, FALSE)
      AND COALESCE(COUNT(b.id), 0) < COALESCE(so.capacity_override, (SELECT max_bookings_per_slot FROM centre), 2)
    ) AS is_available
  FROM default_slots ds
  LEFT JOIN public.slot_overrides so
    ON so.service_centre_id = p_service_centre_id
    AND so.slot_date = p_date
    AND so.time_slot = ds.slot_label
  LEFT JOIN public.bookings b
    ON b.service_centre_id = p_service_centre_id
    AND b.booking_date = p_date
    AND b.time_slot = ds.slot_label
    AND b.status NOT IN ('Cancelled', 'Rejected')
  GROUP BY ds.slot_label, so.is_blocked, so.capacity_override;
$$;

-- Public RPC to track repair progress by unique booking_code
CREATE OR REPLACE FUNCTION public.track_booking_by_code(p_booking_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  result JSONB;
BEGIN
  SELECT jsonb_build_object(
    'booking_code', b.booking_code,
    'status', b.status,
    'repair_stage', b.repair_stage,
    'booking_date', b.booking_date,
    'time_slot', b.time_slot,
    'vehicle_snapshot', b.vehicle_snapshot,
    'service_centre_name', sc.name,
    'mechanic_name', m.full_name,
    'total_estimated_cost', b.total_estimated_cost,
    'extra_inspection_cost', b.extra_inspection_cost,
    'extra_inspection_note', b.extra_inspection_note,
    'extra_cost_status', b.extra_cost_status,
    'updated_at', b.updated_at,
    'logs', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'stage', l.stage,
          'note', l.note,
          'created_at', l.created_at
        ) ORDER BY l.created_at ASC
      )
      FROM public.repair_status_logs l
      WHERE l.booking_id = b.id
    ), '[]'::jsonb)
  )
  INTO result
  FROM public.bookings b
  LEFT JOIN public.service_centres sc ON sc.id = b.service_centre_id
  LEFT JOIN public.mechanics m ON m.id = b.mechanic_id
  WHERE UPPER(b.booking_code) = UPPER(TRIM(p_booking_code));

  RETURN result;
END;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_centres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mechanics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slot_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_status_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile or admin all" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users can update own profile or admin all" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- Public catalog tables (Service Centres, Services, Mechanics)
CREATE POLICY "Anyone can read active service centres" ON public.service_centres
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins manage service centres" ON public.service_centres
  FOR ALL USING (public.is_admin());

CREATE POLICY "Anyone can read active services" ON public.services
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins manage services" ON public.services
  FOR ALL USING (public.is_admin());

CREATE POLICY "Anyone can read mechanics" ON public.mechanics
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage mechanics" ON public.mechanics
  FOR ALL USING (public.is_admin());

CREATE POLICY "Anyone can read slot overrides" ON public.slot_overrides
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage slot overrides" ON public.slot_overrides
  FOR ALL USING (public.is_admin());

-- Vehicles
CREATE POLICY "Customers manage own vehicles or admin" ON public.vehicles
  FOR ALL USING (auth.uid() = customer_id OR public.is_admin());

-- Bookings & children
CREATE POLICY "Customers view own bookings or admin" ON public.bookings
  FOR SELECT USING (auth.uid() = customer_id OR public.is_admin());
CREATE POLICY "Customers create own bookings" ON public.bookings
  FOR INSERT WITH CHECK (auth.uid() = customer_id OR public.is_admin());
CREATE POLICY "Customers update own bookings or admin" ON public.bookings
  FOR UPDATE USING (auth.uid() = customer_id OR public.is_admin());

CREATE POLICY "Read own booking services or admin" ON public.booking_services
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.bookings b WHERE b.id = booking_id AND (b.customer_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Insert own booking services" ON public.booking_services
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.bookings b WHERE b.id = booking_id AND (b.customer_id = auth.uid() OR public.is_admin()))
  );

CREATE POLICY "Read own repair logs or admin" ON public.repair_status_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.bookings b WHERE b.id = booking_id AND (b.customer_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Insert repair logs for own booking or admin" ON public.repair_status_logs
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (SELECT 1 FROM public.bookings b WHERE b.id = booking_id AND b.customer_id = auth.uid())
  );

-- Emergency Requests (open insert so urgent guests or logged-in users can request help)
CREATE POLICY "Anyone can submit emergency request" ON public.emergency_requests
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Customers see own emergency requests or admin" ON public.emergency_requests
  FOR SELECT USING (auth.uid() = customer_id OR public.is_admin());
CREATE POLICY "Admins update emergency requests" ON public.emergency_requests
  FOR UPDATE USING (public.is_admin());

-- Reviews
CREATE POLICY "Anyone can read published reviews" ON public.reviews
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Customers create review for own booking" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Admins manage reviews" ON public.reviews
  FOR ALL USING (public.is_admin());

-- Support Tickets
CREATE POLICY "Anyone can create support ticket" ON public.support_tickets
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Customers read own tickets or admin" ON public.support_tickets
  FOR SELECT USING (auth.uid() = customer_id OR public.is_admin());
CREATE POLICY "Admins update tickets" ON public.support_tickets
  FOR UPDATE USING (public.is_admin());

-- ============================================================================
-- SUPABASE STORAGE BUCKET FOR VEHICLE DAMAGE PHOTOS & VIDEOS
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('vehicle-media', 'vehicle-media', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for vehicle-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'vehicle-media');

CREATE POLICY "Authenticated users can upload vehicle-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'vehicle-media' AND auth.role() = 'authenticated');
