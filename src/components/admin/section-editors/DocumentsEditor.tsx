import { useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Plus, Trash2, GripVertical, Upload, Loader2, FileCheck, CalendarIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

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
  updated_date?: string;
}

interface DocumentsEditorProps {
  documents: Document[];
  onChange: (documents: Document[]) => void;
  layout: 'grid' | 'list' | 'cards';
  onLayoutChange: (layout: 'grid' | 'list' | 'cards') => void;
  columns: number;
  onColumnsChange: (columns: number) => void;
  showDescription: boolean;
  onShowDescriptionChange: (show: boolean) => void;
  showFileSize: boolean;
  onShowFileSizeChange: (show: boolean) => void;
  showSource: boolean;
  onShowSourceChange: (show: boolean) => void;
  showUpdatedDate: boolean;
  onShowUpdatedDateChange: (show: boolean) => void;
}

export function DocumentsEditor({
  documents,
  onChange,
  layout,
  onLayoutChange,
  columns,
  onColumnsChange,
  showDescription,
  onShowDescriptionChange,
  showFileSize,
  onShowFileSizeChange,
  showSource,
  onShowSourceChange,
  showUpdatedDate,
  onShowUpdatedDateChange,
}: DocumentsEditorProps) {
  const { toast } = useToast();
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const addDocument = () => {
    onChange([
      ...documents,
      { title: "", file_url: "" },
    ]);
  };

  const updateDocument = (index: number, updates: Partial<Document>) => {
    const updated = [...documents];
    updated[index] = { ...updated[index], ...updates };
    onChange(updated);
  };

  const removeDocument = (index: number) => {
    onChange(documents.filter((_, i) => i !== index));
  };

  const detectFileType = (url: string): string => {
    const extension = url.split('.').pop()?.toLowerCase() || '';
    return extension;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileUpload = async (index: number, file: File) => {
    setUploadingIndex(index);
    setUploadProgress(0);

    try {
      const fileExt = file.name.split('.').pop()?.toLowerCase() || '';
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `documents/${fileName}`;

      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 100);

      const { error: uploadError } = await supabase.storage
        .from('content-files')
        .upload(filePath, file, { cacheControl: '31536000' });

      clearInterval(progressInterval);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('content-files')
        .getPublicUrl(filePath);

      setUploadProgress(100);

      updateDocument(index, {
        file_url: urlData.publicUrl,
        file_type: fileExt,
        file_size: formatFileSize(file.size),
        title: documents[index].title || file.name.replace(/\.[^/.]+$/, ""),
      });

      toast({
        title: "File uploaded",
        description: `${file.name} uploaded successfully.`,
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploadingIndex(null);
      setUploadProgress(0);
    }
  };

  return (
    <div className="space-y-6">
      {/* Layout Settings */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Layout</Label>
          <Select value={layout} onValueChange={onLayoutChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="grid">Grid</SelectItem>
              <SelectItem value="list">List</SelectItem>
              <SelectItem value="cards">Cards</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Columns</Label>
          <Select value={columns.toString()} onValueChange={(v) => onColumnsChange(Number(v))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2">2 Columns</SelectItem>
              <SelectItem value="3">3 Columns</SelectItem>
              <SelectItem value="4">4 Columns</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Toggle Options */}
      <div className="flex flex-wrap gap-6">
        <div className="flex items-center gap-2">
          <Switch 
            checked={showDescription} 
            onCheckedChange={onShowDescriptionChange} 
          />
          <Label>Show Descriptions</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch 
            checked={showFileSize} 
            onCheckedChange={onShowFileSizeChange} 
          />
          <Label>Show File Size</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch 
            checked={showSource} 
            onCheckedChange={onShowSourceChange} 
          />
          <Label>Show Source</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch 
            checked={showUpdatedDate} 
            onCheckedChange={onShowUpdatedDateChange} 
          />
          <Label>Show Updated Date</Label>
        </div>
      </div>

      {/* Documents List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Documents</Label>
          <Button onClick={addDocument} size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-1" />
            Add Document
          </Button>
        </div>

        {documents.map((doc, index) => (
          <div key={index} className="border rounded-lg p-4 space-y-4 bg-muted/30">
            <div className="flex items-center gap-2">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium text-sm">Document {index + 1}</span>
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto h-8 w-8 text-destructive hover:text-destructive"
                onClick={() => removeDocument(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <Tabs defaultValue="english" className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                <TabsTrigger value="english">English</TabsTrigger>
                <TabsTrigger value="somali">Somali</TabsTrigger>
              </TabsList>
              <TabsContent value="english" className="space-y-3 mt-3">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={doc.title}
                    onChange={(e) => updateDocument(index, { title: e.target.value })}
                    placeholder="e.g., Voter Registration Form"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={doc.description || ""}
                    onChange={(e) => updateDocument(index, { description: e.target.value })}
                    placeholder="Brief description of the document"
                    rows={2}
                  />
                </div>
              </TabsContent>
              <TabsContent value="somali" className="space-y-3 mt-3">
                <div className="space-y-2">
                  <Label>Title (Somali)</Label>
                  <Input
                    value={doc.title_so || ""}
                    onChange={(e) => updateDocument(index, { title_so: e.target.value })}
                    placeholder="e.g., Foomka Diiwaangelinta Codeeye"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description (Somali)</Label>
                  <Textarea
                    value={doc.description_so || ""}
                    onChange={(e) => updateDocument(index, { description_so: e.target.value })}
                    placeholder="Sharaxaad gaaban oo ku saabsan dukumeentiga"
                    rows={2}
                  />
                </div>
              </TabsContent>
            </Tabs>

            {/* Source Attribution */}
            <div className="border-t pt-4 mt-4">
              <Label className="text-sm font-medium mb-3 block">Source Attribution</Label>
              <Tabs defaultValue="english" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                  <TabsTrigger value="english">English</TabsTrigger>
                  <TabsTrigger value="somali">Somali</TabsTrigger>
                </TabsList>
                <TabsContent value="english" className="space-y-3 mt-3">
                  <div className="space-y-2">
                    <Label>Source Name</Label>
                    <Input
                      value={doc.source || ""}
                      onChange={(e) => updateDocument(index, { source: e.target.value })}
                      placeholder="e.g., National Electoral Commission"
                    />
                  </div>
                </TabsContent>
                <TabsContent value="somali" className="space-y-3 mt-3">
                  <div className="space-y-2">
                    <Label>Source Name (Somali)</Label>
                    <Input
                      value={doc.source_so || ""}
                      onChange={(e) => updateDocument(index, { source_so: e.target.value })}
                      placeholder="e.g., Guddiga Doorashooyinka Qaranka"
                    />
                  </div>
                </TabsContent>
              </Tabs>
              <div className="space-y-2 mt-3">
                <Label>Source URL</Label>
                <Input
                  value={doc.source_url || ""}
                  onChange={(e) => updateDocument(index, { source_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {/* File Upload Section */}
              <div className="space-y-2">
                <Label>Upload File</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                    className="flex-1"
                    disabled={uploadingIndex === index}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleFileUpload(index, file);
                      }
                    }}
                  />
                  {uploadingIndex === index && (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                  {doc.file_url && uploadingIndex !== index && (
                    <FileCheck className="h-4 w-4 text-green-500" />
                  )}
                </div>
                {uploadingIndex === index && (
                  <Progress value={uploadProgress} className="h-2" />
                )}
              </div>

              {/* File URL (manual entry or auto-filled from upload) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 space-y-2">
                  <Label>File URL</Label>
                  <Input
                    value={doc.file_url}
                    onChange={(e) => {
                      const url = e.target.value;
                      updateDocument(index, { 
                        file_url: url,
                        file_type: detectFileType(url)
                      });
                    }}
                    placeholder="https://... or upload a file above"
                  />
                </div>
                <div className="space-y-2">
                  <Label>File Size</Label>
                  <Input
                    value={doc.file_size || ""}
                    onChange={(e) => updateDocument(index, { file_size: e.target.value })}
                    placeholder="e.g., 2.5 MB"
                  />
                </div>
              </div>

              {/* Updated Date */}
              <div className="space-y-2">
                <Label>Updated Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-[200px] justify-start text-left font-normal",
                        !doc.updated_date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {doc.updated_date 
                        ? format(new Date(doc.updated_date), "PPP") 
                        : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={doc.updated_date ? new Date(doc.updated_date) : undefined}
                      onSelect={(date) => updateDocument(index, { 
                        updated_date: date?.toISOString() 
                      })}
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="space-y-2">
              <Label>File Type</Label>
              <Select 
                value={doc.file_type || detectFileType(doc.file_url) || "other"} 
                onValueChange={(v) => updateDocument(index, { file_type: v })}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="doc">Word (DOC)</SelectItem>
                  <SelectItem value="docx">Word (DOCX)</SelectItem>
                  <SelectItem value="xls">Excel (XLS)</SelectItem>
                  <SelectItem value="xlsx">Excel (XLSX)</SelectItem>
                  <SelectItem value="ppt">PowerPoint</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        ))}

        {documents.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No documents added yet. Click "Add Document" to add downloadable files.
          </p>
        )}
      </div>
    </div>
  );
}
