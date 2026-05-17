import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Save, 
  Loader2, 
  Home,
  GraduationCap,
  MapPin,
  Newspaper,
  AlertTriangle,
  Search,
  BookOpen,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  FileDown,
  CheckSquare,
  LayoutGrid,
  Upload,
  X,
  Image,
  Users,
} from "lucide-react";
import { SystemPageSectionManager } from "./SystemPageSectionManager";
import { VoterGuideDocumentsManager } from "./VoterGuideDocumentsManager";
import { VoterGuideChecklistManager } from "./VoterGuideChecklistManager";
import { FilteredSystemPageSectionManager } from "./FilteredSystemPageSectionManager";
import { AmbassadorFormEditor } from "./AmbassadorFormEditor";
import {
  useSiteSettings,
  useUpdateSiteSetting,
  type HomePageSettings,
  type LearnPageSettings,
  type VoterGuidePageSettings,
  type UpdatesPageSettings,
  type ReportPageSettings,
  type TrackPageSettings,
  type ResourcesPageSettings,
  type AmbassadorsPageSettings,
  type AmbassadorsArchivePageSettings,
  type AmbassadorsSection,
  type AmbassadorsIconItem,
  type AmbassadorsEligibility,
  type CTAButton,
  type StatItem,
  type CategoryItem,
  type QuickActionItem,
} from "@/hooks/useSiteSettings";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

// Background Image Uploader Component
function BackgroundImageUploader({ 
  imageUrl, 
  onChange 
}: { 
  imageUrl: string; 
  onChange: (url: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Please select an image file", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Image must be under 5MB", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const fileName = `hero-bg-${Date.now()}.${ext}`;
      const filePath = `images/hero/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("content-files")
        .upload(filePath, file, { upsert: true, cacheControl: '31536000' });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("content-files")
        .getPublicUrl(filePath);

      onChange(publicUrl);
      toast({ title: "Background image uploaded successfully" });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemove = () => {
    onChange("");
  };

  return (
    <div className="space-y-3">
      <Label>Background Image</Label>
      {imageUrl ? (
        <div className="relative rounded-lg overflow-hidden border border-border">
          <img src={imageUrl} alt="Hero background" className="w-full h-32 object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              <Upload className="h-4 w-4 mr-1" /> Replace
            </Button>
            <Button size="sm" variant="destructive" onClick={handleRemove}>
              <X className="h-4 w-4 mr-1" /> Remove
            </Button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors"
        >
          {uploading ? (
            <Loader2 className="h-8 w-8 mx-auto animate-spin text-muted-foreground" />
          ) : (
            <>
              <Image className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm font-medium text-foreground">Click to upload background image</p>
              <p className="text-xs text-muted-foreground mt-1">JPG, PNG, WebP — max 5MB</p>
            </>
          )}
        </div>
      )}
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
      <p className="text-xs text-muted-foreground">Leave empty to use the default gradient background.</p>
    </div>
  );
}

// Hero Editor Component
function HeroEditor({ 
  hero, 
  onChange,
  showMultilineTitle = false,
  showCTAButtons = false 
}: { 
  hero: HomePageSettings["hero"]; 
  onChange: (hero: HomePageSettings["hero"]) => void;
  showMultilineTitle?: boolean;
  showCTAButtons?: boolean;
}) {
  const addCTAButton = () => {
    const newButton: CTAButton = { text: "", text_so: "", link: "/", variant: "outline" };
    onChange({ ...hero, cta_buttons: [...(hero.cta_buttons || []), newButton] });
  };

  const updateCTAButton = (index: number, updates: Partial<CTAButton>) => {
    const buttons = [...(hero.cta_buttons || [])];
    buttons[index] = { ...buttons[index], ...updates };
    onChange({ ...hero, cta_buttons: buttons });
  };

  const removeCTAButton = (index: number) => {
    const buttons = (hero.cta_buttons || []).filter((_, i) => i !== index);
    onChange({ ...hero, cta_buttons: buttons });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Hero Section</CardTitle>
        <CardDescription>Configure the hero banner content</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="en">
          <TabsList className="mb-4">
            <TabsTrigger value="en">English</TabsTrigger>
            <TabsTrigger value="so">Somali</TabsTrigger>
          </TabsList>
          
          <TabsContent value="en" className="space-y-4">
            {showMultilineTitle ? (
              <>
                <div className="space-y-2">
                  <Label>Title Line 1</Label>
                  <Input value={hero.title} onChange={(e) => onChange({ ...hero, title: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Title Line 2</Label>
                  <Input value={hero.title_line2 || ""} onChange={(e) => onChange({ ...hero, title_line2: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Title Line 3 (Highlighted)</Label>
                  <Input value={hero.title_line3 || ""} onChange={(e) => onChange({ ...hero, title_line3: e.target.value })} />
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={hero.title} onChange={(e) => onChange({ ...hero, title: e.target.value })} />
              </div>
            )}
            <div className="space-y-2">
              <Label>Subtitle</Label>
              <Textarea 
                value={hero.subtitle} 
                onChange={(e) => onChange({ ...hero, subtitle: e.target.value })} 
                rows={3}
              />
            </div>
          </TabsContent>
          
          <TabsContent value="so" className="space-y-4">
            {showMultilineTitle ? (
              <>
                <div className="space-y-2">
                  <Label>Title Line 1 (Somali)</Label>
                  <Input value={hero.title_so} onChange={(e) => onChange({ ...hero, title_so: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Title Line 2 (Somali)</Label>
                  <Input value={hero.title_line2_so || ""} onChange={(e) => onChange({ ...hero, title_line2_so: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Title Line 3 (Somali)</Label>
                  <Input value={hero.title_line3_so || ""} onChange={(e) => onChange({ ...hero, title_line3_so: e.target.value })} />
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <Label>Title (Somali)</Label>
                <Input value={hero.title_so} onChange={(e) => onChange({ ...hero, title_so: e.target.value })} />
              </div>
            )}
            <div className="space-y-2">
              <Label>Subtitle (Somali)</Label>
              <Textarea 
                value={hero.subtitle_so} 
                onChange={(e) => onChange({ ...hero, subtitle_so: e.target.value })} 
                rows={3}
              />
            </div>
          </TabsContent>
        </Tabs>

        {/* Background Settings */}
        <div className="pt-4 border-t space-y-4">
          <Label className="text-base font-semibold block">Background Settings</Label>
          <BackgroundImageUploader
            imageUrl={hero.background_image || ""}
            onChange={(url) => onChange({ ...hero, background_image: url })}
          />
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Overlay Color</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={hero.overlay_color || "#1a1a2e"}
                  onChange={(e) => onChange({ ...hero, overlay_color: e.target.value })}
                  className="h-10 w-14 rounded border cursor-pointer"
                />
                <Input
                  value={hero.overlay_color || "#1a1a2e"}
                  onChange={(e) => onChange({ ...hero, overlay_color: e.target.value })}
                  placeholder="#1a1a2e"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Overlay Opacity ({Math.round((hero.overlay_opacity ?? 0.7) * 100)}%)</Label>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round((hero.overlay_opacity ?? 0.7) * 100)}
                onChange={(e) => onChange({ ...hero, overlay_opacity: parseInt(e.target.value) / 100 })}
                className="w-full mt-2"
              />
            </div>
          </div>
        </div>

        {showCTAButtons && (
          <div className="pt-4 border-t">
            <Label className="mb-3 block">CTA Buttons</Label>
            <div className="space-y-3">
              {(hero.cta_buttons || []).map((btn, index) => (
                <div key={index} className="grid grid-cols-5 gap-2 items-center p-3 border rounded-lg bg-muted/50">
                  <Input 
                    placeholder="Text (EN)" 
                    value={btn.text} 
                    onChange={(e) => updateCTAButton(index, { text: e.target.value })}
                  />
                  <Input 
                    placeholder="Text (SO)" 
                    value={btn.text_so} 
                    onChange={(e) => updateCTAButton(index, { text_so: e.target.value })}
                  />
                  <Input 
                    placeholder="/link" 
                    value={btn.link} 
                    onChange={(e) => updateCTAButton(index, { link: e.target.value })}
                  />
                  <select
                    value={btn.variant}
                    onChange={(e) => updateCTAButton(index, { variant: e.target.value as "primary" | "outline" })}
                    className="h-10 rounded-md border px-3 text-sm"
                  >
                    <option value="outline">Outline</option>
                    <option value="primary">Primary</option>
                  </select>
                  <Button variant="ghost" size="icon" onClick={() => removeCTAButton(index)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addCTAButton}>
                <Plus className="h-4 w-4 mr-2" /> Add Button
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Stats Editor
function StatsEditor({ stats, onChange }: { stats: StatItem[]; onChange: (stats: StatItem[]) => void }) {
  const addStat = () => {
    onChange([...stats, { value: "", label: "", label_so: "", icon: "Users" }]);
  };

  const updateStat = (index: number, updates: Partial<StatItem>) => {
    const newStats = [...stats];
    newStats[index] = { ...newStats[index], ...updates };
    onChange(newStats);
  };

  const removeStat = (index: number) => {
    onChange(stats.filter((_, i) => i !== index));
  };

  const iconOptions = ["Users", "GraduationCap", "CheckCircle2", "Shield", "BookOpen", "Award", "MapPin", "Newspaper"];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stats Section</CardTitle>
        <CardDescription>Display key metrics and statistics</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {stats.map((stat, index) => (
          <div key={index} className="grid grid-cols-5 gap-2 items-center p-3 border rounded-lg">
            <Input placeholder="Value" value={stat.value} onChange={(e) => updateStat(index, { value: e.target.value })} />
            <Input placeholder="Label (EN)" value={stat.label} onChange={(e) => updateStat(index, { label: e.target.value })} />
            <Input placeholder="Label (SO)" value={stat.label_so} onChange={(e) => updateStat(index, { label_so: e.target.value })} />
            <select
              value={stat.icon}
              onChange={(e) => updateStat(index, { icon: e.target.value })}
              className="h-10 rounded-md border px-3 text-sm"
            >
              {iconOptions.map(icon => <option key={icon} value={icon}>{icon}</option>)}
            </select>
            <Button variant="ghost" size="icon" onClick={() => removeStat(index)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={addStat}>
          <Plus className="h-4 w-4 mr-2" /> Add Stat
        </Button>
      </CardContent>
    </Card>
  );
}

// Categories Editor
function CategoriesEditor({ 
  categories, 
  onChange,
  title = "Categories" 
}: { 
  categories: CategoryItem[]; 
  onChange: (categories: CategoryItem[]) => void;
  title?: string;
}) {
  const addCategory = () => {
    onChange([...categories, { key: `new-${Date.now()}`, label: "", label_so: "", visible: true }]);
  };

  const updateCategory = (index: number, updates: Partial<CategoryItem>) => {
    const newCategories = [...categories];
    newCategories[index] = { ...newCategories[index], ...updates };
    onChange(newCategories);
  };

  const removeCategory = (index: number) => {
    onChange(categories.filter((_, i) => i !== index));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {categories.map((cat, index) => (
          <div key={index} className="grid grid-cols-5 gap-2 items-center p-3 border rounded-lg">
            <Input placeholder="Key" value={cat.key} onChange={(e) => updateCategory(index, { key: e.target.value })} />
            <Input placeholder="Label (EN)" value={cat.label} onChange={(e) => updateCategory(index, { label: e.target.value })} />
            <Input placeholder="Label (SO)" value={cat.label_so} onChange={(e) => updateCategory(index, { label_so: e.target.value })} />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => updateCategory(index, { visible: !cat.visible })}
            >
              {cat.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => removeCategory(index)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={addCategory}>
          <Plus className="h-4 w-4 mr-2" /> Add {title.replace(/s$/, "")}
        </Button>
      </CardContent>
    </Card>
  );
}

// Quick Actions Editor (Home page specific)
function QuickActionsEditor({ 
  actions, 
  onChange 
}: { 
  actions: QuickActionItem[]; 
  onChange: (actions: QuickActionItem[]) => void 
}) {
  const updateAction = (index: number, updates: Partial<QuickActionItem>) => {
    const newActions = [...actions];
    newActions[index] = { ...newActions[index], ...updates };
    onChange(newActions);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Configure the quick action cards on the home page</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {actions.map((action, index) => (
          <div key={action.key} className="p-3 border rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium capitalize">{action.key.replace("-", " ")}</span>
              <Switch
                checked={action.visible}
                onCheckedChange={(checked) => updateAction(index, { visible: checked })}
              />
            </div>
            <Tabs defaultValue="en" className="w-full">
              <TabsList className="w-full grid grid-cols-2">
                <TabsTrigger value="en">English</TabsTrigger>
                <TabsTrigger value="so">Somali</TabsTrigger>
              </TabsList>
              <TabsContent value="en" className="space-y-2 mt-2">
                <Input 
                  placeholder="Title" 
                  value={action.title} 
                  onChange={(e) => updateAction(index, { title: e.target.value })}
                />
                <Input 
                  placeholder="Description" 
                  value={action.description} 
                  onChange={(e) => updateAction(index, { description: e.target.value })}
                />
              </TabsContent>
              <TabsContent value="so" className="space-y-2 mt-2">
                <Input 
                  placeholder="Title (Somali)" 
                  value={action.title_so} 
                  onChange={(e) => updateAction(index, { title_so: e.target.value })}
                />
                <Input 
                  placeholder="Description (Somali)" 
                  value={action.description_so} 
                  onChange={(e) => updateAction(index, { description_so: e.target.value })}
                />
              </TabsContent>
            </Tabs>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// Info Banner Editor (Report page specific)
function InfoBannerEditor({ 
  banner, 
  onChange 
}: { 
  banner: ReportPageSettings["info_banner"]; 
  onChange: (banner: ReportPageSettings["info_banner"]) => void 
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Info Banner
          <Switch
            checked={banner.visible}
            onCheckedChange={(checked) => onChange({ ...banner, visible: checked })}
          />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="en">
          <TabsList className="mb-4">
            <TabsTrigger value="en">English</TabsTrigger>
            <TabsTrigger value="so">Somali</TabsTrigger>
          </TabsList>
          <TabsContent value="en" className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={banner.title} onChange={(e) => onChange({ ...banner, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={banner.description} onChange={(e) => onChange({ ...banner, description: e.target.value })} rows={2} />
            </div>
          </TabsContent>
          <TabsContent value="so" className="space-y-4">
            <div className="space-y-2">
              <Label>Title (Somali)</Label>
              <Input value={banner.title_so} onChange={(e) => onChange({ ...banner, title_so: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description (Somali)</Label>
              <Textarea value={banner.description_so} onChange={(e) => onChange({ ...banner, description_so: e.target.value })} rows={2} />
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

// Individual Page Settings Components
function HomePageEditor() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [pageSettings, setPageSettings] = useState<HomePageSettings | null>(null);

  useEffect(() => {
    if (settings?.page_home) {
      setPageSettings(settings.page_home.setting_value as HomePageSettings);
    }
  }, [settings]);

  if (isLoading || !pageSettings) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({ settingKey: "page_home", value: pageSettings });
  };

  return (
    <div className="space-y-6">
      <HeroEditor 
        hero={pageSettings.hero} 
        onChange={(hero) => setPageSettings({ ...pageSettings, hero })}
        showMultilineTitle
        showCTAButtons
      />
      <StatsEditor 
        stats={pageSettings.stats} 
        onChange={(stats) => setPageSettings({ ...pageSettings, stats })}
      />
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions Section Header</CardTitle>
          <CardDescription>Customize the title and subtitle above the quick action cards</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="en">
            <TabsList className="mb-4">
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="so">Somali</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input 
                  value={pageSettings.quick_actions_title || ""} 
                  onChange={(e) => setPageSettings({ ...pageSettings, quick_actions_title: e.target.value })}
                  placeholder="What would you like to do?"
                />
              </div>
              <div className="space-y-2">
                <Label>Subtitle</Label>
                <Input 
                  value={pageSettings.quick_actions_subtitle || ""} 
                  onChange={(e) => setPageSettings({ ...pageSettings, quick_actions_subtitle: e.target.value })}
                  placeholder="Choose from the options below"
                />
              </div>
            </TabsContent>
            <TabsContent value="so" className="space-y-4">
              <div className="space-y-2">
                <Label>Title (Somali)</Label>
                <Input 
                  value={pageSettings.quick_actions_title_so || ""} 
                  onChange={(e) => setPageSettings({ ...pageSettings, quick_actions_title_so: e.target.value })}
                  placeholder="Waxaad Sameyn Kartaa"
                />
              </div>
              <div className="space-y-2">
                <Label>Subtitle (Somali)</Label>
                <Input 
                  value={pageSettings.quick_actions_subtitle_so || ""} 
                  onChange={(e) => setPageSettings({ ...pageSettings, quick_actions_subtitle_so: e.target.value })}
                  placeholder="Dooro mid ka mid ah xulashooyinka hoose"
                />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      <QuickActionsEditor 
        actions={pageSettings.quick_actions} 
        onChange={(quick_actions) => setPageSettings({ ...pageSettings, quick_actions })}
      />
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Home Page Settings
        </Button>
      </div>
      <SystemPageSectionManager pageKey="home" />
    </div>
  );
}

function LearnPageEditor() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [pageSettings, setPageSettings] = useState<LearnPageSettings | null>(null);

  useEffect(() => {
    if (settings?.page_learn) {
      setPageSettings(settings.page_learn.setting_value as LearnPageSettings);
    }
  }, [settings]);

  if (isLoading || !pageSettings) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({ settingKey: "page_learn", value: pageSettings });
  };

  return (
    <div className="space-y-6">
      <HeroEditor hero={pageSettings.hero} onChange={(hero) => setPageSettings({ ...pageSettings, hero })} />
      <StatsEditor stats={pageSettings.stats} onChange={(stats) => setPageSettings({ ...pageSettings, stats })} />
      <CategoriesEditor categories={pageSettings.categories} onChange={(categories) => setPageSettings({ ...pageSettings, categories })} />
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Learn Page Settings
        </Button>
      </div>
      <SystemPageSectionManager pageKey="learn" />
    </div>
  );
}

function VoterGuidePageEditor() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [pageSettings, setPageSettings] = useState<VoterGuidePageSettings | null>(null);

  useEffect(() => {
    if (settings?.page_voter_guide) {
      setPageSettings(settings.page_voter_guide.setting_value as VoterGuidePageSettings);
    }
  }, [settings]);

  if (isLoading || !pageSettings) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({ settingKey: "page_voter_guide", value: pageSettings });
  };

  return (
    <Tabs defaultValue="general" className="w-full">
      <TabsList className="grid w-full grid-cols-4 mb-6">
        <TabsTrigger value="general" className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          <span className="hidden sm:inline">General</span>
        </TabsTrigger>
        <TabsTrigger value="documents" className="flex items-center gap-2">
          <FileDown className="h-4 w-4" />
          <span className="hidden sm:inline">Documents</span>
        </TabsTrigger>
        <TabsTrigger value="checklist" className="flex items-center gap-2">
          <CheckSquare className="h-4 w-4" />
          <span className="hidden sm:inline">Checklist</span>
        </TabsTrigger>
        <TabsTrigger value="sections" className="flex items-center gap-2">
          <LayoutGrid className="h-4 w-4" />
          <span className="hidden sm:inline">More</span>
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="general" className="space-y-6">
        <HeroEditor hero={pageSettings.hero} onChange={(hero) => setPageSettings({ ...pageSettings, hero })} />
        <div className="space-y-2 rounded-lg border border-border p-4">
          <Label htmlFor="vg-map-height">Polling Station Map Height (px)</Label>
          <Input
            id="vg-map-height"
            type="number"
            min={200}
            max={1200}
            step={50}
            value={pageSettings.map_height ?? 500}
            onChange={(e) =>
              setPageSettings({ ...pageSettings, map_height: Number(e.target.value) || 500 })
            }
            className="max-w-xs"
          />
          <p className="text-sm text-muted-foreground">
            Controls the map height on the public /voter-guide page. Default: 500px.
          </p>
        </div>
        <div className="space-y-2 rounded-lg border border-border p-4">
          <Label htmlFor="vg-map-zoom">Default Map Zoom Level (1-18)</Label>
          <Input
            id="vg-map-zoom"
            type="number"
            min={1}
            max={18}
            step={1}
            value={pageSettings.default_zoom ?? 10}
            onChange={(e) =>
              setPageSettings({
                ...pageSettings,
                default_zoom: Math.min(18, Math.max(1, Number(e.target.value) || 10)),
              })
            }
            className="max-w-xs"
          />
          <p className="text-sm text-muted-foreground">
            Initial zoom for the polling station map. Suggested: Country 6, Region 9, City 12, Street 15. Default: 10.
          </p>
        </div>
        <div className="space-y-2 rounded-lg border border-border p-4">
          <Label htmlFor="vg-default-view">Default View</Label>
          <select
            id="vg-default-view"
            value={pageSettings.default_view ?? "list"}
            onChange={(e) =>
              setPageSettings({
                ...pageSettings,
                default_view: e.target.value as "list" | "map",
              })
            }
            className="h-10 max-w-xs w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="list">List View</option>
            <option value="map">Map View</option>
          </select>
          <p className="text-sm text-muted-foreground">
            Controls which view the polling station finder opens in by default. Users can still toggle at runtime.
          </p>
        </div>
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Voter Guide Settings
          </Button>
        </div>
      </TabsContent>
      
      <TabsContent value="documents">
        <VoterGuideDocumentsManager />
      </TabsContent>
      
      <TabsContent value="checklist">
        <VoterGuideChecklistManager />
      </TabsContent>
      
      <TabsContent value="sections">
        <FilteredSystemPageSectionManager pageKey="voter-guide" excludeTypes={["documents", "checklist"]} />
      </TabsContent>
    </Tabs>
  );
}

function UpdatesPageEditor() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [pageSettings, setPageSettings] = useState<UpdatesPageSettings | null>(null);

  useEffect(() => {
    if (settings?.page_updates) {
      setPageSettings(settings.page_updates.setting_value as UpdatesPageSettings);
    }
  }, [settings]);

  if (isLoading || !pageSettings) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({ settingKey: "page_updates", value: pageSettings });
  };

  return (
    <div className="space-y-6">
      <HeroEditor hero={pageSettings.hero} onChange={(hero) => setPageSettings({ ...pageSettings, hero })} />
      <CategoriesEditor categories={pageSettings.categories} onChange={(categories) => setPageSettings({ ...pageSettings, categories })} />
      <CategoriesEditor categories={pageSettings.regions} onChange={(regions) => setPageSettings({ ...pageSettings, regions })} title="Regions" />
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Updates Page Settings
        </Button>
      </div>
      <SystemPageSectionManager pageKey="updates" />
    </div>
  );
}

function ReportPageEditor() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [pageSettings, setPageSettings] = useState<ReportPageSettings | null>(null);

  useEffect(() => {
    if (settings?.page_report) {
      setPageSettings(settings.page_report.setting_value as ReportPageSettings);
    }
  }, [settings]);

  if (isLoading || !pageSettings) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({ settingKey: "page_report", value: pageSettings });
  };

  return (
    <div className="space-y-6">
      <HeroEditor hero={pageSettings.hero} onChange={(hero) => setPageSettings({ ...pageSettings, hero })} />
      <InfoBannerEditor banner={pageSettings.info_banner} onChange={(info_banner) => setPageSettings({ ...pageSettings, info_banner })} />
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Report Page Settings
        </Button>
      </div>
      <SystemPageSectionManager pageKey="report" />
    </div>
  );
}

function TrackPageEditor() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [pageSettings, setPageSettings] = useState<TrackPageSettings | null>(null);

  useEffect(() => {
    if (settings?.page_track) {
      setPageSettings(settings.page_track.setting_value as TrackPageSettings);
    }
  }, [settings]);

  if (isLoading || !pageSettings) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({ settingKey: "page_track", value: pageSettings });
  };

  return (
    <div className="space-y-6">
      <HeroEditor hero={pageSettings.hero} onChange={(hero) => setPageSettings({ ...pageSettings, hero })} />
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Track Page Settings
        </Button>
      </div>
      <SystemPageSectionManager pageKey="track" />
    </div>
  );
}

function ResourcesPageEditor() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [pageSettings, setPageSettings] = useState<ResourcesPageSettings | null>(null);

  useEffect(() => {
    if (settings?.page_resources) {
      setPageSettings(settings.page_resources.setting_value as ResourcesPageSettings);
    }
  }, [settings]);

  if (isLoading || !pageSettings) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({ settingKey: "page_resources", value: pageSettings });
  };

  return (
    <div className="space-y-6">
      <HeroEditor hero={pageSettings.hero} onChange={(hero) => setPageSettings({ ...pageSettings, hero })} />
      <CategoriesEditor categories={pageSettings.categories} onChange={(categories) => setPageSettings({ ...pageSettings, categories })} />
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Resources Page Settings
        </Button>
      </div>
      <SystemPageSectionManager pageKey="resources" />
    </div>
  );
}

// Ambassadors Page Editor
const ICON_OPTIONS = [
  "Award", "Users", "BookOpen", "ShieldCheck", "Smartphone",
  "Megaphone", "Sparkles", "Calendar", "MessageCircle", "Network",
  "GraduationCap", "Heart", "Briefcase", "ClipboardList", "Send",
  "UserCheck", "Rocket", "CheckCircle2", "MapPin", "Newspaper",
];

function AmbassadorsIconSectionEditor({
  label,
  section,
  onChange,
  withDesc = true,
}: {
  label: string;
  section: AmbassadorsSection;
  onChange: (s: AmbassadorsSection) => void;
  withDesc?: boolean;
}) {
  const updateItem = (idx: number, updates: Partial<AmbassadorsIconItem>) => {
    const items = [...section.items];
    items[idx] = { ...items[idx], ...updates };
    onChange({ ...section, items });
  };
  const addItem = () => {
    onChange({
      ...section,
      items: [...section.items, { icon: "Sparkles", title: "", title_so: "", desc: withDesc ? "" : undefined, desc_so: withDesc ? "" : undefined }],
    });
  };
  const removeItem = (idx: number) => {
    onChange({ ...section, items: section.items.filter((_, i) => i !== idx) });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="en">
          <TabsList className="mb-4">
            <TabsTrigger value="en">English</TabsTrigger>
            <TabsTrigger value="so">Somali</TabsTrigger>
          </TabsList>
          <TabsContent value="en" className="space-y-3">
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input value={section.title} onChange={(e) => onChange({ ...section, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Section Subtitle</Label>
              <Input value={section.subtitle} onChange={(e) => onChange({ ...section, subtitle: e.target.value })} />
            </div>
          </TabsContent>
          <TabsContent value="so" className="space-y-3">
            <div className="space-y-2">
              <Label>Section Title (Somali)</Label>
              <Input value={section.title_so} onChange={(e) => onChange({ ...section, title_so: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Section Subtitle (Somali)</Label>
              <Input value={section.subtitle_so} onChange={(e) => onChange({ ...section, subtitle_so: e.target.value })} />
            </div>
          </TabsContent>
        </Tabs>

        <div className="space-y-3 pt-2 border-t">
          <Label className="text-base font-semibold">Items</Label>
          {section.items.map((item, idx) => (
            <div key={idx} className="p-3 border rounded-lg space-y-2 bg-muted/30">
              <div className="flex items-center gap-2">
                <select
                  value={item.icon}
                  onChange={(e) => updateItem(idx, { icon: e.target.value })}
                  className="h-9 rounded-md border px-2 text-sm"
                >
                  {ICON_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
                <span className="text-xs text-muted-foreground">Item #{idx + 1}</span>
                <Button variant="ghost" size="icon" className="ml-auto" onClick={() => removeItem(idx)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <Input placeholder="Title (EN)" value={item.title} onChange={(e) => updateItem(idx, { title: e.target.value })} />
                <Input placeholder="Title (SO)" value={item.title_so} onChange={(e) => updateItem(idx, { title_so: e.target.value })} />
                {withDesc && (
                  <>
                    <Textarea placeholder="Description (EN)" rows={2} value={item.desc || ""} onChange={(e) => updateItem(idx, { desc: e.target.value })} />
                    <Textarea placeholder="Description (SO)" rows={2} value={item.desc_so || ""} onChange={(e) => updateItem(idx, { desc_so: e.target.value })} />
                  </>
                )}
              </div>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={addItem}>
            <Plus className="h-4 w-4 mr-2" /> Add Item
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AmbassadorsEligibilityEditor({
  data,
  onChange,
}: {
  data: AmbassadorsEligibility;
  onChange: (e: AmbassadorsEligibility) => void;
}) {
  const updateItem = (idx: number, updates: Partial<{ text: string; text_so: string }>) => {
    const items = [...data.items];
    items[idx] = { ...items[idx], ...updates };
    onChange({ ...data, items });
  };
  const addItem = () => onChange({ ...data, items: [...data.items, { text: "", text_so: "" }] });
  const removeItem = (idx: number) => onChange({ ...data, items: data.items.filter((_, i) => i !== idx) });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Eligibility</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="en">
          <TabsList className="mb-4">
            <TabsTrigger value="en">English</TabsTrigger>
            <TabsTrigger value="so">Somali</TabsTrigger>
          </TabsList>
          <TabsContent value="en" className="space-y-3">
            <Input placeholder="Title" value={data.title} onChange={(e) => onChange({ ...data, title: e.target.value })} />
            <Input placeholder="Subtitle" value={data.subtitle} onChange={(e) => onChange({ ...data, subtitle: e.target.value })} />
          </TabsContent>
          <TabsContent value="so" className="space-y-3">
            <Input placeholder="Title (Somali)" value={data.title_so} onChange={(e) => onChange({ ...data, title_so: e.target.value })} />
            <Input placeholder="Subtitle (Somali)" value={data.subtitle_so} onChange={(e) => onChange({ ...data, subtitle_so: e.target.value })} />
          </TabsContent>
        </Tabs>
        <div className="space-y-3 pt-2 border-t">
          <Label className="text-base font-semibold">Requirements</Label>
          {data.items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2 items-center p-2 border rounded-lg">
              <Input placeholder="Requirement (EN)" value={item.text} onChange={(e) => updateItem(idx, { text: e.target.value })} />
              <Input placeholder="Requirement (SO)" value={item.text_so} onChange={(e) => updateItem(idx, { text_so: e.target.value })} />
              <Button variant="ghost" size="icon" onClick={() => removeItem(idx)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={addItem}>
            <Plus className="h-4 w-4 mr-2" /> Add Requirement
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AmbassadorsPageEditor() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [pageSettings, setPageSettings] = useState<AmbassadorsPageSettings | null>(null);

  useEffect(() => {
    if (settings?.page_ambassadors) {
      const raw = settings.page_ambassadors.setting_value as Partial<AmbassadorsPageSettings>;
      const emptyIconSection: AmbassadorsSection = { title: "", title_so: "", subtitle: "", subtitle_so: "", items: [] };
      const merged: AmbassadorsPageSettings = {
        hero: raw.hero ?? ({} as AmbassadorsPageSettings["hero"]),
        about: raw.about ?? { title: "", title_so: "", content: "", content_so: "" },
        training: raw.training ?? emptyIconSection,
        tasks: raw.tasks ?? emptyIconSection,
        benefits: raw.benefits ?? emptyIconSection,
        eligibility: raw.eligibility ?? { title: "", title_so: "", subtitle: "", subtitle_so: "", items: [] },
        apply: raw.apply ?? { title: "", title_so: "", subtitle: "", subtitle_so: "", steps: [] },
        cta: raw.cta ?? { title: "", title_so: "", subtitle: "", subtitle_so: "", button_text: "", button_text_so: "", button_link: "" },
        application_form: raw.application_form,
      };
      setPageSettings(merged);
    }
  }, [settings]);

  if (isLoading || !pageSettings) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({ settingKey: "page_ambassadors", value: pageSettings });
  };

  const hero = pageSettings.hero;
  const about = pageSettings.about;
  const cta = pageSettings.cta;
  const apply = pageSettings.apply;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <Card>
        <CardHeader>
          <CardTitle>Hero Section</CardTitle>
          <CardDescription>Top banner content & CTAs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs defaultValue="en">
            <TabsList className="mb-4">
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="so">Somali</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-3">
              <div className="space-y-2"><Label>Badge Text</Label><Input value={hero.badge} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, badge: e.target.value } })} /></div>
              <div className="space-y-2"><Label>Title</Label><Input value={hero.title} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, title: e.target.value } })} /></div>
              <div className="space-y-2"><Label>Subtitle</Label><Textarea rows={2} value={hero.subtitle} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, subtitle: e.target.value } })} /></div>
              <div className="space-y-2"><Label>Description</Label><Textarea rows={3} value={hero.description} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, description: e.target.value } })} /></div>
            </TabsContent>
            <TabsContent value="so" className="space-y-3">
              <div className="space-y-2"><Label>Badge (Somali)</Label><Input value={hero.badge_so} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, badge_so: e.target.value } })} /></div>
              <div className="space-y-2"><Label>Title (Somali)</Label><Input value={hero.title_so} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, title_so: e.target.value } })} /></div>
              <div className="space-y-2"><Label>Subtitle (Somali)</Label><Textarea rows={2} value={hero.subtitle_so} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, subtitle_so: e.target.value } })} /></div>
              <div className="space-y-2"><Label>Description (Somali)</Label><Textarea rows={3} value={hero.description_so} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, description_so: e.target.value } })} /></div>
            </TabsContent>
          </Tabs>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
            <div className="space-y-2">
              <Label>Primary CTA Text (EN)</Label>
              <Input value={hero.primary_cta_text} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, primary_cta_text: e.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label>Primary CTA Text (SO)</Label>
              <Input value={hero.primary_cta_text_so} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, primary_cta_text_so: e.target.value } })} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Primary CTA Link</Label>
              <Input value={hero.primary_cta_link} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, primary_cta_link: e.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label>Secondary CTA Text (EN)</Label>
              <Input value={hero.secondary_cta_text} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, secondary_cta_text: e.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label>Secondary CTA Text (SO)</Label>
              <Input value={hero.secondary_cta_text_so} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, secondary_cta_text_so: e.target.value } })} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Secondary CTA Link</Label>
              <Input value={hero.secondary_cta_link} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, secondary_cta_link: e.target.value } })} />
            </div>
          </div>

          <div className="pt-4 border-t space-y-4">
            <Label className="text-base font-semibold block">Background Settings</Label>
            <BackgroundImageUploader
              imageUrl={hero.background_image || ""}
              onChange={(url) => setPageSettings({ ...pageSettings, hero: { ...hero, background_image: url } })}
            />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Overlay Color</Label>
                <div className="flex gap-2">
                  <input type="color" value={hero.overlay_color || "#1a1a2e"} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, overlay_color: e.target.value } })} className="h-10 w-14 rounded border cursor-pointer" />
                  <Input value={hero.overlay_color || "#1a1a2e"} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, overlay_color: e.target.value } })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Overlay Opacity ({Math.round((hero.overlay_opacity ?? 0.7) * 100)}%)</Label>
                <input type="range" min="0" max="100" value={Math.round((hero.overlay_opacity ?? 0.7) * 100)} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, overlay_opacity: parseInt(e.target.value) / 100 } })} className="w-full mt-2" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle>About Section</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="en">
            <TabsList className="mb-4">
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="so">Somali</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-3">
              <Input placeholder="Title" value={about.title} onChange={(e) => setPageSettings({ ...pageSettings, about: { ...about, title: e.target.value } })} />
              <Textarea rows={5} placeholder="Content" value={about.content} onChange={(e) => setPageSettings({ ...pageSettings, about: { ...about, content: e.target.value } })} />
            </TabsContent>
            <TabsContent value="so" className="space-y-3">
              <Input placeholder="Title (Somali)" value={about.title_so} onChange={(e) => setPageSettings({ ...pageSettings, about: { ...about, title_so: e.target.value } })} />
              <Textarea rows={5} placeholder="Content (Somali)" value={about.content_so} onChange={(e) => setPageSettings({ ...pageSettings, about: { ...about, content_so: e.target.value } })} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Training */}
      <AmbassadorsIconSectionEditor
        label="Training & Capacity Building"
        section={pageSettings.training}
        onChange={(training) => setPageSettings({ ...pageSettings, training })}
      />

      {/* Tasks */}
      <AmbassadorsIconSectionEditor
        label="What Ambassadors Do"
        section={pageSettings.tasks}
        onChange={(tasks) => setPageSettings({ ...pageSettings, tasks })}
        withDesc={false}
      />

      {/* Benefits */}
      <AmbassadorsIconSectionEditor
        label="Benefits"
        section={pageSettings.benefits}
        onChange={(benefits) => setPageSettings({ ...pageSettings, benefits })}
      />

      {/* Eligibility */}
      <AmbassadorsEligibilityEditor
        data={pageSettings.eligibility}
        onChange={(eligibility) => setPageSettings({ ...pageSettings, eligibility })}
      />

      {/* Apply Steps */}
      <AmbassadorsIconSectionEditor
        label="How to Apply (Steps)"
        section={{ title: apply.title, title_so: apply.title_so, subtitle: apply.subtitle, subtitle_so: apply.subtitle_so, items: apply.steps }}
        onChange={(s) => setPageSettings({ ...pageSettings, apply: { title: s.title, title_so: s.title_so, subtitle: s.subtitle, subtitle_so: s.subtitle_so, steps: s.items } })}
      />

      {/* CTA */}
      <Card>
        <CardHeader>
          <CardTitle>Final CTA Section</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs defaultValue="en">
            <TabsList className="mb-4">
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="so">Somali</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-3">
              <Input placeholder="Title" value={cta.title} onChange={(e) => setPageSettings({ ...pageSettings, cta: { ...cta, title: e.target.value } })} />
              <Textarea rows={2} placeholder="Subtitle" value={cta.subtitle} onChange={(e) => setPageSettings({ ...pageSettings, cta: { ...cta, subtitle: e.target.value } })} />
              <Input placeholder="Button Text" value={cta.button_text} onChange={(e) => setPageSettings({ ...pageSettings, cta: { ...cta, button_text: e.target.value } })} />
            </TabsContent>
            <TabsContent value="so" className="space-y-3">
              <Input placeholder="Title (Somali)" value={cta.title_so} onChange={(e) => setPageSettings({ ...pageSettings, cta: { ...cta, title_so: e.target.value } })} />
              <Textarea rows={2} placeholder="Subtitle (Somali)" value={cta.subtitle_so} onChange={(e) => setPageSettings({ ...pageSettings, cta: { ...cta, subtitle_so: e.target.value } })} />
              <Input placeholder="Button Text (Somali)" value={cta.button_text_so} onChange={(e) => setPageSettings({ ...pageSettings, cta: { ...cta, button_text_so: e.target.value } })} />
            </TabsContent>
          </Tabs>
          <div className="space-y-2">
            <Label>Button Link</Label>
            <Input value={cta.button_link} onChange={(e) => setPageSettings({ ...pageSettings, cta: { ...cta, button_link: e.target.value } })} />
          </div>
        </CardContent>
      </Card>

      {/* Application Form */}
      <AmbassadorFormEditor
        value={pageSettings.application_form}
        onChange={(application_form) => setPageSettings({ ...pageSettings, application_form })}
      />

      <div className="flex justify-end sticky bottom-4 bg-background/80 backdrop-blur p-2 rounded-lg">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Ambassadors Page Settings
        </Button>
      </div>
    </div>
  );
}

// Ambassadors Archive Page Editor
function AmbassadorsArchivePageEditor() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [pageSettings, setPageSettings] = useState<AmbassadorsArchivePageSettings | null>(null);

  useEffect(() => {
    if (settings?.page_ambassadors_archive) {
      setPageSettings(settings.page_ambassadors_archive.setting_value as AmbassadorsArchivePageSettings);
    }
  }, [settings]);

  if (isLoading || !pageSettings) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({ settingKey: "page_ambassadors_archive", value: pageSettings });
  };

  const hero = pageSettings.hero;
  const filters = pageSettings.filters;
  const empty = pageSettings.empty_state;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <Card>
        <CardHeader>
          <CardTitle>Hero Section</CardTitle>
          <CardDescription>Top banner of the Ambassadors Archive page</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs defaultValue="en">
            <TabsList className="mb-4">
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="so">Somali</TabsTrigger>
            </TabsList>
            <TabsContent value="en" className="space-y-3">
              <div className="space-y-2"><Label>Badge</Label><Input value={hero.badge} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, badge: e.target.value } })} /></div>
              <div className="space-y-2"><Label>Title</Label><Input value={hero.title} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, title: e.target.value } })} /></div>
              <div className="space-y-2"><Label>Subtitle</Label><Textarea rows={3} value={hero.subtitle} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, subtitle: e.target.value } })} /></div>
            </TabsContent>
            <TabsContent value="so" className="space-y-3">
              <div className="space-y-2"><Label>Badge (Somali)</Label><Input value={hero.badge_so} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, badge_so: e.target.value } })} /></div>
              <div className="space-y-2"><Label>Title (Somali)</Label><Input value={hero.title_so} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, title_so: e.target.value } })} /></div>
              <div className="space-y-2"><Label>Subtitle (Somali)</Label><Textarea rows={3} value={hero.subtitle_so} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, subtitle_so: e.target.value } })} /></div>
            </TabsContent>
          </Tabs>

          <div className="pt-4 border-t space-y-4">
            <Label className="text-base font-semibold block">Background Settings</Label>
            <BackgroundImageUploader
              imageUrl={hero.background_image || ""}
              onChange={(url) => setPageSettings({ ...pageSettings, hero: { ...hero, background_image: url } })}
            />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Overlay Color</Label>
                <div className="flex gap-2">
                  <input type="color" value={hero.overlay_color || "#1a1a2e"} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, overlay_color: e.target.value } })} className="h-10 w-14 rounded border cursor-pointer" />
                  <Input value={hero.overlay_color || "#1a1a2e"} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, overlay_color: e.target.value } })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Overlay Opacity ({Math.round((hero.overlay_opacity ?? 0.7) * 100)}%)</Label>
                <input type="range" min="0" max="100" value={Math.round((hero.overlay_opacity ?? 0.7) * 100)} onChange={(e) => setPageSettings({ ...pageSettings, hero: { ...hero, overlay_opacity: parseInt(e.target.value) / 100 } })} className="w-full mt-2" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filter labels */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Labels</CardTitle>
          <CardDescription>Search bar, region picker, and sort options</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Search Placeholder (EN)</Label>
              <Input value={filters.search_placeholder} onChange={(e) => setPageSettings({ ...pageSettings, filters: { ...filters, search_placeholder: e.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label>Search Placeholder (SO)</Label>
              <Input value={filters.search_placeholder_so} onChange={(e) => setPageSettings({ ...pageSettings, filters: { ...filters, search_placeholder_so: e.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label>"All Regions" Label (EN)</Label>
              <Input value={filters.all_regions_label} onChange={(e) => setPageSettings({ ...pageSettings, filters: { ...filters, all_regions_label: e.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label>"All Regions" Label (SO)</Label>
              <Input value={filters.all_regions_label_so} onChange={(e) => setPageSettings({ ...pageSettings, filters: { ...filters, all_regions_label_so: e.target.value } })} />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t">
            <div>
              <Label>Show Sort Dropdown</Label>
              <p className="text-xs text-muted-foreground">Toggle the Newest / Oldest / A–Z / Z–A selector</p>
            </div>
            <Switch checked={filters.show_sort} onCheckedChange={(checked) => setPageSettings({ ...pageSettings, filters: { ...filters, show_sort: checked } })} />
          </div>
        </CardContent>
      </Card>

      {/* Empty state + page size */}
      <Card>
        <CardHeader>
          <CardTitle>Display Options</CardTitle>
          <CardDescription>Empty-state message and pagination size</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Empty Message (EN)</Label>
              <Input value={empty.message} onChange={(e) => setPageSettings({ ...pageSettings, empty_state: { ...empty, message: e.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label>Empty Message (SO)</Label>
              <Input value={empty.message_so} onChange={(e) => setPageSettings({ ...pageSettings, empty_state: { ...empty, message_so: e.target.value } })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Page Size — cards per "Load more" ({pageSettings.page_size})</Label>
            <input
              type="range"
              min="4"
              max="48"
              step="4"
              value={pageSettings.page_size}
              onChange={(e) => setPageSettings({ ...pageSettings, page_size: parseInt(e.target.value) })}
              className="w-full mt-2"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end sticky bottom-4 bg-background/80 backdrop-blur p-2 rounded-lg">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Ambassadors Archive Settings
        </Button>
      </div>
    </div>
  );
}

// Main System Pages Editor
export function SystemPagesEditor() {
  const pages = [
    { key: "home", label: "Home Page", icon: Home, component: HomePageEditor },
    { key: "learn", label: "Learn Page", icon: GraduationCap, component: LearnPageEditor },
    { key: "voter-guide", label: "Voter Guide", icon: MapPin, component: VoterGuidePageEditor },
    { key: "updates", label: "Updates Page", icon: Newspaper, component: UpdatesPageEditor },
    { key: "report", label: "Report Page", icon: AlertTriangle, component: ReportPageEditor },
    { key: "track", label: "Track Page", icon: Search, component: TrackPageEditor },
    { key: "resources", label: "Resources Page", icon: BookOpen, component: ResourcesPageEditor },
    { key: "ambassadors", label: "Ambassadors Page", icon: Users, component: AmbassadorsPageEditor },
    { key: "ambassadors-archive", label: "Ambassadors Archive", icon: Users, component: AmbassadorsArchivePageEditor },
  ];

  return (
    <Accordion type="single" collapsible className="w-full space-y-4">
      {pages.map((page) => {
        const PageComponent = page.component;
        return (
          <AccordionItem key={page.key} value={page.key} className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3">
                <page.icon className="h-5 w-5 text-primary" />
                <span className="font-medium">{page.label}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-4 pb-6">
              <PageComponent />
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}