import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, FileText, BookOpen, FolderOpen, Loader2 } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ContentItem {
  id: string;
  title: string;
  slug: string | null;
  content_type: "course" | "news" | "resource" | "voter_guide";
  excerpt: string | null;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { t } = useLanguage();

  const { data: results, isLoading } = useQuery({
    queryKey: ["search", search],
    queryFn: async () => {
      if (!search.trim()) return [];
      
      const { data, error } = await supabase
        .from("content_items")
        .select("id, title, slug, content_type, excerpt")
        .eq("is_published", true)
        .ilike("title", `%${search}%`)
        .limit(10);

      if (error) throw error;
      return data as ContentItem[];
    },
    enabled: search.length > 0,
  });

  const handleSelect = useCallback((item: ContentItem) => {
    onOpenChange(false);
    setSearch("");
    
    switch (item.content_type) {
      case "course":
        navigate(`/learn/${item.id}`);
        break;
      case "news":
        navigate(`/updates/${item.id}`);
        break;
      case "resource":
        navigate(`/resources`);
        break;
      case "voter_guide":
        navigate(`/voter-guide`);
        break;
      default:
        navigate(`/updates/${item.id}`);
    }
  }, [navigate, onOpenChange]);

  const getIcon = (type: string) => {
    switch (type) {
      case "course":
        return <BookOpen className="h-4 w-4 text-muted-foreground" />;
      case "news":
        return <FileText className="h-4 w-4 text-muted-foreground" />;
      case "resource":
        return <FolderOpen className="h-4 w-4 text-muted-foreground" />;
      default:
        return <FileText className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "course":
        return t("search.typeCourse");
      case "news":
        return t("search.typeNews");
      case "resource":
        return t("search.typeResource");
      case "voter_guide":
        return t("search.typeVoterGuide");
      default:
        return type;
    }
  };

  // Group results by type
  const groupedResults = results?.reduce((acc, item) => {
    const type = item.content_type;
    if (!acc[type]) acc[type] = [];
    acc[type].push(item);
    return acc;
  }, {} as Record<string, ContentItem[]>) || {};

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder={t("search.placeholder")}
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>
        {isLoading && (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        )}
        
        {!isLoading && search && (!results || results.length === 0) && (
          <CommandEmpty>{t("search.noResults")}</CommandEmpty>
        )}

        {!search && (
          <div className="py-6 text-center text-sm text-muted-foreground">
            {t("search.startTyping")}
          </div>
        )}

        {Object.entries(groupedResults).map(([type, items]) => (
          <CommandGroup key={type} heading={getTypeLabel(type)}>
            {items.map((item) => (
              <CommandItem
                key={item.id}
                value={item.title}
                onSelect={() => handleSelect(item)}
                className="cursor-pointer"
              >
                {getIcon(type)}
                <div className="ml-2 flex-1 overflow-hidden">
                  <p className="truncate font-medium">{item.title}</p>
                  {item.excerpt && (
                    <p className="truncate text-xs text-muted-foreground">
                      {item.excerpt}
                    </p>
                  )}
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
