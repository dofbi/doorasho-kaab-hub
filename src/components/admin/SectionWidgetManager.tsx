import { useState } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  useWidgets,
  useSectionWidgets,
  useCreatePageWidget,
  useDeletePageWidget,
} from "@/hooks/useWidgets";

interface SectionWidgetManagerProps {
  pageId: string;
  sectionId: string;
}

export function SectionWidgetManager({ pageId, sectionId }: SectionWidgetManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedWidgetId, setSelectedWidgetId] = useState("");

  const { data: allWidgets = [], isLoading: loadingWidgets } = useWidgets(true);
  const { data: sectionWidgets = [], isLoading: loadingSectionWidgets } = useSectionWidgets(sectionId);
  const createPageWidget = useCreatePageWidget();
  const deletePageWidget = useDeletePageWidget();

  const availableWidgets = allWidgets.filter(
    (w) => !sectionWidgets.some((sw) => sw.widget_id === w.id)
  );

  const handleAddWidget = async () => {
    if (!selectedWidgetId) return;

    await createPageWidget.mutateAsync({
      page_id: pageId,
      widget_id: selectedWidgetId,
      section_id: sectionId,
      sort_order: sectionWidgets.length,
    });

    setSelectedWidgetId("");
    setIsOpen(false);
  };

  const handleRemoveWidget = async (pageWidgetId: string) => {
    await deletePageWidget.mutateAsync({
      id: pageWidgetId,
      pageId,
      sectionId,
    });
  };

  if (loadingSectionWidgets) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-3 pt-4 border-t">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-muted-foreground">Embedded Widgets</h4>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-1" />
              Add Widget
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Widget to Section</DialogTitle>
              <DialogDescription>
                Select a widget to embed in this section.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              {loadingWidgets ? (
                <div className="flex justify-center">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              ) : availableWidgets.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No available widgets. Create widgets in the Widgets section first.
                </p>
              ) : (
                <Select value={selectedWidgetId} onValueChange={setSelectedWidgetId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a widget..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableWidgets.map((widget) => (
                      <SelectItem key={widget.id} value={widget.id}>
                        <div className="flex items-center gap-2">
                          <span>{widget.name}</span>
                          <Badge variant="outline" className="text-xs">
                            {widget.widget_type}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleAddWidget}
                disabled={!selectedWidgetId || createPageWidget.isPending}
              >
                {createPageWidget.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Add Widget
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {sectionWidgets.length === 0 ? (
        <p className="text-xs text-muted-foreground italic">No widgets embedded in this section.</p>
      ) : (
        <div className="space-y-2">
          {sectionWidgets.map((pw) => (
            <div
              key={pw.id}
              className="flex items-center justify-between p-2 bg-muted/50 rounded-md"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{pw.widget?.name || "Unknown Widget"}</span>
                {pw.widget && (
                  <Badge variant="secondary" className="text-xs">
                    {pw.widget.widget_type}
                  </Badge>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleRemoveWidget(pw.id)}
                disabled={deletePageWidget.isPending}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
