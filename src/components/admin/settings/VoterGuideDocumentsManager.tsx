import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Save, FileDown, Plus } from "lucide-react";
import { DocumentsEditor } from "@/components/admin/section-editors/DocumentsEditor";
import { 
  useSystemPageSections, 
  useCreateSystemPageSection,
  useUpdateSystemPageSection,
  SYSTEM_PAGE_SLUGS,
} from "@/hooks/useSystemPageSections";
import type { Json } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";

interface Document {
  title: string;
  title_so?: string;
  description?: string;
  description_so?: string;
  file_url: string;
  file_type?: string;
  file_size?: string;
  source?: string;
  source_so?: string;
  source_url?: string;
}

interface DocumentsSettings {
  documents: Document[];
  layout: 'grid' | 'list' | 'cards';
  columns: number;
  show_description: boolean;
  show_file_size: boolean;
  show_source: boolean;
  show_updated_date: boolean;
}

const DEFAULT_SETTINGS: DocumentsSettings = {
  documents: [],
  layout: 'grid',
  columns: 3,
  show_description: true,
  show_file_size: true,
  show_source: true,
  show_updated_date: true,
};

export function VoterGuideDocumentsManager() {
  const { toast } = useToast();
  const systemSlug = SYSTEM_PAGE_SLUGS["voter-guide"];
  const { data: sections = [], isLoading, pageId } = useSystemPageSections(systemSlug);
  const createSection = useCreateSystemPageSection();
  const updateSection = useUpdateSystemPageSection();

  const [localSettings, setLocalSettings] = useState<DocumentsSettings>(DEFAULT_SETTINGS);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Find existing documents section
  const documentsSection = sections.find(s => s.section_type === "documents");

  useEffect(() => {
    if (documentsSection) {
      const settings = (documentsSection.settings as Record<string, unknown>) || {};
      setLocalSettings({
        documents: (settings.documents as Document[]) || [],
        layout: (settings.layout as 'grid' | 'list' | 'cards') || 'grid',
        columns: (settings.columns as number) || 3,
        show_description: settings.show_description !== false,
        show_file_size: settings.show_file_size !== false,
        show_source: settings.show_source !== false,
        show_updated_date: settings.show_updated_date !== false,
      });
    }
  }, [documentsSection]);

  const handleSave = async () => {
    if (!pageId) return;
    setIsSaving(true);

    try {
      if (documentsSection) {
        // Update existing section
        await updateSection.mutateAsync({
          id: documentsSection.id,
          settings: localSettings as unknown as Json,
        });
      } else {
        // Create new documents section
        await createSection.mutateAsync({
          page_id: pageId,
          section_type: "documents",
          title: "Downloadable Documents",
          title_so: "Dukumeentiyada La Dejin Karo",
          sort_order: 0,
          is_visible: true,
          settings: localSettings as unknown as Json,
        });
      }
      setHasChanges(false);
      toast({
        title: "Documents saved",
        description: "Your downloadable documents have been updated.",
      });
    } catch (error) {
      console.error("Failed to save documents:", error);
      toast({
        title: "Save failed",
        description: "Failed to save documents. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const updateLocalSettings = (key: keyof DocumentsSettings, value: unknown) => {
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
          <FileDown className="h-5 w-5 text-primary" />
          Downloadable Documents
        </CardTitle>
        <CardDescription>
          Manage documents that voters can download from the Voter Guide page. These appear in the "Downloadable Documents" card.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {localSettings.documents.length === 0 && !hasChanges ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg">
            <FileDown className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No Documents Yet</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Add downloadable files like voter registration forms, guides, and official documents.
            </p>
            <Button 
              variant="outline" 
              onClick={() => updateLocalSettings("documents", [{ title: "", file_url: "" }])}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Document
            </Button>
          </div>
        ) : (
          <>
            <DocumentsEditor
              documents={localSettings.documents}
              onChange={(documents) => updateLocalSettings("documents", documents)}
              layout={localSettings.layout}
              onLayoutChange={(layout) => updateLocalSettings("layout", layout)}
              columns={localSettings.columns}
              onColumnsChange={(columns) => updateLocalSettings("columns", columns)}
              showDescription={localSettings.show_description}
              onShowDescriptionChange={(show) => updateLocalSettings("show_description", show)}
              showFileSize={localSettings.show_file_size}
              onShowFileSizeChange={(show) => updateLocalSettings("show_file_size", show)}
              showSource={localSettings.show_source}
              onShowSourceChange={(show) => updateLocalSettings("show_source", show)}
              showUpdatedDate={localSettings.show_updated_date}
              onShowUpdatedDateChange={(show) => updateLocalSettings("show_updated_date", show)}
            />

            <div className="flex justify-end pt-4 border-t">
              <Button onClick={handleSave} disabled={isSaving || !hasChanges}>
                {isSaving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Documents
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
