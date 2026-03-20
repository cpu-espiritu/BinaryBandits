# Supabase Row Level Security Policies

## Public Tables

### locations
Allows public read access for map markers.

### study_spaces
Allows public read access for study space data.

### accessibility_features
Allows public read access for accessibility feature information.

## User Tables

### accessibility_preferences
Users can only manage their own accessibility preferences.
Condition: auth.uid() = user_id

### notifications
Users can only view their own notifications.
Condition: auth.uid() = user_id

### reports
Users can create reports and view their own reports.
Condition: auth.uid() = user_id

### user_roles
Users can only view their own role.
Condition: auth.uid() = user_id