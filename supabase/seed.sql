-- ============================================================================
-- CarCare Seed Data (Services, Service Centres, Mechanics)
-- Run this after schema.sql in the Supabase SQL Editor
-- ============================================================================

INSERT INTO public.service_centres (name, city, address, phone, latitude, longitude, supports_pickup, max_bookings_per_slot)
VALUES
  ('CarCare Hub – Indiranagar', 'Bengaluru', '100 Feet Road, Indiranagar, Bengaluru 560038', '+91 80 4123 4501', 12.9784, 77.6408, TRUE, 3),
  ('CarCare Express – Koramangala', 'Bengaluru', '80 Feet Road, 4th Block, Koramangala, Bengaluru 560034', '+91 80 4123 4502', 12.9352, 77.6245, TRUE, 2),
  ('CarCare Workshop – Whitefield', 'Bengaluru', 'ITPL Main Road, Whitefield, Bengaluru 560066', '+91 80 4123 4503', 12.9698, 77.7500, TRUE, 2),
  ('CarCare Centre – T. Nagar', 'Chennai', 'North Usman Road, T. Nagar, Chennai 600017', '+91 44 4123 4504', 13.0418, 80.2341, TRUE, 2)
ON CONFLICT DO NOTHING;

INSERT INTO public.services (slug, name, description, plain_explanation, base_price, estimated_parts_cost, estimated_labour_cost, duration_text, requires_inspection, icon_name)
VALUES
  ('general-service', 'General Car Service', 'Complete 40-point car checkup, engine oil, filters, and fluid top-up.', 'Routine health checkup to keep your car smooth, safe, and fuel-efficient.', 2499, 1400, 1099, '3 - 4 Hours', FALSE, 'Wrench'),
  ('engine-repair', 'Engine Repair', 'Engine diagnostics, misfire check, gasket & belt inspection.', 'Fixes strange engine noises, smoke, starting trouble, or warning lights. Final cost is confirmed after inspection.', 1499, 0, 1499, '4 - 8 Hours', TRUE, 'Cog'),
  ('brake-repair', 'Brake Repair', 'Brake pad inspection, disc cleaning, and brake fluid check.', 'Fixes squeaking brakes, slow stopping, or soft brake pedals so your car stops safely.', 1299, 750, 549, '1.5 - 2 Hours', TRUE, 'Disc'),
  ('battery-replacement', 'Battery Replacement', 'Battery health test, terminal cleaning, and new battery installation.', 'Solves slow starting or dead battery issues with warranty-backed batteries.', 4499, 4000, 499, '45 - 60 Mins', FALSE, 'BatteryCharging'),
  ('tyre-replacement', 'Tyre Replacement', 'Tubeless tyre fitting, valve check, and wheel balancing.', 'Replaces worn-out or damaged tyres for better road grip and safer wet braking.', 3999, 3600, 399, '1 - 1.5 Hours', FALSE, 'CircleDot'),
  ('ac-repair', 'AC Repair', 'AC gas refill, cooling coil cleaning, and compressor check.', 'Brings back cold air when your car AC blows warm air or smells musty.', 1599, 850, 749, '2 - 3 Hours', TRUE, 'Wind'),
  ('oil-change', 'Oil Change', 'Synthetic/semi-synthetic engine oil & oil filter replacement.', 'Fresh oil protects your engine from heat and wear during daily driving.', 1499, 1050, 449, '45 - 60 Mins', FALSE, 'Droplets'),
  ('wheel-alignment', 'Wheel Alignment', 'Computerized 4-wheel alignment and balancing.', 'Stops your car from pulling to one side and prevents uneven tyre wear.', 799, 0, 799, '45 - 60 Mins', FALSE, 'Compass'),
  ('car-washing', 'Car Washing', 'Foam exterior wash, vacuuming, dashboard polish, and sanitization.', 'Deep cleaning inside and out to make your car look and smell fresh.', 599, 150, 449, '1 Hour', FALSE, 'Sparkles'),
  ('denting-painting', 'Denting and Painting', 'Scratch removal, dent pulling, and computer colour-matched paint.', 'Restores scratches and small dents back to factory finish after inspection.', 2999, 1200, 1799, '1 - 2 Days', TRUE, 'Paintbrush'),
  ('emergency-breakdown', 'Emergency Breakdown Assistance', 'On-spot jump-start, flat tyre help, or roadside inspection.', 'Quick roadside help when your car refuses to start or breaks down mid-trip.', 899, 0, 899, '30 - 45 Mins Arrival', TRUE, 'AlertTriangle')
ON CONFLICT (slug) DO NOTHING;

-- Seed mechanics linked to the first few centres
INSERT INTO public.mechanics (service_centre_id, full_name, specialization, phone, experience_years)
SELECT id, 'Rajesh Kumar', 'Engine & Diagnostics Specialist', '+91 98450 11223', 9
FROM public.service_centres WHERE name LIKE '%Indiranagar%' LIMIT 1;

INSERT INTO public.mechanics (service_centre_id, full_name, specialization, phone, experience_years)
SELECT id, 'Suresh Babu', 'Brakes, Suspension & Alignment', '+91 98450 22334', 7
FROM public.service_centres WHERE name LIKE '%Koramangala%' LIMIT 1;

INSERT INTO public.mechanics (service_centre_id, full_name, specialization, phone, experience_years)
SELECT id, 'Karthik Nair', 'AC, Electrical & Hybrid Systems', '+91 98450 33445', 6
FROM public.service_centres WHERE name LIKE '%Whitefield%' LIMIT 1;

INSERT INTO public.mechanics (service_centre_id, full_name, specialization, phone, experience_years)
SELECT id, 'Arjun Reddy', 'Bodywork, Denting & General Service', '+91 98450 44556', 8
FROM public.service_centres WHERE name LIKE '%T. Nagar%' LIMIT 1;
