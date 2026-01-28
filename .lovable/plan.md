
# Add Resource Details Field to Resource Form

## Overview

The resource form in the admin panel is missing a "Resource Details" field. While news articles and courses have a rich text editor for their body content, resources only have the document upload section without any way to add detailed content.

This is problematic because:
- The `body` field exists in the database schema
- The `ResourceDetail.tsx` page already renders `resource.body` content
- But admins have no way to enter this content through the form

---

## Current State

| Content Type | Has Body/Details Field | UI Component |
|--------------|------------------------|--------------|
| News | Yes | RichTextEditor under "Article Details" |
| Course | Yes | Textarea under "Course Details" |
| **Resource** | **No** | Only "Document Upload" |
| Voter Guide | No | Only "Document Upload" |

---

## Solution

Add a "Resource Details" section to the resource form with a rich text editor, similar to how news articles work.

### Implementation

In `src/pages/admin/ContentForm.tsx`, add a new Card section for resources that includes:

1. **Resource Details Card** with a RichTextEditor for the `body` field
2. Place it after the "Document Upload" section

```typescript
{contentType === "resource" && (
  <>
    {/* Existing Document Upload Card */}
    <Card>
      <CardHeader>
        <CardTitle>Document Upload</CardTitle>
      </CardHeader>
      {/* ... existing upload code ... */}
    </Card>

    {/* NEW: Resource Details Card */}
    <Card>
      <CardHeader>
        <CardTitle>Resource Details</CardTitle>
      </CardHeader>
      <CardContent>
        <FormField
          control={form.control}
          name="body"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Detailed Content</FormLabel>
              <FormDescription>
                Optional. Add additional information, summaries, or key points about this resource.
              </FormDescription>
              <FormControl>
                <RichTextEditor
                  content={field.value || ""}
                  onChange={field.onChange}
                  placeholder="Add detailed resource information..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  </>
)}
```

---

## Files to Modify

| File | Change |
|------|--------|
| `src/pages/admin/ContentForm.tsx` | Add "Resource Details" Card with RichTextEditor for the `body` field |

---

## Form Layout After Change

**Resource Form Sections:**
1. Basic Information (Title, Description, Category, Tags)
2. Document Upload (PDF/DOCX file)
3. **Resource Details (NEW)** - Rich text content
4. Source Attribution (Source name, Source URL)
5. Publishing Options (Publish toggle)

---

## Testing Steps

1. Navigate to Admin > Content > Create New Resource
2. Verify the "Resource Details" section appears below "Document Upload"
3. Add content using the rich text editor
4. Save the resource
5. View the resource on the public `/resources/:id` page
6. Verify the detailed content displays correctly
