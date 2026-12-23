## Database setup

AccessMap needs its own Supabase project. No shared credentials are included.

1. Create a new Supabase project.
2. In the SQL editor, run `database/schema.sql`, then `database/seed.sql`.
   The schema also turns on realtime for reports, features and notifications.
3. Copy the project URL and the anon (public) key into `.env`. Use
   `.env.example` as the template. Never use the service role key in this app.

## Making a moderator

Sign up in the app, then run this in the SQL editor with that account's email:

```sql
update public.user_roles set role = 'moderator'
where user_id = (select id from auth.users where email = 'you@example.com');
```

Moderators can edit the map and read every user's preferences, so don't publish
a moderator login for a public demo.
