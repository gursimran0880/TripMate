-- =====================================================================
-- TripMate database schema
-- Run this whole file once in: Supabase Dashboard -> SQL Editor -> New query -> Run
-- =====================================================================

-- ---------------------------------------------------------------
-- 1. users  (public profile, 1:1 with Supabase's built-in auth.users)
-- ---------------------------------------------------------------
create table if not exists public.users (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text unique,
  full_name     text,
  avatar_url    text,
  home_currency char(3) default 'INR',
  travel_style  text check (travel_style in ('Adventure','Luxury','Backpacking','Family','Solo')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Automatically create a profile row whenever someone signs up (email or Google).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------
-- 2. chats  (one row per message; messages grouped by conversation_id)
-- ---------------------------------------------------------------
create table if not exists public.chats (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.users (id) on delete cascade,
  conversation_id uuid not null,
  role            text not null check (role in ('user','assistant')),
  content         text not null,
  created_at      timestamptz not null default now()
);
create index if not exists chats_user_conv_idx on public.chats (user_id, conversation_id, created_at);

-- ---------------------------------------------------------------
-- 3. itineraries  (AI-generated plans; the full plan is stored as JSON)
-- ---------------------------------------------------------------
create table if not exists public.itineraries (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.users (id) on delete cascade,
  title         text not null,
  destination   text not null,
  days          int  not null check (days between 1 and 30),
  budget        numeric(12,2) not null,
  currency      char(3) not null default 'INR',
  travel_style  text not null,
  travelers     int  not null default 1,
  plan          jsonb not null,
  created_at    timestamptz not null default now()
);
create index if not exists itineraries_user_idx on public.itineraries (user_id, created_at desc);

-- ---------------------------------------------------------------
-- 4. saved_places  (bookmarks / favourite destinations, hotels, restaurants...)
-- ---------------------------------------------------------------
create table if not exists public.saved_places (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.users (id) on delete cascade,
  name        text not null,
  address     text,
  category    text not null default 'destination'
              check (category in ('destination','hotels','restaurants','attractions')),
  lat         double precision,
  lng         double precision,
  image_url   text,
  notes       text,
  created_at  timestamptz not null default now()
);
create index if not exists saved_places_user_idx on public.saved_places (user_id, category);

-- ---------------------------------------------------------------
-- 5. trips  (actual planned trips with dates, checklist and expenses)
-- ---------------------------------------------------------------
create table if not exists public.trips (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.users (id) on delete cascade,
  itinerary_id  uuid references public.itineraries (id) on delete set null,
  destination   text not null,
  start_date    date not null,
  end_date      date not null,
  status        text not null default 'upcoming'
                check (status in ('upcoming','ongoing','completed','cancelled')),
  budget        numeric(12,2),
  notes         text,
  checklist     jsonb not null default '[]'::jsonb,  -- [{id, text, done}]
  expenses      jsonb not null default '[]'::jsonb,  -- [{id, title, amount, category}]
  created_at    timestamptz not null default now(),
  constraint trips_dates_check check (end_date >= start_date)
);
create index if not exists trips_user_idx on public.trips (user_id, start_date);

-- ---------------------------------------------------------------
-- Row Level Security: each user can only see/change their own rows.
-- (The backend uses the service-role key which bypasses RLS, but it also
--  filters by user_id. RLS protects you if the anon key is ever used directly.)
-- ---------------------------------------------------------------
alter table public.users        enable row level security;
alter table public.chats        enable row level security;
alter table public.itineraries  enable row level security;
alter table public.saved_places enable row level security;
alter table public.trips        enable row level security;

drop policy if exists "own profile" on public.users;
create policy "own profile" on public.users
  for all using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "own chats" on public.chats;
create policy "own chats" on public.chats
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own itineraries" on public.itineraries;
create policy "own itineraries" on public.itineraries
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own saved places" on public.saved_places;
create policy "own saved places" on public.saved_places
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own trips" on public.trips;
create policy "own trips" on public.trips
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------
-- 6. TripMate additions. Safe to run on an existing TravelAI database:
--    re-running this whole file only adds what is missing.
-- ---------------------------------------------------------------
alter table public.trips add column if not exists currency char(3) not null default 'INR';
alter table public.users alter column home_currency set default 'INR';
alter table public.itineraries alter column currency set default 'INR';
alter table public.trips alter column currency set default 'INR';
alter table public.trips add column if not exists stay jsonb;  -- {id, name, address, lat, lng}

-- Photo diary: one row per photo; the image files are in the private "trip-photos" bucket.
-- Deleting a trip keeps its photos and moves them back to "unsorted".
create table if not exists public.trip_photos (
  id          uuid primary key,
  user_id     uuid not null references public.users (id) on delete cascade,
  trip_id     uuid references public.trips (id) on delete set null,
  taken_at    timestamp,  -- local time on the camera, so it has no time zone
  caption     text not null default '',
  width       int  not null,
  height      int  not null,
  created_at  timestamptz not null default now()
);
create index if not exists trip_photos_user_idx on public.trip_photos (user_id, trip_id, taken_at);

alter table public.trip_photos enable row level security;
drop policy if exists "own photos" on public.trip_photos;
create policy "own photos" on public.trip_photos
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- No storage policies are needed: the backend hands out short-lived links to a user's own files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('trip-photos', 'trip-photos', false, 5242880, array['image/jpeg'])
on conflict (id) do nothing;
