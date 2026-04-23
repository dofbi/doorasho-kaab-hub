import { useEffect, useMemo, useRef, useState } from "react";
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
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus,
  Trash2,
  GripVertical,
  Copy,
  Type,
  AlignLeft,
  ChevronDown,
  Circle,
  CheckSquare,
  Calendar,
  Clock,
  Upload,
  Minus,
  MapPin,
} from "lucide-react";
import {
  useIncidentFormFields,
  useCreateFormField,
  useUpdateFormField,
  useDeleteFormField,
  useReorderFormFields,
  type IncidentFormField,
  type FormFieldOption,
} from "@/hooks/useIncidentForm";
import { FALLBACK_REGION_OPTIONS, getSystemFieldOptions } from "@/lib/incidentFormConfig";

const FIELD_TYPES: { value: IncidentFormField["field_type"]; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "textarea", label: "Long Text" },
  { value: "select", label: "Dropdown" },
  { value: "radio", label: "Radio" },
  { value: "checkbox", label: "Checkbox" },
  { value: "date", label: "Date" },
  { value: "time", label: "Time" },
  { value: "file", label: "File Upload" },
  { value: "page_break", label: "Page Break" },
];

type BuilderFieldType = "text" | "number" | "date" | "select" | "location" | "file";

const INLINE_FIELD_TYPES: { value: BuilderFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "select", label: "Select" },
  { value: "location", label: "Location" },
  { value: "file", label: "File Upload" },
];

const LOCATION_SYSTEM_KEYS = new Set([
  "location",
  "district",
  "city",
  "admin_region",
  "latitude",
  "longitude",
]);

const inferInlineFieldType = (field: IncidentFormField): BuilderFieldType => {
  if (field.system_field_key === "evidence_files" || field.field_type === "file") {
    return "file";
  }

  if (field.system_field_key === "region") {
    return "select";
  }

  if (field.system_field_key && LOCATION_SYSTEM_KEYS.has(field.system_field_key)) {
    return "location";
  }

  if (["select", "radio", "checkbox"].includes(field.field_type)) {
    return "select";
  }

  if (["date", "time"].includes(field.field_type)) {
    return "date";
  }

  if (field.validation?.pattern === "^[0-9]+$") {
    return "number";
  }

  return "text";
};

const getPatchFromInlineFieldType = (
  nextType: BuilderFieldType,
  field: IncidentFormField,
): Partial<IncidentFormField> => {
  const nextValidation = { ...(field.validation ?? {}) };
  const nextSettings = { ...(field.settings ?? {}) };

  delete nextValidation.pattern;
  delete nextValidation.min;
  delete nextValidation.max;

  switch (nextType) {
    case "number":
      return {
        field_type: "text",
        validation: { ...nextValidation, pattern: "^[0-9]+$" },
        settings: nextSettings,
        options: [],
      };
    case "date":
      return {
        field_type: "date",
        validation: nextValidation,
        settings: nextSettings,
        options: [],
      };
    case "select":
      return {
        field_type: "select",
        validation: nextValidation,
        settings: nextSettings,
        options: field.options?.length
          ? field.options
          : [{ value: `option_${Date.now()}`, label: "New option", label_so: "Doorasho cusub" }],
      };
    case "file":
      return {
        field_type: "file",
        validation: nextValidation,
        settings: nextSettings,
        options: [],
      };
    case "location":
      return {
        field_type: "text",
        validation: nextValidation,
        settings: { ...nextSettings, icon: "location" },
        options: [],
      };
    case "text":
    default:
      return {
        field_type: "text",
        validation: nextValidation,
        settings: nextSettings,
        options: [],
      };
  }
};

const FIELD_TYPE_ICONS: Record<IncidentFormField["field_type"], React.ComponentType<{ className?: string }>> = {
  text: Type,
  textarea: AlignLeft,
  select: ChevronDown,
  radio: Circle,
  checkbox: CheckSquare,
  date: Calendar,
  time: Clock,
  file: Upload,
  page_break: Minus,
};

const INLINE_TYPE_ICONS: Record<BuilderFieldType, React.ComponentType<{ className?: string }>> = {
  text: Type,
  number: Type,
  date: Calendar,
  select: ChevronDown,
  location: MapPin,
  file: Upload,
};

const getInlineFieldTypeLabel = (field: IncidentFormField, inlineFieldType: BuilderFieldType) => {
  if (field.system_field_key === "region") return "Dropdown";
  if (field.system_field_key === "evidence_files") return "Image Upload";
  return INLINE_FIELD_TYPES.find((item) => item.value === inlineFieldType)?.label ?? inlineFieldType;
};

const DEFAULT_FIELD: Partial<IncidentFormField> = {
  field_type: "text",
  label: "New Field",
  label_so: "Goob Cusub",
  placeholder: "",
  placeholder_so: "",
  is_required: false,
  is_active: true,
  options: [],
  validation: {},
  settings: {},
  is_system_field: false,
  system_field_key: null,
};

export default function IncidentFormBuilder() {
  const { data: fields = [], isLoading } = useIncidentFormFields();
  const createField = useCreateFormField();
  const updateField = useUpdateFormField();
  const deleteField = useDeleteFormField();
  const reorderFields = useReorderFormFields();

  const [orderedFields, setOrderedFields] = useState<IncidentFormField[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<IncidentFormField | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const saveTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setOrderedFields(fields);
  }, [fields]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const announceSaved = () => {
    setSaveStatus("saved");
    if (saveTimeoutRef.current) {
      window.clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = window.setTimeout(() => setSaveStatus("idle"), 1600);
  };

  const persistField = async (id: string, patch: Partial<IncidentFormField>) => {
    setSaveStatus("saving");
    await updateField.mutateAsync({ id, ...patch });
    announceSaved();
  };

  const persistOrder = async (nextFields: IncidentFormField[]) => {
    setSaveStatus("saving");
    await reorderFields.mutateAsync(
      nextFields.map((field, index) => ({
        id: field.id,
        sort_order: index + 1,
      })),
    );
    announceSaved();
  };

  const addField = async (fieldType: IncidentFormField["field_type"] = "text") => {
    const maxSortOrder = Math.max(...orderedFields.map((field) => field.sort_order ?? 0), 0);
    setSaveStatus("saving");
    await createField.mutateAsync({
      ...DEFAULT_FIELD,
      field_type: fieldType,
      label: fieldType === "page_break" ? "Page Break" : DEFAULT_FIELD.label,
      label_so: fieldType === "page_break" ? "Bog Cusub" : DEFAULT_FIELD.label_so,
      sort_order: maxSortOrder + 1,
    });
    announceSaved();
  };

  const duplicateField = async (field: IncidentFormField) => {
    setSaveStatus("saving");
    await createField.mutateAsync({
      field_type: field.field_type,
      label: `${field.label} Copy`,
      label_so: field.label_so,
      placeholder: field.placeholder,
      placeholder_so: field.placeholder_so,
      is_required: field.is_required,
      is_active: field.is_active,
      options: field.options,
      validation: field.validation,
      settings: field.settings,
      is_system_field: false,
      system_field_key: null,
      sort_order: Math.max(...orderedFields.map((item) => item.sort_order ?? 0), 0) + 1,
    });
    announceSaved();
  };

  const removeField = async (field: IncidentFormField) => {
    setSaveStatus("saving");
    await deleteField.mutateAsync(field.id);
    setDeleteConfirm(null);
    announceSaved();
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = orderedFields.findIndex((field) => field.id === active.id);
    const newIndex = orderedFields.findIndex((field) => field.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(orderedFields, oldIndex, newIndex).map((field, index) => ({
      ...field,
      sort_order: index + 1,
    }));

    setOrderedFields(reordered);
    await persistOrder(reordered);
  };

  const statusText = useMemo(() => {
    if (saveStatus === "saving") return "Saving...";
    if (saveStatus === "saved") return "Saved ✅";
    return "";
  }, [saveStatus]);

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="p-6 space-y-4">
          <Skeleton className="h-10 w-72" />
          <Skeleton className="h-20 w-full" />
          <div className="space-y-3">
            {[...Array(5)].map((_, index) => (
              <Skeleton key={index} className="h-24 w-full" />
            ))}
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <Card>
          <CardHeader className="gap-4 sm:flex-row sm:items-end sm:justify-between sm:space-y-0">
            <div className="space-y-1.5">
              <CardTitle>Incident Report Form</CardTitle>
              <CardDescription>
                Edit the current incident form with the same inline workflow used for the Ambassador Application Form.
              </CardDescription>
            </div>

            <div className="flex flex-col items-stretch gap-2 sm:items-end">
              {statusText ? <p className="text-sm text-muted-foreground">{statusText}</p> : <div className="h-5" />}
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => addField("page_break")}>
                  <Plus className="mr-1 h-4 w-4" />
                  Add Page Break
                </Button>
                <Button size="sm" onClick={() => addField("text")}>
                  <Plus className="mr-1 h-4 w-4" />
                  Add Field
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={orderedFields.map((field) => field.id)} strategy={verticalListSortingStrategy}>
                <Accordion type="multiple" className="space-y-2">
                  {orderedFields.map((field) => (
                    <SortableIncidentFieldItem
                      key={field.id}
                      field={field}
                      onChange={(patch) => persistField(field.id, patch)}
                      onDuplicate={() => duplicateField(field)}
                      onDelete={() => setDeleteConfirm(field)}
                    />
                  ))}
                </Accordion>
              </SortableContext>
            </DndContext>

            {orderedFields.length === 0 && (
              <p className="rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
                No fields yet. Use “Add Field” to start editing the current incident form.
              </p>
            )}
          </CardContent>
        </Card>

        <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
          <AlertDialogContent className="bg-background">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete field?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes the field from the current incident form builder. Existing submissions stay unchanged.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteConfirm && removeField(deleteConfirm)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
}

function SortableIncidentFieldItem({
  field,
  onChange,
  onDuplicate,
  onDelete,
}: {
  field: IncidentFormField;
  onChange: (patch: Partial<IncidentFormField>) => Promise<void>;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id });
  const [draft, setDraft] = useState<IncidentFormField>(field);

  useEffect(() => {
    if (field.system_field_key !== "region" || field.options?.length) return;
    void onChange({ field_type: "select", options: FALLBACK_REGION_OPTIONS });
  }, [field.field_type, field.options, field.system_field_key, onChange]);

  useEffect(() => {
    setDraft(field);
  }, [field]);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const hasOptions =
    draft.field_type === "select" ||
    draft.field_type === "radio" ||
    draft.field_type === "checkbox" ||
    draft.system_field_key === "region";
  const isPageBreak = draft.field_type === "page_break";
  const inlineFieldType = inferInlineFieldType(draft);
  const InlineIcon = INLINE_TYPE_ICONS[inlineFieldType] ?? FIELD_TYPE_ICONS[draft.field_type] ?? Type;
  const inlineTypeLabel = getInlineFieldTypeLabel(draft, inlineFieldType);
  const optionItems = draft.options?.length ? draft.options : getSystemFieldOptions(draft);

  const commit = async (patch: Partial<IncidentFormField>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    await onChange(patch);
  };

  const updateOption = async (index: number, patch: Partial<FormFieldOption>) => {
    const options = [...optionItems];
    options[index] = { ...options[index], ...patch };
    setDraft({ ...draft, options });
    await onChange({ options });
  };

  const addOption = async () => {
    const options = [
      ...optionItems,
      { value: `option_${Date.now()}`, label: "New option", label_so: "Doorasho cusub" },
    ];
    setDraft({ ...draft, options });
    await onChange({ options });
  };

  const removeOption = async (index: number) => {
    const options = optionItems.filter((_, optionIndex) => optionIndex !== index);
    setDraft({ ...draft, options });
    await onChange({ options });
  };

  if (isPageBreak) {
    return (
      <div ref={setNodeRef} style={style}>
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-2">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="touch-none cursor-grab p-1 text-muted-foreground hover:text-foreground active:cursor-grabbing"
            aria-label="Drag to reorder"
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <div className="flex flex-1 items-center gap-2 text-sm font-medium text-muted-foreground">
            <span className="flex-1 border-t border-dashed border-border" />
            <Badge variant="secondary" className="text-xs">{draft.label || "Page Break"}</Badge>
            <span className="flex-1 border-t border-dashed border-border" />
          </div>
          <Button variant="ghost" size="icon" onClick={() => void commit({ is_active: !draft.is_active })}>
            <Minus className="h-4 w-4" />
          </Button>
          {!draft.is_system_field && (
            <Button variant="ghost" size="icon" onClick={onDelete}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={setNodeRef} style={style}>
      <AccordionItem value={field.id} className="rounded-lg border px-3">
        <div className="flex items-start gap-2 py-3">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="touch-none cursor-grab p-1 text-muted-foreground hover:text-foreground active:cursor-grabbing"
            aria-label="Drag to reorder"
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <div className="flex-1 space-y-3">
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1.5fr)_220px_auto_auto] lg:items-end">
              <div className="space-y-1.5">
                <Label>Label</Label>
                <Input
                  value={draft.label}
                  onChange={(event) => setDraft({ ...draft, label: event.target.value })}
                  onBlur={() => void commit({ label: draft.label })}
                  placeholder="Untitled field"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Field Type</Label>
                <Select
                  value={inlineFieldType}
                  onValueChange={(value) => void commit(getPatchFromInlineFieldType(value as BuilderFieldType, draft))}
                  disabled={draft.is_system_field}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background">
                    {INLINE_FIELD_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex min-h-10 items-center gap-2 pt-0 lg:pt-6">
                <Switch checked={draft.is_required} onCheckedChange={(value) => void commit({ is_required: value })} />
                <Label className="text-sm">Required</Label>
              </div>

              <div className="flex justify-start lg:justify-end lg:pt-6">
                <AccordionTrigger className="py-0 hover:no-underline">
                  <span className="text-sm text-muted-foreground">More</span>
                </AccordionTrigger>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-left">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <InlineIcon className="h-4 w-4" />
              </div>
              <Badge variant="outline" className="text-xs">{inlineTypeLabel}</Badge>
              {draft.is_system_field && <Badge variant="secondary" className="text-xs">System</Badge>}
              {!draft.is_required && <Badge variant="outline" className="text-xs">Optional</Badge>}
              {!draft.is_active && <Badge variant="outline" className="text-xs">Hidden</Badge>}
            </div>
          </div>
        </div>

        <AccordionContent className="space-y-4 pb-4">
          {!draft.is_system_field && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Field Type</Label>
                <Select value={draft.field_type} onValueChange={(value) => void commit({ field_type: value as IncidentFormField["field_type"] })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background">
                    {FIELD_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>System Key</Label>
                <Input value={draft.system_field_key ?? "Custom field"} disabled />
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
                <Input value={draft.label} onChange={(event) => setDraft({ ...draft, label: event.target.value })} onBlur={() => void commit({ label: draft.label })} />
              </div>
              <div className="space-y-1.5">
                <Label>Placeholder</Label>
                <Input
                  value={draft.placeholder ?? ""}
                  onChange={(event) => setDraft({ ...draft, placeholder: event.target.value })}
                  onBlur={() => void commit({ placeholder: draft.placeholder ?? "" })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Help Text</Label>
                <Textarea
                  rows={2}
                  value={draft.settings?.helpText ?? ""}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      settings: { ...draft.settings, helpText: event.target.value },
                    })
                  }
                  onBlur={() => void commit({ settings: { ...draft.settings, helpText: draft.settings?.helpText ?? "" } })}
                />
              </div>
            </TabsContent>

            <TabsContent value="so" className="space-y-3">
              <div className="space-y-1.5">
                <Label>Label (Somali)</Label>
                <Input value={draft.label_so ?? ""} onChange={(event) => setDraft({ ...draft, label_so: event.target.value })} onBlur={() => void commit({ label_so: draft.label_so ?? "" })} />
              </div>
              <div className="space-y-1.5">
                <Label>Placeholder (Somali)</Label>
                <Input
                  value={draft.placeholder_so ?? ""}
                  onChange={(event) => setDraft({ ...draft, placeholder_so: event.target.value })}
                  onBlur={() => void commit({ placeholder_so: draft.placeholder_so ?? "" })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Help Text (Somali)</Label>
                <Textarea
                  rows={2}
                  value={draft.settings?.helpText_so ?? ""}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      settings: { ...draft.settings, helpText_so: event.target.value },
                    })
                  }
                  onBlur={() => void commit({ settings: { ...draft.settings, helpText_so: draft.settings?.helpText_so ?? "" } })}
                />
              </div>
            </TabsContent>
          </Tabs>

          {hasOptions && (
            <div className="space-y-2 border-t pt-2">
              <div className="flex items-center justify-between">
                <Label>Options</Label>
                {!draft.is_system_field && (
                  <Button size="sm" variant="outline" onClick={() => void addOption()}>
                    <Plus className="mr-1 h-3 w-3" /> Add Option
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                {optionItems.map((option, index) => (
                  <div key={`${field.id}-option-${index}`} className="grid items-center gap-2 sm:grid-cols-[1fr,1fr,1fr,auto]">
                    <Input
                      value={option.value}
                      placeholder="value"
                      disabled={draft.is_system_field}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          options: optionItems.map((item, optionIndex) =>
                            optionIndex === index ? { ...item, value: event.target.value } : item,
                          ),
                        })
                      }
                      onBlur={() => void updateOption(index, { value: optionItems[index]?.value ?? "" })}
                    />
                    <Input
                      value={option.label}
                      placeholder="Label (EN)"
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          options: optionItems.map((item, optionIndex) =>
                            optionIndex === index ? { ...item, label: event.target.value } : item,
                          ),
                        })
                      }
                      onBlur={() => void updateOption(index, { label: optionItems[index]?.label ?? "" })}
                    />
                    <Input
                      value={option.label_so ?? ""}
                      placeholder="Label (SO)"
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          options: optionItems.map((item, optionIndex) =>
                            optionIndex === index ? { ...item, label_so: event.target.value } : item,
                          ),
                        })
                      }
                      onBlur={() => void updateOption(index, { label_so: optionItems[index]?.label_so ?? "" })}
                    />
                    {!draft.is_system_field ? (
                      <Button variant="ghost" size="icon" onClick={() => void removeOption(index)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    ) : (
                      <div className="h-9" />
                    )}
                  </div>
                ))}
                {optionItems.length === 0 && <p className="text-xs text-muted-foreground">No options yet.</p>}
              </div>
            </div>
          )}

          {!isPageBreak && (
            <div className="grid gap-3 border-t pt-2 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Min Length</Label>
                <Input
                  type="number"
                  value={draft.validation?.minLength ?? ""}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      validation: {
                        ...draft.validation,
                        minLength: Number(event.target.value) || undefined,
                      },
                    })
                  }
                  onBlur={() => void commit({ validation: { ...draft.validation, minLength: draft.validation?.minLength } })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Max Length</Label>
                <Input
                  type="number"
                  value={draft.validation?.maxLength ?? ""}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      validation: {
                        ...draft.validation,
                        maxLength: Number(event.target.value) || undefined,
                      },
                    })
                  }
                  onBlur={() => void commit({ validation: { ...draft.validation, maxLength: draft.validation?.maxLength } })}
                />
              </div>
            </div>
          )}

          <div className="flex flex-col justify-between gap-3 border-t pt-2 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch checked={draft.is_active} onCheckedChange={(value) => void commit({ is_active: value })} />
                <Label className="text-sm">Visible</Label>
              </div>
              {!isPageBreak && (
                <div className="flex items-center gap-2">
                  <Switch checked={draft.is_required} onCheckedChange={(value) => void commit({ is_required: value })} />
                  <Label className="text-sm">Required</Label>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={onDuplicate}>
                <Copy className="mr-1 h-4 w-4" /> Duplicate
              </Button>
              {!draft.is_system_field && (
                <Button variant="ghost" size="sm" onClick={onDelete} className="text-destructive hover:text-destructive">
                  <Trash2 className="mr-1 h-4 w-4" /> Delete Field
                </Button>
              )}
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </div>
  );
}
