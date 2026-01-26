import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2 } from "lucide-react";
import type { IncidentFormField, FormFieldOption } from "@/hooks/useIncidentForm";

interface FormFieldEditorProps {
  field: IncidentFormField | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (field: Partial<IncidentFormField>) => void;
  isNew?: boolean;
}

const FIELD_TYPES = [
  { value: "text", label: "Text Input" },
  { value: "textarea", label: "Text Area" },
  { value: "select", label: "Dropdown Select" },
  { value: "radio", label: "Radio Buttons" },
  { value: "checkbox", label: "Checkbox" },
  { value: "date", label: "Date Picker" },
  { value: "time", label: "Time Picker" },
  { value: "file", label: "File Upload" },
  { value: "page_break", label: "Page Break / Section" },
];

export function FormFieldEditor({
  field,
  isOpen,
  onClose,
  onSave,
  isNew = false,
}: FormFieldEditorProps) {
  const [formData, setFormData] = useState<Partial<IncidentFormField>>(() =>
    field
      ? { ...field }
      : {
          field_type: "text",
          label: "",
          label_so: "",
          placeholder: "",
          placeholder_so: "",
          is_required: false,
          is_active: true,
          options: [],
          validation: {},
          settings: {},
        }
  );

  const [options, setOptions] = useState<FormFieldOption[]>(
    field?.options || []
  );

  const handleSave = () => {
    onSave({
      ...formData,
      options,
    });
    onClose();
  };

  const addOption = () => {
    setOptions([...options, { value: "", label: "", label_so: "" }]);
  };

  const updateOption = (
    index: number,
    key: keyof FormFieldOption,
    value: string
  ) => {
    const updated = [...options];
    updated[index] = { ...updated[index], [key]: value };
    // Auto-generate value from label if not set
    if (key === "label" && !updated[index].value) {
      updated[index].value = value.toLowerCase().replace(/\s+/g, "_");
    }
    setOptions(updated);
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const isPageBreak = formData.field_type === "page_break";
  const hasOptions = ["select", "radio"].includes(formData.field_type || "");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background">
        <DialogHeader>
          <DialogTitle>
            {isNew ? "Add New Field" : "Edit Field"}
            {field?.is_system_field && (
              <span className="ml-2 text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                System Field
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic">Basic</TabsTrigger>
            <TabsTrigger value="options" disabled={!hasOptions}>
              Options
            </TabsTrigger>
            <TabsTrigger value="validation" disabled={isPageBreak}>
              Validation
            </TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4 mt-4">
            {isNew && (
              <div className="space-y-2">
                <Label>Field Type</Label>
                <Select
                  value={formData.field_type}
                  onValueChange={(value) =>
                    setFormData({ ...formData, field_type: value as IncidentFormField["field_type"] })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    {FIELD_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Label (English)</Label>
                <Input
                  value={formData.label || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, label: e.target.value })
                  }
                  placeholder="Enter field label"
                />
              </div>
              <div className="space-y-2">
                <Label>Label (Somali)</Label>
                <Input
                  value={formData.label_so || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, label_so: e.target.value })
                  }
                  placeholder="Geli calaamada goobta"
                />
              </div>
            </div>

            {!isPageBreak && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Placeholder (English)</Label>
                  <Input
                    value={formData.placeholder || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, placeholder: e.target.value })
                    }
                    placeholder="Enter placeholder text"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Placeholder (Somali)</Label>
                  <Input
                    value={formData.placeholder_so || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, placeholder_so: e.target.value })
                    }
                    placeholder="Geli qoraalka meesha"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-6">
              {!isPageBreak && (
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.is_required || false}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, is_required: checked })
                    }
                  />
                  <Label>Required</Label>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.is_active !== false}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, is_active: checked })
                  }
                />
                <Label>Active</Label>
              </div>
            </div>

            {isPageBreak && (
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  Page breaks create multi-step forms. The label will be shown as the section/step title.
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="options" className="space-y-4 mt-4">
            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={index} className="flex gap-2 items-start">
                  <div className="flex-1 grid grid-cols-3 gap-2">
                    <Input
                      value={option.value}
                      onChange={(e) => updateOption(index, "value", e.target.value)}
                      placeholder="Value"
                    />
                    <Input
                      value={option.label}
                      onChange={(e) => updateOption(index, "label", e.target.value)}
                      placeholder="Label (EN)"
                    />
                    <Input
                      value={option.label_so || ""}
                      onChange={(e) => updateOption(index, "label_so", e.target.value)}
                      placeholder="Label (SO)"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeOption(index)}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <Button variant="outline" onClick={addOption} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Option
            </Button>
          </TabsContent>

          <TabsContent value="validation" className="space-y-4 mt-4">
            {["text", "textarea"].includes(formData.field_type || "") && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Min Length</Label>
                  <Input
                    type="number"
                    value={formData.validation?.minLength || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        validation: {
                          ...formData.validation,
                          minLength: parseInt(e.target.value) || undefined,
                        },
                      })
                    }
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Length</Label>
                  <Input
                    type="number"
                    value={formData.validation?.maxLength || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        validation: {
                          ...formData.validation,
                          maxLength: parseInt(e.target.value) || undefined,
                        },
                      })
                    }
                    placeholder="No limit"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Help Text (English)</Label>
              <Textarea
                value={formData.settings?.helpText || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    settings: { ...formData.settings, helpText: e.target.value },
                  })
                }
                placeholder="Additional instructions for this field"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Help Text (Somali)</Label>
              <Textarea
                value={formData.settings?.helpText_so || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    settings: { ...formData.settings, helpText_so: e.target.value },
                  })
                }
                placeholder="Tilmaamaha dheeraadka ah ee goobtan"
                rows={2}
              />
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!formData.label}>
            {isNew ? "Add Field" : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
