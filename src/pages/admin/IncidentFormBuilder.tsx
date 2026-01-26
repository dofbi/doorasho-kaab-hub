import { useState } from "react";
import { motion, Reorder } from "framer-motion";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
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
  Plus,
  GripVertical,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Type,
  AlignLeft,
  ChevronDown,
  Circle,
  CheckSquare,
  Calendar,
  Clock,
  Upload,
  Minus,
  Save,
} from "lucide-react";
import { FormFieldEditor } from "@/components/admin/FormFieldEditor";
import {
  useIncidentFormFields,
  useCreateFormField,
  useUpdateFormField,
  useDeleteFormField,
  useReorderFormFields,
  type IncidentFormField,
} from "@/hooks/useIncidentForm";

const FIELD_TYPE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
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

const FIELD_TYPE_LABELS: Record<string, string> = {
  text: "Text",
  textarea: "Text Area",
  select: "Dropdown",
  radio: "Radio",
  checkbox: "Checkbox",
  date: "Date",
  time: "Time",
  file: "File Upload",
  page_break: "Page Break",
};

export default function IncidentFormBuilder() {
  const { data: fields = [], isLoading } = useIncidentFormFields();
  const createField = useCreateFormField();
  const updateField = useUpdateFormField();
  const deleteField = useDeleteFormField();
  const reorderFields = useReorderFormFields();

  const [orderedFields, setOrderedFields] = useState<IncidentFormField[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [editingField, setEditingField] = useState<IncidentFormField | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isNewField, setIsNewField] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Sync ordered fields with fetched data
  useState(() => {
    if (fields.length > 0 && orderedFields.length === 0) {
      setOrderedFields(fields);
    }
  });

  // Update ordered fields when data changes
  if (fields.length > 0 && orderedFields.length !== fields.length) {
    setOrderedFields(fields);
  }

  const handleReorder = (newOrder: IncidentFormField[]) => {
    setOrderedFields(newOrder);
    setHasChanges(true);
  };

  const saveOrder = async () => {
    const updates = orderedFields.map((field, index) => ({
      id: field.id,
      sort_order: index + 1,
    }));
    await reorderFields.mutateAsync(updates);
    setHasChanges(false);
  };

  const handleAddField = () => {
    setEditingField(null);
    setIsNewField(true);
    setIsEditorOpen(true);
  };

  const handleEditField = (field: IncidentFormField) => {
    setEditingField(field);
    setIsNewField(false);
    setIsEditorOpen(true);
  };

  const handleSaveField = async (data: Partial<IncidentFormField>) => {
    if (isNewField) {
      const maxSortOrder = Math.max(...orderedFields.map((f) => f.sort_order), 0);
      await createField.mutateAsync({
        ...data,
        sort_order: maxSortOrder + 1,
      });
    } else if (editingField) {
      await updateField.mutateAsync({
        id: editingField.id,
        ...data,
      });
    }
    setIsEditorOpen(false);
  };

  const handleToggleActive = async (field: IncidentFormField) => {
    await updateField.mutateAsync({
      id: field.id,
      is_active: !field.is_active,
    });
  };

  const handleDeleteField = async (id: string) => {
    await deleteField.mutateAsync(id);
    setDeleteConfirm(null);
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="p-6 space-y-4">
          <Skeleton className="h-10 w-64" />
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Incident Form Builder</h1>
            <p className="text-muted-foreground">
              Customize the incident reporting form fields and layout
            </p>
          </div>
          <div className="flex gap-2">
            {hasChanges && (
              <Button onClick={saveOrder} disabled={reorderFields.isPending}>
                <Save className="h-4 w-4 mr-2" />
                Save Order
              </Button>
            )}
            <Button onClick={handleAddField}>
              <Plus className="h-4 w-4 mr-2" />
              Add Field
            </Button>
          </div>
        </div>

        {/* Fields List */}
        <Card>
          <CardHeader>
            <CardTitle>Form Fields</CardTitle>
            <CardDescription>
              Drag and drop to reorder fields. System fields can be reordered but not deleted.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Reorder.Group
              axis="y"
              values={orderedFields}
              onReorder={handleReorder}
              className="space-y-2"
            >
              {orderedFields.map((field) => {
                const Icon = FIELD_TYPE_ICONS[field.field_type] || Type;
                const isPageBreak = field.field_type === "page_break";

                return (
                  <Reorder.Item
                    key={field.id}
                    value={field}
                    className={`${isPageBreak ? "my-4" : ""}`}
                  >
                    <motion.div
                      layout
                      className={`
                        flex items-center gap-3 p-4 rounded-lg border bg-background
                        ${isPageBreak ? "border-dashed border-primary/50 bg-primary/5" : ""}
                        ${!field.is_active ? "opacity-50" : ""}
                        cursor-grab active:cursor-grabbing
                      `}
                    >
                      <GripVertical className="h-5 w-5 text-muted-foreground flex-shrink-0" />

                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <Icon className="h-5 w-5 text-muted-foreground" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground truncate">
                            {field.label}
                          </span>
                          {field.label_so && (
                            <span className="text-sm text-muted-foreground truncate hidden sm:inline">
                              / {field.label_so}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">
                            {FIELD_TYPE_LABELS[field.field_type]}
                          </Badge>
                          {field.is_required && (
                            <Badge variant="destructive" className="text-xs">
                              Required
                            </Badge>
                          )}
                          {field.is_system_field && (
                            <Badge variant="outline" className="text-xs">
                              System
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleActive(field)}
                          title={field.is_active ? "Hide field" : "Show field"}
                        >
                          {field.is_active ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditField(field)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>

                        {!field.is_system_field && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => setDeleteConfirm(field.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  </Reorder.Item>
                );
              })}
            </Reorder.Group>

            {orderedFields.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No form fields yet. Click "Add Field" to get started.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Field Editor Dialog */}
        <FormFieldEditor
          field={editingField}
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          onSave={handleSaveField}
          isNew={isNewField}
        />

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
          <AlertDialogContent className="bg-background">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Field?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete this field. Any data collected for this field will also be removed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteConfirm && handleDeleteField(deleteConfirm)}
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
