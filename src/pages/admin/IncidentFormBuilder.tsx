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
import { ToastAction } from "@/components/ui/toast";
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
import { toast } from "@/hooks/use-toast";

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

type BuilderFieldType = "text" | "number" | "date" | "select" | "location";

const INLINE_FIELD_TYPES: { value: BuilderFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "select", label: "Select" },
  { value: "location", label: "Location" },
];

const LOCATION_SYSTEM_KEYS = new Set([
  "location",
  "region",
  "district",
  "city",
  "admin_region",
  "latitude",
  "longitude",
]);

const OPTION_EDITABLE_SYSTEM_KEYS = new Set(["incident_type", "priority", "region"]);

const SYSTEM_FIELD_DEFAULT_OPTIONS: Partial<Record<string, FormFieldOption[]>> = {
  incident_type: [
    { value: "voter_intimidation", label: "Voter intimidation", label_so: "Cabsi gelinta codbixiyaha" },
    { value: "ballot_tampering", label: "Ballot tampering", label_so: "Faragelinta warqadda codbixinta" },
    { value: "polling_station_issues", label: "Polling station issues", label_so: "Dhibaatooyinka goobta codbixinta" },
    { value: "registration_problems", label: "Registration problems", label_so: "Dhibaatooyinka diiwaangelinta" },
    { value: "campaign_violations", label: "Campaign violations", label_so: "Xadgudubyada ololaha" },
    { value: "accessibility_issues", label: "Accessibility issues", label_so: "Dhibaatooyinka helitaanka" },
    { value: "other", label: "Other", label_so: "Kale" },
  ],
  priority: [
    { value: "low", label: "Low", label_so: "Hoose" },
    { value: "medium", label: "Medium", label_so: "Dhexe" },
    { value: "high", label: "High", label_so: "Sare" },
    { value: "critical", label: "Critical", label_so: "Aad u daran" },
  ],
  region: [
    { value: "banadir", label: "Banadir", label_so: "Banaadir" },
    { value: "hirshabelle", label: "Hirshabelle", label_so: "Hirshabeelle" },
    { value: "galmudug", label: "Galmudug", label_so: "Galmudug" },
    { value: "south_west", label: "South West", label_so: "Koonfur Galbeed" },
    { value: "jubaland", label: "Jubaland", label_so: "Jubbaland" },
    { value: "puntland", label: "Puntland", label_so: "Puntland" },
    { value: "somaliland", label: "Somaliland", label_so: "Somaliland" },
    { value: "other", label: "Other", label_so: "Kale" },
  ],
};

const SYSTEM_FIELD_ASSIGNMENTS = [
  { value: "custom", label: "Custom field" },
  { value: "incident_type", label: "Incident Type" },
  { value: "priority", label: "Priority" },
  { value: "region", label: "Region" },
] as const;

const SYSTEM_FIELD_LABELS: Partial<Record<string, { label: string; label_so: string }>> = {
  incident_type: { label: "Incident Type", label_so: "Nooca dhacdada" },
  priority: { label: "Priority", label_so: "Mudnaanta" },
  region: { label: "Region", label_so: "Gobolka" },
};

const fieldSupportsOptions = (field: IncidentFormField) =>
  ["select", "radio", "checkbox"].includes(field.field_type) ||
  !!(field.system_field_key && OPTION_EDITABLE_SYSTEM_KEYS.has(field.system_field_key));

const getEditableOptions = (field: IncidentFormField) => {
  if (field.options?.length) return field.options;
  if (field.system_field_key && SYSTEM_FIELD_DEFAULT_OPTIONS[field.system_field_key]) {
    return SYSTEM_FIELD_DEFAULT_OPTIONS[field.system_field_key] ?? [];
  }
  return [];
};

const getPatchFromSystemAssignment = (
  nextSystemKey: string,
  field: IncidentFormField,
): Partial<IncidentFormField> => {
  if (nextSystemKey === "custom") {
    return {
      is_system_field: false,
      system_field_key: null,
    };
  }

  const localizedLabel = SYSTEM_FIELD_LABELS[nextSystemKey];

  return {
    is_system_field: true,
    system_field_key: nextSystemKey,
    field_type: "select",
    label: localizedLabel?.label ?? field.label,
    label_so: localizedLabel?.label_so ?? field.label_so,
    options: SYSTEM_FIELD_DEFAULT_OPTIONS[nextSystemKey] ?? field.options,
  };
};

const inferInlineFieldType = (field: IncidentFormField): BuilderFieldType => {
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
  const [fieldDrafts, setFieldDrafts] = useState<Record<string, IncidentFormField>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<IncidentFormField | null>(null);
  const [pendingDeletionIds, setPendingDeletionIds] = useState<string[]>([]);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const saveTimeoutRef = useRef<number | null>(null);
  const deleteTimeoutsRef = useRef<Record<string, number>>({});

  useEffect(() => {
    setOrderedFields(fields.filter((field) => !pendingDeletionIds.includes(field.id)));
  }, [fields, pendingDeletionIds]);

  useEffect(() => {
    setFieldDrafts((current) => {
      const nextEntries = orderedFields
        .filter((field) => current[field.id])
        .map((field) => [field.id, current[field.id]] as const);

      return Object.fromEntries(nextEntries);
    });
  }, [orderedFields]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }

      Object.values(deleteTimeoutsRef.current).forEach((timeoutId) => {
        window.clearTimeout(timeoutId);
      });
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
    setDeleteConfirm(null);
    setPendingDeletionIds((current) => [...current, field.id]);
    setOrderedFields((current) => current.filter((item) => item.id !== field.id));

    const timeoutId = window.setTimeout(async () => {
      delete deleteTimeoutsRef.current[field.id];
      setSaveStatus("saving");

      try {
        await deleteField.mutateAsync(field.id);
        setPendingDeletionIds((current) => current.filter((id) => id !== field.id));
        announceSaved();
      } catch {
        setPendingDeletionIds((current) => current.filter((id) => id !== field.id));
        setOrderedFields((current) => [...current, field].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)));
        setSaveStatus("idle");
      }
    }, 5000);

    deleteTimeoutsRef.current[field.id] = timeoutId;

    toast({
      title: "Field removed",
      description: `“${field.label}” will be deleted in 5 seconds.`,
      action: (
        <ToastAction
          altText="Undo field deletion"
          onClick={() => {
            const pendingTimeout = deleteTimeoutsRef.current[field.id];
            if (pendingTimeout) {
              window.clearTimeout(pendingTimeout);
              delete deleteTimeoutsRef.current[field.id];
            }

            setPendingDeletionIds((current) => current.filter((id) => id !== field.id));
            setOrderedFields((current) => [...current, field].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)));
            setSaveStatus("idle");
          }}
        >
          Undo
        </ToastAction>
      ),
    });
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

  const regionPreview = useMemo(() => {
    const effectiveFields = orderedFields.map((field) => fieldDrafts[field.id] ?? field);
    const regionField = effectiveFields.find((field) => field.system_field_key === "region");

    if (!regionField) return null;

    return {
      field: regionField,
      options: getEditableOptions(regionField),
    };
  }, [fieldDrafts, orderedFields]);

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
            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">Region field preview</p>
                  <p className="text-sm text-muted-foreground">
                    {regionPreview
                      ? `Mapped to “${regionPreview.field.label || "Untitled field"}” and submitting ${regionPreview.options.length} option${regionPreview.options.length === 1 ? "" : "s"}.`
                      : "No field is currently mapped to Region."}
                  </p>
                </div>

                {regionPreview && (
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="text-xs">{regionPreview.field.label || "Untitled field"}</Badge>
                    <Badge variant="outline" className="text-xs">{regionPreview.field.field_type}</Badge>
                  </div>
                )}
              </div>

              {regionPreview?.options.length ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {regionPreview.options.map((option) => (
                    <div key={`${regionPreview.field.id}-${option.value}`} className="rounded-md border bg-background px-3 py-2">
                      <p className="text-sm font-medium text-foreground">{option.label || option.value}</p>
                      <p className="text-xs text-muted-foreground">value: {option.value}</p>
                      {option.label_so ? <p className="text-xs text-muted-foreground">SO: {option.label_so}</p> : null}
                    </div>
                  ))}
                </div>
              ) : regionPreview ? (
                <p className="mt-3 text-xs text-muted-foreground">This Region field has no options yet.</p>
              ) : null}
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={orderedFields.map((field) => field.id)} strategy={verticalListSortingStrategy}>
                <Accordion type="multiple" className="space-y-2">
                  {orderedFields.map((field) => (
                    <SortableIncidentFieldItem
                      key={field.id}
                      field={field}
                      onDraftChange={(draft) =>
                        setFieldDrafts((current) => ({
                          ...current,
                          [field.id]: draft,
                        }))
                      }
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
  onDraftChange,
  onChange,
  onDuplicate,
  onDelete,
}: {
  field: IncidentFormField;
  onDraftChange: (draft: IncidentFormField) => void;
  onChange: (patch: Partial<IncidentFormField>) => Promise<void>;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id });
  const [draft, setDraft] = useState<IncidentFormField>(field);

  useEffect(() => {
    setDraft(field);
    onDraftChange(field);
  }, [field]);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const editableOptions = getEditableOptions(draft);
  const hasOptions = fieldSupportsOptions(draft);
  const isPageBreak = draft.field_type === "page_break";
  const Icon = FIELD_TYPE_ICONS[draft.field_type] ?? Type;
  const inlineFieldType = inferInlineFieldType(draft);

  const commit = async (patch: Partial<IncidentFormField>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    onDraftChange(next);
    await onChange(patch);
  };

  const updateOption = async (index: number, patch: Partial<FormFieldOption>) => {
    const options = [...editableOptions];
    options[index] = { ...options[index], ...patch };
    const next = { ...draft, options };
    setDraft(next);
    onDraftChange(next);
    await onChange({ options });
  };

  const addOption = async () => {
    const options = [
      ...editableOptions,
      { value: `option_${Date.now()}`, label: "New option", label_so: "Doorasho cusub" },
    ];
    const next = { ...draft, options };
    setDraft(next);
    onDraftChange(next);
    await onChange({ options });
  };

  const removeOption = async (index: number) => {
    const options = editableOptions.filter((_, optionIndex) => optionIndex !== index);
    const next = { ...draft, options };
    setDraft(next);
    onDraftChange(next);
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
          <Button variant="ghost" size="icon" onClick={onDelete}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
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
                <Icon className="h-4 w-4" />
              </div>
              <Badge variant="outline" className="text-xs">{INLINE_FIELD_TYPES.find((item) => item.value === inlineFieldType)?.label}</Badge>
              {draft.is_system_field && <Badge variant="secondary" className="text-xs">System</Badge>}
              {!draft.is_required && <Badge variant="outline" className="text-xs">Optional</Badge>}
              {!draft.is_active && <Badge variant="outline" className="text-xs">Hidden</Badge>}
            </div>
          </div>
        </div>

        <AccordionContent className="space-y-4 pb-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {!draft.is_system_field && (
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
            )}
            <div className="space-y-1.5">
              <Label>System Key</Label>
              <Select
                value={draft.system_field_key ?? "custom"}
                onValueChange={(value) => void commit(getPatchFromSystemAssignment(value, draft))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background">
                  {SYSTEM_FIELD_ASSIGNMENTS.map((assignment) => (
                    <SelectItem key={assignment.value} value={assignment.value}>
                      {assignment.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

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
                <Button size="sm" variant="outline" onClick={() => void addOption()}>
                  <Plus className="mr-1 h-3 w-3" /> Add Option
                </Button>
              </div>
              <div className="space-y-2">
                {editableOptions.map((option, index) => (
                  <div key={`${field.id}-option-${index}`} className="grid items-center gap-2 sm:grid-cols-[1fr,1fr,1fr,auto]">
                    <Input value={option.value} placeholder="value" onChange={(event) => setDraft({ ...draft, options: editableOptions.map((item, optionIndex) => optionIndex === index ? { ...item, value: event.target.value } : item) })} onBlur={() => void updateOption(index, { value: draft.options?.[index]?.value ?? option.value ?? "" })} />
                    <Input value={option.label} placeholder="Label (EN)" onChange={(event) => setDraft({ ...draft, options: editableOptions.map((item, optionIndex) => optionIndex === index ? { ...item, label: event.target.value } : item) })} onBlur={() => void updateOption(index, { label: draft.options?.[index]?.label ?? option.label ?? "" })} />
                    <Input value={option.label_so ?? ""} placeholder="Label (SO)" onChange={(event) => setDraft({ ...draft, options: editableOptions.map((item, optionIndex) => optionIndex === index ? { ...item, label_so: event.target.value } : item) })} onBlur={() => void updateOption(index, { label_so: draft.options?.[index]?.label_so ?? option.label_so ?? "" })} />
                    <Button variant="ghost" size="icon" onClick={() => void removeOption(index)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                {editableOptions.length === 0 && <p className="text-xs text-muted-foreground">No options yet.</p>}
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
              <Button variant="ghost" size="sm" onClick={onDelete} className="text-destructive hover:text-destructive">
                <Trash2 className="mr-1 h-4 w-4" /> Delete Field
              </Button>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </div>
  );
}
