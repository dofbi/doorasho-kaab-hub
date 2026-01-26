
# Add Current City and Poll Station to User Profiles

## Overview

This feature will add two new fields to user profiles:
1. **Current City** - A text field for the user's city
2. **Poll Station** - A dropdown to select from existing polling stations

These fields will be available when creating new users and displayed in the team members table.

---

## Database Changes

Add two new columns to the `profiles` table:

| Column | Type | Description |
|--------|------|-------------|
| `current_city` | text | User's current city (nullable) |
| `polling_station_id` | uuid | Reference to polling_stations table (nullable) |

The `polling_station_id` will have a foreign key relationship to the `polling_stations` table.

---

## Changes Required

### 1. Database Migration

Add the new columns to the `profiles` table:
- `current_city` (text, nullable)
- `polling_station_id` (uuid, nullable, references polling_stations)

Update the `handle_new_user` trigger to include these fields from user metadata.

### 2. Update Edge Function: `create-admin-user`

Modify the function to:
- Accept `currentCity` and `pollingStationId` in the request body
- Include these in the `user_metadata` when creating the user
- The trigger will automatically populate the profiles table

### 3. Update Users.tsx - Add Team Member Dialog

Add two new form fields:
- **Current City**: Text input field
- **Poll Station**: Select dropdown populated from `polling_stations` table

New form fields will appear after the Role selector.

### 4. Update CSVUserImport Component

Update CSV parsing to recognize new columns:
- `current_city` - User's city
- `polling_station_id` - UUID of the polling station (optional)

Update the download template to include example values.

### 5. Update Users Table Display

Add new columns to the team members table:
- City column showing `current_city`
- Station column showing the polling station name (with a join to polling_stations)

### 6. Update Edit Functionality

Allow admins to edit user's city and polling station (future enhancement or can be included).

---

## UI Preview

### Add Team Member Dialog

```text
+----------------------------------------+
|  Add Team Member                       |
+----------------------------------------+
|  Full Name     [________________]      |
|  Email Address [________________]      |
|  Password      [________] [🔄] [📋]    |
|  Role          [Viewer        ▼]       |
|  Current City  [________________]      |
|  Poll Station  [Select station ▼]      |
|                                        |
|         [Cancel]  [Create User]        |
+----------------------------------------+
```

### Team Members Table

```text
| Name | Email | Role | City | Station | Joined | Actions |
|------|-------|------|------|---------|--------|---------|
| John | j@... | Admin| Garowe| Xaafada | Jan 26 | ✏️ 🗑️  |
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `supabase/functions/create-admin-user/index.ts` | Accept and pass currentCity, pollingStationId |
| `src/pages/admin/Users.tsx` | Add form fields, fetch polling stations, display in table |
| `src/components/admin/users/CSVUserImport.tsx` | Support new CSV columns |

---

## Technical Details

### Edge Function Update

The `create-admin-user` function will be updated to:
1. Accept `currentCity` and `pollingStationId` in the request body
2. Pass these to `user_metadata` when creating the user
3. The `handle_new_user` trigger will be updated to copy these to the profiles table

### Database Trigger Update

The `handle_new_user` function will be modified:
```sql
INSERT INTO public.profiles (id, email, full_name, current_city, polling_station_id)
VALUES (
  NEW.id,
  NEW.email,
  COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
  NEW.raw_user_meta_data->>'current_city',
  (NEW.raw_user_meta_data->>'polling_station_id')::uuid
);
```

### Fetching Polling Stations

A new query will fetch active polling stations for the dropdown:
```typescript
const { data: stations } = await supabase
  .from("polling_stations")
  .select("id, name, region")
  .eq("is_active", true)
  .order("name");
```

### Profile Query Update

The users query will be updated to include the polling station name:
```typescript
const { data: profiles } = await supabase
  .from("profiles")
  .select(`
    id, email, full_name, current_city,
    polling_station:polling_stations(id, name)
  `)
  .in("id", userIds);
```

---

## CSV Template Update

New template format:
```csv
full_name,email,password,role,current_city,polling_station_id
John Doe,john@example.com,SecurePass123!,viewer,Garowe,03127d84-3897-4f64-b9e9-0b0bba10218b
Jane Smith,jane@example.com,AnotherPass456!,moderator,Mogadishu,
```

Poll station ID is optional - if not provided, the field will be null.
