import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  History,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Clock,
  User,
  Loader2,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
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
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ContentVersion {
  id: string;
  content_id: string;
  version_number: number;
  title: string;
  excerpt: string | null;
  body: string | null;
  category: string | null;
  tags: string[] | null;
  featured_image: string | null;
  metadata: Record<string, unknown> | null;
  created_by: string | null;
  created_at: string;
  change_summary: string | null;
}

interface VersionHistoryProps {
  contentId: string;
  onRevert: (version: ContentVersion) => void;
}

export function VersionHistory({ contentId, onRevert }: VersionHistoryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedVersion, setExpandedVersion] = useState<string | null>(null);
  const [revertVersion, setRevertVersion] = useState<ContentVersion | null>(null);
  const { toast } = useToast();

  const { data: versions, isLoading } = useQuery({
    queryKey: ["content-versions", contentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_versions")
        .select("*")
        .eq("content_id", contentId)
        .order("version_number", { ascending: false });

      if (error) throw error;
      return data as ContentVersion[];
    },
    enabled: !!contentId,
  });

  const handleRevert = () => {
    if (revertVersion) {
      onRevert(revertVersion);
      setRevertVersion(null);
      toast({
        title: "Version restored",
        description: `Reverted to version ${revertVersion.version_number}. Save to apply changes.`,
      });
    }
  };

  if (!contentId) return null;

  return (
    <>
      <Card>
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="h-5 w-5 text-muted-foreground" />
                  <CardTitle className="text-base">Version History</CardTitle>
                  {versions && versions.length > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {versions.length} version{versions.length !== 1 ? "s" : ""}
                    </Badge>
                  )}
                </div>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </CardHeader>
          </CollapsibleTrigger>

          <CollapsibleContent>
            <CardContent className="pt-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : !versions || versions.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    No previous versions yet
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Versions are created when you save changes
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[300px] pr-4">
                  <div className="space-y-3">
                    {versions.map((version, index) => (
                      <div
                        key={version.id}
                        className="border border-border rounded-lg p-3 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={index === 0 ? "default" : "outline"}
                                className="shrink-0"
                              >
                                v{version.version_number}
                              </Badge>
                              {index === 0 && (
                                <span className="text-xs text-muted-foreground">
                                  (latest saved)
                                </span>
                              )}
                            </div>

                            <p className="font-medium text-sm mt-2 truncate">
                              {version.title}
                            </p>

                            {version.change_summary && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {version.change_summary}
                              </p>
                            )}

                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {format(new Date(version.created_at), "MMM d, yyyy 'at' h:mm a")}
                              </span>
                            </div>
                          </div>

                          {index !== 0 && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setRevertVersion(version)}
                              className="shrink-0"
                            >
                              <RotateCcw className="h-3.5 w-3.5 mr-1" />
                              Revert
                            </Button>
                          )}
                        </div>

                        {/* Expandable diff preview */}
                        <Collapsible
                          open={expandedVersion === version.id}
                          onOpenChange={(open) =>
                            setExpandedVersion(open ? version.id : null)
                          }
                        >
                          <CollapsibleTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="mt-2 h-7 text-xs"
                            >
                              {expandedVersion === version.id
                                ? "Hide details"
                                : "Show details"}
                            </Button>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <div className="mt-2 p-3 bg-muted/50 rounded-md text-xs space-y-2">
                              <div>
                                <span className="font-medium">Category:</span>{" "}
                                {version.category || "—"}
                              </div>
                              <div>
                                <span className="font-medium">Excerpt:</span>{" "}
                                {version.excerpt?.substring(0, 100) || "—"}
                                {version.excerpt && version.excerpt.length > 100 && "..."}
                              </div>
                              {version.tags && version.tags.length > 0 && (
                                <div>
                                  <span className="font-medium">Tags:</span>{" "}
                                  {version.tags.join(", ")}
                                </div>
                              )}
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Revert Confirmation Dialog */}
      <AlertDialog open={!!revertVersion} onOpenChange={() => setRevertVersion(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revert to Version {revertVersion?.version_number}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will restore the content to how it was on{" "}
              {revertVersion &&
                format(new Date(revertVersion.created_at), "MMMM d, yyyy 'at' h:mm a")}
              . You'll need to save to apply the changes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRevert}>
              Restore Version
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
