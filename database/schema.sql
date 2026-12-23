-- AccessMap database schema. Run once in the SQL editor of a new Supabase
-- project, then run seed.sql.

-- ---------------------------------------------------------------- Tables

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  lat float not null,
  lng float not null,
  created_at timestamptz default now()
);

create table public.accessibility_features (
  id uuid primary key default gen_random_uuid(),
  location_id uuid references public.locations(id) on delete cascade,
  type text not null, -- 'lift' | 'ramp' | 'automatic_door' | 'tactile_paving' | 'wide_path' | 'accessible_toilet' | 'seating'
  status text not null default 'operational', -- 'operational' | 'under_repair' | 'inaccessible'
  description text,
  created_at timestamptz default now()
);

create table public.accessibility_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  lift_access boolean default false,
  ramp_access boolean default false,
  wide_paths boolean default false,
  tactile_paving boolean default false,
  automatic_door boolean default false,
  high_contrast boolean default false,
  text_to_speech boolean default false,
  crowded_areas boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role text not null default 'user' -- 'user' | 'moderator'
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null, -- reports outlive deleted accounts
  feature_id uuid references public.accessibility_features(id) on delete cascade,
  description text not null check (char_length(description) <= 1000),
  status text not null default 'pending', -- 'pending' | 'approved' | 'rejected'
  moderator_note text,
  moderated_by uuid references auth.users(id) on delete set null,
  date_submitted timestamptz default now(),
  date_moderated timestamptz
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  report_id uuid references public.reports(id) on delete cascade,
  message text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- ------------------------------------------------------------- Functions

-- True when the signed-in user is a moderator. Used by the policies below.
create function public.is_moderator()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = 'moderator'
  );
$$;

-- Gives every new account default preferences and the 'user' role.
create function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.accessibility_preferences (user_id) values (new.id);
  insert into public.user_roles (user_id, role) values (new.id, 'user');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------- Row level security

alter table public.locations enable row level security;
alter table public.accessibility_features enable row level security;
alter table public.accessibility_preferences enable row level security;
alter table public.user_roles enable row level security;
alter table public.reports enable row level security;
alter table public.notifications enable row level security;

-- Locations and features: anyone can read, only moderators can change.
create policy "locations_read_all" on public.locations for select using (true);
create policy "locations_insert_mod" on public.locations for insert with check (public.is_moderator());
create policy "locations_update_mod" on public.locations for update using (public.is_moderator());
create policy "locations_delete_mod" on public.locations for delete using (public.is_moderator());

create policy "features_read_all" on public.accessibility_features for select using (true);
create policy "features_insert_mod" on public.accessibility_features for insert with check (public.is_moderator());
create policy "features_update_mod" on public.accessibility_features for update using (public.is_moderator());
create policy "features_delete_mod" on public.accessibility_features for delete using (public.is_moderator());

-- Preferences: users manage their own. Moderators can read them, because the
-- moderation page works out who to notify when a feature's status changes.
create policy "prefs_own" on public.accessibility_preferences for all using (auth.uid() = user_id);
create policy "prefs_read_mod" on public.accessibility_preferences for select using (public.is_moderator());

-- Roles: users can read their own. There is deliberately no write policy, so
-- nobody can promote themselves; set moderators from the Supabase dashboard.
create policy "roles_read_own" on public.user_roles for select using (auth.uid() = user_id);

-- Reports: users see their own, moderators see all. New reports must be
-- pending, with the moderation fields left empty.
create policy "reports_read_own_or_mod" on public.reports for select
  using (auth.uid() = user_id or public.is_moderator());
create policy "reports_insert_own" on public.reports for insert
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and moderator_note is null
    and moderated_by is null
    and date_moderated is null
  );
create policy "reports_update_mod" on public.reports for update using (public.is_moderator());

-- Notifications: users manage their own; only moderators create them.
create policy "notifs_read_own" on public.notifications for select using (auth.uid() = user_id);
create policy "notifs_update_own" on public.notifications for update using (auth.uid() = user_id);
create policy "notifs_delete_own" on public.notifications for delete using (auth.uid() = user_id);
create policy "notifs_insert_mod" on public.notifications for insert with check (public.is_moderator());

-- -------------------------------------------------------------- Realtime

alter publication supabase_realtime add table public.reports;
alter publication supabase_realtime add table public.accessibility_features;
alter publication supabase_realtime add table public.notifications;
