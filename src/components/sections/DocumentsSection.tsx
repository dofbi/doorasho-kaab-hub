import { useLanguage } from "@/contexts/LanguageContext";
import { format } from "date-fns";
import { 
  FileText, 
  FileSpreadsheet, 
  File, 
  Image as ImageIcon, 
  Presentation, 
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Document {
  title: string;
  title_so?: string;
  description?: string;
  description_so?: string;
  file_url: string;
  file_type?: string;
  file_size?: string;
  icon?: string;
  source?: string;
  source_so?: string;
  source_url?: string;
  updated_date?: string;
}

interface DocumentsSectionProps {
  title?: string | null;
  content?: string | null;
  settings: Record<string, unknown>;
}

function getFileTypeFromUrl(url: string): string {
  const extension = url.split('.').pop()?.toLowerCase() || '';
  return extension;
}

function getFileIcon(fileType: string) {
  const type = fileType.toLowerCase();
  
  if (type === 'pdf') {
    return <FileText className="h-8 w-8 text-red-500" />;
  }
  if (['doc', 'docx'].includes(type)) {
    return <FileText className="h-8 w-8 text-blue-500" />;
  }
  if (['xls', 'xlsx', 'csv'].includes(type)) {
    return <FileSpreadsheet className="h-8 w-8 text-green-500" />;
  }
  if (['ppt', 'pptx'].includes(type)) {
    return <Presentation className="h-8 w-8 text-orange-500" />;
  }
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(type)) {
    return <ImageIcon className="h-8 w-8 text-purple-500" />;
  }
  return <File className="h-8 w-8 text-muted-foreground" />;
}

export function DocumentsSection({ title, content, settings }: DocumentsSectionProps) {
  const { language } = useLanguage();
  
  const documents = (settings.documents as Document[]) || [];
  const layout = (settings.layout as 'grid' | 'list' | 'cards') || 'grid';
  const columns = (settings.columns as number) || 3;
  const showDescription = (settings.show_description as boolean) !== false;
  const showFileSize = (settings.show_file_size as boolean) !== false;
  const showSource = (settings.show_source as boolean) !== false;
  const showUpdatedDate = (settings.show_updated_date as boolean) !== false;

  if (documents.length === 0) {
    return null;
  }

  const getLocalizedText = (en?: string | null, so?: string | null) => {
    if (language === 'so' && so) return so;
    return en || '';
  };

  const getGridCols = () => {
    switch (columns) {
      case 2: return 'md:grid-cols-2';
      case 4: return 'md:grid-cols-2 lg:grid-cols-4';
      default: return 'md:grid-cols-2 lg:grid-cols-3';
    }
  };

  const renderSource = (doc: Document) => {
    if (!showSource) return null;
    const sourceName = getLocalizedText(doc.source, doc.source_so);
    if (!sourceName) return null;

    const sourceLabel = language === 'so' ? 'Isha' : 'Source';

    if (doc.source_url) {
      return (
        <span className="text-xs text-muted-foreground">
          {sourceLabel}:{' '}
          <a 
            href={doc.source_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {sourceName}
          </a>
        </span>
      );
    }

    return (
      <span className="text-xs text-muted-foreground">
        {sourceLabel}: {sourceName}
      </span>
    );
  };

  const renderUpdatedDate = (doc: Document) => {
    if (!showUpdatedDate || !doc.updated_date) return null;
    
    const dateLabel = language === 'so' ? 'La cusbooneysiiyey' : 'Updated';
    const formattedDate = format(new Date(doc.updated_date), 'PP');
    
    return (
      <span className="text-xs text-muted-foreground">
        {dateLabel}: {formattedDate}
      </span>
    );
  };

  const renderDocument = (doc: Document, index: number) => {
    const docTitle = getLocalizedText(doc.title, doc.title_so);
    const docDescription = getLocalizedText(doc.description, doc.description_so);
    const fileType = doc.file_type || getFileTypeFromUrl(doc.file_url);

    if (layout === 'list') {
      return (
        <div 
          key={index} 
          className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
        >
          {getFileIcon(fileType)}
          <div className="flex-1 min-w-0">
            <h4 className="font-medium truncate">{docTitle}</h4>
            {showDescription && docDescription && (
              <p className="text-sm text-muted-foreground truncate">{docDescription}</p>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              {showFileSize && doc.file_size && (
                <span className="text-xs text-muted-foreground">{doc.file_size}</span>
              )}
              {showFileSize && doc.file_size && (showSource && doc.source || showUpdatedDate && doc.updated_date) && (
                <span className="text-xs text-muted-foreground">·</span>
              )}
              {renderSource(doc)}
              {showSource && doc.source && showUpdatedDate && doc.updated_date && (
                <span className="text-xs text-muted-foreground">·</span>
              )}
              {renderUpdatedDate(doc)}
            </div>
          </div>
          <Button asChild variant="outline" size="sm">
            <a href={doc.file_url} target="_blank" rel="noopener noreferrer" download>
              <Download className="h-4 w-4 mr-2" />
              Download
            </a>
          </Button>
        </div>
      );
    }

    // Grid and Cards layout
    return (
      <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
        <CardContent className="p-6 flex flex-col items-center text-center">
          <div className="mb-4">
            {getFileIcon(fileType)}
          </div>
          <h4 className="font-medium mb-1 line-clamp-2">{docTitle}</h4>
          {showDescription && docDescription && (
            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{docDescription}</p>
          )}
          <div className="flex flex-col items-center gap-1 mb-3">
            {showFileSize && doc.file_size && (
              <span className="text-xs text-muted-foreground">{doc.file_size}</span>
            )}
            {renderSource(doc)}
            {renderUpdatedDate(doc)}
          </div>
          <Button asChild variant="outline" size="sm" className="mt-auto">
            <a href={doc.file_url} target="_blank" rel="noopener noreferrer" download>
              <Download className="h-4 w-4 mr-2" />
              {language === 'so' ? 'Soo Degso' : 'Download'}
            </a>
          </Button>
        </CardContent>
      </Card>
    );
  };

  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-4">
        {(title || content) && (
          <div className="text-center mb-8">
            {title && <h2 className="text-2xl md:text-3xl font-bold mb-2">{title}</h2>}
            {content && <p className="text-muted-foreground max-w-2xl mx-auto">{content}</p>}
          </div>
        )}

        {layout === 'list' ? (
          <div className="space-y-3 max-w-3xl mx-auto">
            {documents.map((doc, index) => renderDocument(doc, index))}
          </div>
        ) : (
          <div className={`grid gap-6 ${getGridCols()}`}>
            {documents.map((doc, index) => renderDocument(doc, index))}
          </div>
        )}
      </div>
    </section>
  );
}
