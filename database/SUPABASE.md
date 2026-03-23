## Access

Project URL: https://your-project-ref.supabase.co
Anon Key: your-anon-key

To log into the Supabase dashboard:
Email:
Password:

## Moderator/User Test Account

A moderator account has been setup for testing:
Email: moderator@bham.ac.uk
Password: REMOVED

A regular user account:
Email: user@bham.ac.uk
Password: REMOVED

## Database Setup

The full schema.sql is at the root of the project.
To create the databse from scratch:

1. Create a new Supabase project
2. Run schema.sql in the SQL editor
3. Enable real-time by running the following:
   alter publication supabase_realtime add table public.notifications;
   alter publication supabase_realtime add table public.reports;
   alter publication supabase_realtime add table public.accessibility_features;

## Tables
