import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, GripVertical } from "lucide-react";
import type {
  ApplicationFormSettings,
  ApplicationFormField,
  ApplicationFormFieldType,
  ApplicationFormFieldOption,
} from "@/hooks/useSiteSettings";

const DEFAULT_FORM: ApplicationFormSettings = {
  title: "Apply to Become an Ambassador",
  title_so: "Codso Inaad Noqoto Safiir",
  subtitle: "",
  subtitle_so: "",
  submit_label: "Submit Application",
  submit_label_so: "Gudbi Codsiga",
  success_title: "Thank you for applying!",
  success_title_so: "Mahadsanid codsigaaga!",
  success_message: "We've received your application. Our team will review it and contact you soon.",
  success_message_so: "Waan helnay codsigaaga. Kooxdayadu way dib u eegi doontaa oo ay ku soo xiriiri doontaa dhowaan.",
  fields: [],
};

const FIELD_TYPES: { value: ApplicationFormFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "email", label: "Email" },
  { value: "tel", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "textarea", label: "Long Text" },
  { value: "select", label: "Dropdown" },
  { value: "checkbox", label: "Checkbox (single or multi)" },
  { value: "radio", label: "Radio" },
];

interface Props {
  value?: ApplicationFormSettings;
  onChange: (next: ApplicationFormSettings) => void;
}

export function AmbassadorFormEditor({ value, onChange }: Props) {
  const form = value ?? DEFAULT_FORM;

  const update = (patch: Partial<ApplicationFormSettings>) => {
    onChange({ ...form, ...patch });
  };

  const updateField = (index: number, patch: Partial<ApplicationFormField>) => {
    const fields = [...form.fields];
    fields[index] = { ...fields[index], ...patch };
    onChange({ ...form, fields });
  };

  const removeField = (index: number) => {
    const fields = form.fields.filter((_, i) => i !== index);
    onChange({ ...form, fields });
  };

  const addField = () => {
    const newField: ApplicationFormField = {
      key: `custom_${Date.now()}`,
      type: "text",
      label: "New Field",
      label_so: "Goob Cusub",
      placeholder: "",
      placeholder_so: "",
      help_text: "",
      help_text_so: "",
      required: false,
      visible: true,
      sort_order: form.fields.length + 1,
      is_system: false,
    };
    onChange({ ...form, fields: [...form.fields, newField] });
  };

  const addPageBreak = () => {
    const newField: ApplicationFormField = {
      key: `page_break_${Date.now()}`,
      type: "page_break",
      label: "Page Break",
      label_so: "Bog Cusub",
      required: false,
      visible: true,
      sort_order: form.fields.length + 1,
      is_system: false,
      options: [],
    };
    onChange({ ...form, fields: [...form.fields, newField] });
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = form.fields.findIndex((f) => f.key === active.id);
    const newIndex = form.fields.findIndex((f) => f.key === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(form.fields, oldIndex, newIndex).map((f, i) => ({
      ...f,
      sort_order: i + 1,
    }));
    onChange({ ...form, fields: reordered });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Application Form</CardTitle>
        <CardDescription>
          Edit the public Ambassador application form — labels, placeholders, validation, and custom fields.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Form-level settings */}
        <div className="space-y-3 pb-6 border-b">
          <Label className="text-base font-semibold">Form Header & Messages</Label>
          <Tabs defaultValue="en">
            <TabsList className="mb-3">
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="so">Somali</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-3">
              <div className="space-y-1.5">
                <Label>Page Hero Title</Label>
                <Input
                  value={form.page_title ?? ""}
                  onChange={(e) => update({ page_title: e.target.value })}
                  placeholder="Ambassador Application"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Page Hero Subtitle</Label>
                <Textarea
                  rows={2}
                  value={form.page_subtitle ?? ""}
                  onChange={(e) => update({ page_subtitle: e.target.value })}
                  placeholder="Fill out the form below to start your journey."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Form Title</Label>
                <Input value={form.title} onChange={(e) => update({ title: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Subtitle</Label>
                <Textarea rows={2} value={form.subtitle} onChange={(e) => update({ subtitle: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Submit Button Label</Label>
                <Input value={form.submit_label} onChange={(e) => update({ submit_label: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Success Title</Label>
                <Input value={form.success_title} onChange={(e) => update({ success_title: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Success Message</Label>
                <Textarea rows={2} value={form.success_message} onChange={(e) => update({ success_message: e.target.value })} />
              </div>
            </TabsContent>
            <TabsContent value="so" className="space-y-3">
              <div className="space-y-1.5">
                <Label>Page Hero Title (Somali)</Label>
                <Input
                  value={form.page_title_so ?? ""}
                  onChange={(e) => update({ page_title_so: e.target.value })}
                  placeholder="Codsiga Safiirka"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Page Hero Subtitle (Somali)</Label>
                <Textarea
                  rows={2}
                  value={form.page_subtitle_so ?? ""}
                  onChange={(e) => update({ page_subtitle_so: e.target.value })}
                  placeholder="Buuxi foomka hoose si aad u bilowdo safarkaaga."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Form Title (Somali)</Label>
                <Input value={form.title_so} onChange={(e) => update({ title_so: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Subtitle (Somali)</Label>
                <Textarea rows={2} value={form.subtitle_so} onChange={(e) => update({ subtitle_so: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Submit Button Label (Somali)</Label>
                <Input value={form.submit_label_so} onChange={(e) => update({ submit_label_so: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Success Title (Somali)</Label>
                <Input value={form.success_title_so} onChange={(e) => update({ success_title_so: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Success Message (Somali)</Label>
                <Textarea rows={2} value={form.success_message_so} onChange={(e) => update({ success_message_so: e.target.value })} />
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Fields list */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-base font-semibold">Form Fields</Label>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={addPageBreak}>
                <Plus className="h-4 w-4 mr-1" /> Add Page Break
              </Button>
              <Button size="sm" variant="outline" onClick={addField}>
                <Plus className="h-4 w-4 mr-1" /> Add Custom Field
              </Button>
            </div>
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={form.fields.map((f) => f.key)} strategy={verticalListSortingStrategy}>
              <Accordion type="multiple" className="space-y-2">
                {form.fields.map((field, index) => (
                  <SortableFieldItem
                    key={field.key}
                    field={field}
                    onChange={(patch) => updateField(index, patch)}
                    onRemove={() => removeField(index)}
                  />
                ))}
              </Accordion>
            </SortableContext>
          </DndContext>

          {form.fields.length === 0 && (
            <p className="text-sm text-muted-foreground py-4 text-center border rounded-lg">
              No fields yet. Click "Add Custom Field" to start.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function SortableFieldItem({
  field,
  onChange,
  onRemove,
}: {
  field: ApplicationFormField;
  onChange: (patch: Partial<ApplicationFormField>) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.key,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const updateOption = (idx: number, patch: Partial<ApplicationFormFieldOption>) => {
    const options = [...(field.options ?? [])];
    options[idx] = { ...options[idx], ...patch };
    onChange({ options });
  };

  const addOption = () => {
    const options = [...(field.options ?? []), { value: `option_${Date.now()}`, label: "New option", label_so: "Doorasho cusub" }];
    onChange({ options });
  };

  const removeOption = (idx: number) => {
    const options = (field.options ?? []).filter((_, i) => i !== idx);
    onChange({ options });
  };

  const hasOptions = field.type === "select" || field.type === "radio" || field.type === "checkbox";

  if (field.type === "page_break") {
    return (
      <div ref={setNodeRef} style={style}>
        <div className="border border-dashed rounded-lg px-3 py-2 flex items-center gap-2 bg-muted/30">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 text-muted-foreground hover:text-foreground touch-none"
            aria-label="Drag to reorder"
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <div className="flex-1 flex items-center gap-2 text-muted-foreground text-sm font-medium">
            <span className="flex-1 border-t border-dashed" />
            <Badge variant="secondary" className="text-xs">Page Break</Badge>
            <span className="flex-1 border-t border-dashed" />
          </div>
          <Button variant="ghost" size="icon" onClick={onRemove} aria-label="Delete page break">
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div ref={setNodeRef} style={style}>
      <AccordionItem value={field.key} className="border rounded-lg px-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 text-muted-foreground hover:text-foreground touch-none"
            aria-label="Drag to reorder"
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <AccordionTrigger className="flex-1 hover:no-underline py-3">
            <div className="flex items-center gap-2 flex-1 text-left">
              <span className="text-sm font-medium truncate">{field.label || field.key}</span>
              <Badge variant="outline" className="text-xs">{field.type}</Badge>
              {field.is_system && <Badge variant="secondary" className="text-xs">System</Badge>}
              {field.required && <Badge className="text-xs bg-destructive/10 text-destructive border-destructive/30">Required</Badge>}
              {!field.visible && <Badge variant="outline" className="text-xs">Hidden</Badge>}
            </div>
          </AccordionTrigger>
        </div>
        <AccordionContent className="pb-4 space-y-4">
          {/* Type + Key (only for non-system) */}
          {!field.is_system && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Field Key</Label>
                <Input
                  value={field.key}
                  onChange={(e) => onChange({ key: e.target.value.replace(/[^a-z0-9_]/gi, "_").toLowerCase() })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Field Type</Label>
                <select
                  value={field.type}
                  onChange={(e) => onChange({ type: e.target.value as ApplicationFormFieldType })}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {FIELD_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <Tabs defaultValue="en">
            <TabsList className="mb-2">
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="so">Somali</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-3">
              <div className="space-y-1.5">
                <Label>Label</Label>
                <Input value={field.label} onChange={(e) => onChange({ label: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Placeholder</Label>
                <Input value={field.placeholder ?? ""} onChange={(e) => onChange({ placeholder: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Help Text</Label>
                <Input value={field.help_text ?? ""} onChange={(e) => onChange({ help_text: e.target.value })} />
              </div>
            </TabsContent>
            <TabsContent value="so" className="space-y-3">
              <div className="space-y-1.5">
                <Label>Label (Somali)</Label>
                <Input value={field.label_so} onChange={(e) => onChange({ label_so: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Placeholder (Somali)</Label>
                <Input value={field.placeholder_so ?? ""} onChange={(e) => onChange({ placeholder_so: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Help Text (Somali)</Label>
                <Input value={field.help_text_so ?? ""} onChange={(e) => onChange({ help_text_so: e.target.value })} />
              </div>
            </TabsContent>
          </Tabs>

          {/* Options for select/radio */}
          {hasOptions && (
            <div className="space-y-2 pt-2 border-t">
              <div className="flex items-center justify-between">
                <Label>Options</Label>
                <Button size="sm" variant="outline" onClick={addOption}>
                  <Plus className="h-3 w-3 mr-1" /> Add Option
                </Button>
              </div>
              <div className="space-y-2">
                {(field.options ?? []).map((opt, idx) => (
                  <div key={idx} className="grid grid-cols-[1fr,1fr,1fr,auto] gap-2 items-center">
                    <Input
                      placeholder="value"
                      value={opt.value}
                      onChange={(e) => updateOption(idx, { value: e.target.value })}
                    />
                    <Input
                      placeholder="Label (EN)"
                      value={opt.label}
                      onChange={(e) => updateOption(idx, { label: e.target.value })}
                    />
                    <Input
                      placeholder="Label (SO)"
                      value={opt.label_so}
                      onChange={(e) => updateOption(idx, { label_so: e.target.value })}
                    />
                    <Button variant="ghost" size="icon" onClick={() => removeOption(idx)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                {(field.options ?? []).length === 0 && (
                  <p className="text-xs text-muted-foreground">No options yet.</p>
                )}
              </div>
            </div>
          )}

          {/* Toggles + delete */}
          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch checked={field.visible} onCheckedChange={(v) => onChange({ visible: v })} />
                <Label className="text-sm">Visible</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={field.required} onCheckedChange={(v) => onChange({ required: v })} />
                <Label className="text-sm">Required</Label>
              </div>
            </div>
            {!field.is_system && (
              <Button variant="ghost" size="sm" onClick={onRemove} className="text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4 mr-1" /> Delete Field
              </Button>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </div>
  );
}
