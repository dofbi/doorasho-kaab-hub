import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Save, CheckSquare, Plus } from "lucide-react";
import { ChecklistEditor } from "@/components/admin/section-editors/ChecklistEditor";
import { 
  useSystemPageSections, 
  useCreateSystemPageSection,
  useUpdateSystemPageSection,
  SYSTEM_PAGE_SLUGS,
} from "@/hooks/useSystemPageSections";
import type { Json } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

interface ChecklistItem {
  text: string;
  text_so?: string;
  description?: string;
  description_so?: string;
  is_required?: boolean;
}

interface ChecklistSettings {
  items: ChecklistItem[];
  style: 'checkbox' | 'numbered' | 'bullets';
  columns: number;
  show_progress: boolean;
  allow_interaction: boolean;
}

const DEFAULT_SETTINGS: ChecklistSettings = {
  items: [],
  style: 'checkbox',
  columns: 1,
  show_progress: true,
  allow_interaction: true,
};

export function VoterGuideChecklistManager() {
  const { toast } = useToast();
  const systemSlug = SYSTEM_PAGE_SLUGS["voter-guide"];
  const { data: sections = [], isLoading, pageId } = useSystemPageSections(systemSlug);
  const createSection = useCreateSystemPageSection();
  const updateSection = useUpdateSystemPageSection();

  const [localSettings, setLocalSettings] = useState<ChecklistSettings>(DEFAULT_SETTINGS);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Find existing checklist section
  const checklistSection = sections.find(s => s.section_type === "checklist");

  useEffect(() => {
    if (checklistSection) {
      const settings = (checklistSection.settings as Record<string, unknown>) || {};
      setLocalSettings({
        items: (settings.items as ChecklistItem[]) || [],
        style: (settings.style as 'checkbox' | 'numbered' | 'bullets') || 'checkbox',
        columns: (settings.columns as number) || 1,
        show_progress: settings.show_progress !== false,
        allow_interaction: settings.allow_interaction !== false,
      });
    }
  }, [checklistSection]);

  const handleSave = async () => {
    if (!pageId) return;
    setIsSaving(true);

    try {
      if (checklistSection) {
        // Update existing section
        await updateSection.mutateAsync({
          id: checklistSection.id,
          settings: localSettings as unknown as Json,
        });
      } else {
        // Create new checklist section
        await createSection.mutateAsync({
          page_id: pageId,
          section_type: "checklist",
          title: "Election Day Checklist",
          title_so: "Liiska Hubinta Maalinta Doorashada",
          sort_order: 0,
          is_visible: true,
          settings: localSettings as unknown as Json,
        });
      }
      setHasChanges(false);
      toast({
        title: "Checklist saved",
        description: "Your election day checklist has been updated.",
      });
    } catch (error) {
      console.error("Failed to save checklist:", error);
      toast({
        title: "Save failed",
        description: "Failed to save checklist. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const updateLocalSettings = (key: keyof ChecklistSettings, value: unknown) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-primary" />
          Election Day Checklist
        </CardTitle>
        <CardDescription>
          Manage the checklist items that help voters prepare for election day. These appear in the "Election Day Checklist" card.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {localSettings.items.length === 0 && !hasChanges ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg">
            <CheckSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No Checklist Items Yet</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Add items to help voters prepare for election day, like bringing ID or knowing their polling station.
            </p>
            <Button 
              variant="outline" 
              onClick={() => updateLocalSettings("items", [{ text: "", is_required: false }])}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Item
            </Button>
          </div>
        ) : (
          <>
            <ChecklistEditor
              items={localSettings.items}
              onChange={(items) => updateLocalSettings("items", items)}
              style={localSettings.style}
              onStyleChange={(style) => updateLocalSettings("style", style)}
              columns={localSettings.columns}
              onColumnsChange={(columns) => updateLocalSettings("columns", columns)}
              showProgress={localSettings.show_progress}
              onShowProgressChange={(show) => updateLocalSettings("show_progress", show)}
              allowInteraction={localSettings.allow_interaction}
              onAllowInteractionChange={(allow) => updateLocalSettings("allow_interaction", allow)}
            />

            <div className="flex justify-end pt-4 border-t">
              <Button onClick={handleSave} disabled={isSaving || !hasChanges}>
                {isSaving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Checklist
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
