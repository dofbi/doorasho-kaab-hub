

# Create About Us and Contact Us Pages

## Overview
Create two new editable pages -- "About Us" and "Contact Us" -- using the existing Page Builder infrastructure. Both pages will be fully editable by admins through the Page Builder. The Contact Us page will include a new "Contact Form" section type inspired by the reference image, showing contact info cards on the left and a form on the right.

## What You'll Get

**About Us page** (`/about-us`) with:
- Hero section with title and description
- Content section for the organization's story
- Team section for team members
- Features section for mission/values

**Contact Us page** (`/contact-us`) with:
- Hero section with title
- A new "Contact Form" section that displays contact info cards (phone, email, location, hours) alongside a contact form (name, email, phone, message, submit)
- The existing Contact Info section for map embed

All content is fully editable through the admin Page Builder.

---

## Technical Details

### 1. New "Contact Form" Section Type

**New files:**
- `src/components/sections/ContactFormSection.tsx` -- Public-facing component rendering a two-column layout: contact info cards (phone, email, location, hours) on the left, and a contact form (first name, last name, phone, email, message, submit) on the right, matching the reference image style
- `src/components/admin/section-editors/ContactFormEditor.tsx` -- Admin editor for configuring the contact form fields, labels, and notification email

**Modified files:**
- `src/components/sections/index.ts` -- Export new ContactFormSection
- `src/components/admin/section-editors/index.ts` -- Export new ContactFormEditor
- `src/pages/admin/PageBuilder.tsx` -- Add "contactform" to SECTION_TYPES array and wire up its editor in the switch statement
- `src/pages/DynamicPage.tsx` -- Add "contactform" case to render ContactFormSection
- `src/components/sections/SectionRenderer.tsx` -- Add "contactform" case

### 2. Contact Form Submission

Form submissions will be stored in a new `contact_submissions` Supabase table:
- `id` (uuid, primary key)
- `first_name` (text)
- `last_name` (text)  
- `email` (text)
- `phone` (text)
- `message` (text)
- `page_id` (uuid, nullable -- which page the form was on)
- `created_at` (timestamptz)
- `is_read` (boolean, default false)

RLS: Anyone can INSERT, only admins can SELECT/UPDATE/DELETE.

**New migration file** for creating the table.

### 3. Seed Pages via Migration

A SQL migration will create the two pages and their sections:

**About Us page:**
- Hero section (title: "About Us", content: "Learn more about our mission")
- Content section (title: "Our Story", content: placeholder text)
- Team section (empty members array for admin to fill)
- Features section (title: "Our Values", with placeholder values)

**Contact Us page:**
- Hero section (title: "Contact Us", content: "Get in touch with us")
- Contact Form section (with placeholder contact info from site settings)

Both pages created as `is_published: true` so they're immediately accessible.

### 4. Files Changed Summary

| File | Change |
|------|--------|
| `src/components/sections/ContactFormSection.tsx` | New -- renders contact cards + form |
| `src/components/admin/section-editors/ContactFormEditor.tsx` | New -- admin editor for contact form settings |
| `src/components/sections/index.ts` | Add ContactFormSection export |
| `src/components/admin/section-editors/index.ts` | Add ContactFormEditor export |
| `src/pages/admin/PageBuilder.tsx` | Add contactform to section types + editor |
| `src/pages/DynamicPage.tsx` | Add contactform rendering case |
| `src/components/sections/SectionRenderer.tsx` | Add contactform rendering case |
| `supabase/migrations/[timestamp].sql` | Create contact_submissions table + seed About Us and Contact Us pages |
| `src/integrations/supabase/types.ts` | Updated with new table type |

