-- THE TERMINAL PostgreSQL & Supabase Schema Migration
-- Includes public read catalog tables and private Row-Level-Secured enquiry tables.

create extension if not exists "pgcrypto";

create table if not exists public.cuisines (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.floors (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  elevation_metres numeric(6,2) not null default 1.05,
  created_at timestamptz not null default now()
);

create table if not exists public.floorplan_regions (
  id uuid primary key default gen_random_uuid(),
  unit_code text unique not null,
  object_name text not null,
  floor_id uuid references public.floors(id) on delete set null,
  zone text not null,
  pos_x numeric(7,2) not null,
  pos_y numeric(7,2) not null,
  pos_z numeric(7,2) not null,
  size_w numeric(6,2) not null,
  size_d numeric(6,2) not null,
  facing text not null,
  nav_node_id text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.outlets (
  id uuid primary key default gen_random_uuid(),
  unit_code text unique not null,
  slug text unique not null,
  name text not null,
  cuisine_id uuid references public.cuisines(id) on delete set null,
  region_id uuid references public.floorplan_regions(id) on delete set null,
  description text not null,
  opening_hours_concept text not null,
  signature_dishes jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  is_illustrative boolean not null default true,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.commercial_units (
  id uuid primary key default gen_random_uuid(),
  unit_code text unique not null,
  title text not null,
  region_id uuid references public.floorplan_regions(id) on delete set null,
  area_sqm numeric(6,2) not null,
  area_sqft int not null,
  frontage_m numeric(5,2) not null,
  utility_specs jsonb not null default '[]'::jsonb,
  availability text not null default 'Available for Concept Enquiry',
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  date_label text not null,
  time_window text not null,
  location_zone text not null,
  summary text not null,
  is_illustrative boolean not null default true,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.vendor_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  brand_name text not null,
  company_name text not null,
  business_category text not null,
  website_or_social text,
  existing_outlets_count text not null,
  preferred_unit_id text not null check (preferred_unit_id in ('V01','V02','V03','V04','V05')),
  required_area_sqm numeric(6,2) not null check (required_area_sqm between 10 and 500),
  kitchen_requirements text not null,
  utility_requirements text not null,
  proposed_opening_date text not null,
  additional_notes text,
  proposal_filename text,
  full_name text not null,
  business_email text not null,
  phone text not null,
  message text not null,
  privacy_consent boolean not null default false,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.general_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  full_name text not null,
  email text not null,
  topic text not null,
  message text not null,
  consent boolean not null default false,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_outlets_slug on public.outlets(slug);
create index if not exists idx_outlets_cuisine on public.outlets(cuisine_id);
create index if not exists idx_vendor_enquiries_unit on public.vendor_enquiries(preferred_unit_id);
create index if not exists idx_vendor_enquiries_created on public.vendor_enquiries(created_at desc);

-- Row Level Security (RLS)
alter table public.cuisines enable row level security;
alter table public.floors enable row level security;
alter table public.floorplan_regions enable row level security;
alter table public.outlets enable row level security;
alter table public.commercial_units enable row level security;
alter table public.events enable row level security;
alter table public.vendor_enquiries enable row level security;
alter table public.general_enquiries enable row level security;

-- Public read policies for published showcase catalog tables only
create policy "Public read cuisines" on public.cuisines for select using (true);
create policy "Public read floors" on public.floors for select using (true);
create policy "Public read regions" on public.floorplan_regions for select using (true);
create policy "Public read published outlets" on public.outlets for select using (is_published = true);
create policy "Public read published units" on public.commercial_units for select using (is_published = true);
create policy "Public read published events" on public.events for select using (is_published = true);

-- Vendor & general enquiries are strictly NOT readable publicly; server inserts use service_role key.
