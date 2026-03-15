create extension if not exists "uuid-ossp"; -- UUID extension

-- Locations
create table public.locations (
    id           uuid primary key default uuid_generate_v4() -- ID values based on random numbers
    name         text not null,
    description  text,
    lat          float not null,
    lng          float not null,
    created_at   timestamptz default now()
)

-- Accessibility features
create table public.accessibility_features (
    id          uuid primary key default uuid_generate_v4(),
    location_id uuid references public.locations(id) on delete cascade,
    type        text not null,   -- 'lift' | 'ramp' | 'automatic_door' | 'tactile_paving' | 'wide_path' | 'seating' | 'accessible_toilet'
    status      text not null default 'operational',  -- 'operational' | 'under_repair' | 'inaccessible'
    description text,
    created_at  timestamptz default now()
)

-- Accessibility preferences
create table public.accessibility preferences (
    id               uuid primary key default uuid_generate_v4(),
    user_id          uuid references auth.users(id) on delete cascade unique,
    lift_access      boolean default false,
    ramp_access      boolean default false,
    wide_paths       boolean default false,
    high_noise       boolean default false,
    tactile_paving   boolean default false,
    high_contrast    boolean default false,
    text_to_speech   boolean default false,
    crowded_areas    boolean default false,
    created_at       timestamptz default now(),
    updated_at       timestamptz default now()

)

create table public.user_roles (
    id      uuid primary key default uuid_generate_v4(),
    user_id uuid references auth.users(id) on delete cascade unique,
    role    text not null default 'user'  -- 'user' | 'moderator'
)

create table public.reports (
    id
    user_id
    feature_id
    description
    status
    moderator_note
    moderated_by
    date_submitte
    date_moderated
)

create table public.notification (
    id           
    user_id
    report_id
    message
    is_read
    created_at
)

create table public.study_spaces (
    id           uuid primary key default uuid_generate_v4(), -- ID based on random numbers
    location_id  uuid references public.locations(id) on delete cascade,
    name         text not null,
    noise_level  text default 'medium',  -- 'quiet' | 'medium' | 'loud'
    is_step_free boolean default true,
    capacity     int default 0,
    occupancy    text default 'low',     -- 'low' | 'medium' | 'high'
    updated_at   timestamptz default now()
)