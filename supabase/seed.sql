-- Seed data for THE TERMINAL illustrative destination catalog

insert into public.floors (code, name, elevation_metres)
values ('G', 'Ground Concourse', 1.05)
on conflict (code) do nothing;

insert into public.cuisines (slug, name, sort_order) values
  ('indian-regional', 'Indian & Regional', 1),
  ('cafe-roastery', 'Café & Roastery', 2),
  ('tea-chai', 'Tea & Chai', 3),
  ('pizza-italian', 'Pizza & Italian', 4),
  ('burgers-grill', 'Burgers & Grill', 5),
  ('pan-asian-momos', 'Pan-Asian & Momos', 6),
  ('mexican-wraps', 'Mexican & Wraps', 7),
  ('desserts-bakery', 'Desserts & Bakery', 8)
on conflict (slug) do nothing;

insert into public.commercial_units (unit_code, title, area_sqm, area_sqft, frontage_m, utility_specs, availability) values
  ('V01', 'West Arcade North Corner Kiosk', 28, 300, 4.2, '["3-Phase 18 kW Power", "Chilled Water & Drain Point"]', 'Available for Concept Enquiry'),
  ('V02', 'East Atrium Gallery Storefront', 42, 452, 5.5, '["3-Phase 32 kW Power", "Commercial Exhaust Shaft Ready"]', 'Priority Corner Showcase'),
  ('V03', 'Central Concourse Atrium Pavilion', 36, 388, 4.8, '["Dual-Side Island Counter", "3-Phase 24 kW Power"]', 'Priority Corner Showcase'),
  ('V04', 'East Concourse Late-Night Counter', 34, 366, 4.5, '["3-Phase 25 kW Power", "Dedicated Vent Duct Provision"]', 'Available for Concept Enquiry'),
  ('V05', 'North Culinary Anchor Flagship', 64, 689, 6.4, '["3-Phase 48 kW Heavy Load", "High-CFM Hood & Make-Up Air"]', 'Priority Corner Showcase')
on conflict (unit_code) do nothing;
