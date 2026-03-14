create table public.locations (
    id
    name
    description
    lat
    lng
    created_at
)

create table public.accessibility_features (
    id
    location_id
    type
    status
    description
    created_at
)
