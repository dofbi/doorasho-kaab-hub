import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ImageUploadButton } from "@/components/admin/section-editors/ImageUploadButton";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { 
  Save, 
  Loader2, 
  GripVertical, 
  Plus, 
  Trash2, 
  Eye, 
  EyeOff,
  Layout,
  Palette,
  Globe,
  FileText,
  ChevronUp,
  ChevronDown,
  CornerDownRight,
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SystemPagesEditor } from "@/components/admin/settings/SystemPagesEditor";
import { LocationsTab } from "@/components/admin/settings/LocationsTab";
import {
  useSiteSettings,
  useUpdateSiteSetting,
  type HeaderSettings,
  type FooterSettings,
  type BrandingSettings,
  type NavLink,
} from "@/hooks/useSiteSettings";

function ChildNavRow({ child, childIndex, totalChildren, onUpdate, onRemove, onMove }: {
  child: NavLink;
  childIndex: number;
  totalChildren: number;
  onUpdate: (childIndex: number, updates: Partial<NavLink>) => void;
  onRemove: (childIndex: number) => void;
  onMove: (childIndex: number, direction: -1 | 1) => void;
}) {
  return (
    <div className="flex items-center gap-2 p-2 border rounded-lg bg-muted/30 ml-8">
      <CornerDownRight className="h-4 w-4 text-muted-foreground shrink-0" />
      <div className="flex flex-col gap-0.5">
        <Button type="button" variant="ghost" size="icon" className="h-5 w-5" disabled={childIndex === 0} onClick={() => onMove(childIndex, -1)}>
          <ChevronUp className="h-3 w-3" />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="h-5 w-5" disabled={childIndex === totalChildren - 1} onClick={() => onMove(childIndex, 1)}>
          <ChevronDown className="h-3 w-3" />
        </Button>
      </div>
      <div className="flex-1 grid grid-cols-3 gap-2">
        <Input value={child.label} onChange={(e) => onUpdate(childIndex, { label: e.target.value })} placeholder="Label" className="h-9" />
        <Input value={child.label_so} onChange={(e) => onUpdate(childIndex, { label_so: e.target.value })} placeholder="Label (Somali)" className="h-9" />
        <Input value={child.href} onChange={(e) => onUpdate(childIndex, { href: e.target.value })} placeholder="/path" className="h-9" />
      </div>
      <Button type="button" variant="ghost" size="icon" onClick={() => onUpdate(childIndex, { visible: !child.visible })}>
        {child.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </Button>
      <Button type="button" variant="ghost" size="icon" onClick={() => onRemove(childIndex)}>
        <Trash2 className="h-4 w-4 text-destructive" />
      </Button>
    </div>
  );
}

function SortableNavLinkItem({ link, index, onUpdate, onRemove }: {
  link: NavLink;
  index: number;
  onUpdate: (index: number, updates: Partial<NavLink>) => void;
  onRemove: (index: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: link.key });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const children = link.children || [];

  const addChild = () => {
    const newChild: NavLink = {
      key: `child-${Date.now()}`,
      label: "New Sublink",
      label_so: "",
      href: "/",
      visible: true,
      sort_order: children.length,
    };
    onUpdate(index, { children: [...children, newChild] });
  };

  const updateChild = (childIndex: number, updates: Partial<NavLink>) => {
    const newChildren = [...children];
    newChildren[childIndex] = { ...newChildren[childIndex], ...updates };
    onUpdate(index, { children: newChildren });
  };

  const removeChild = (childIndex: number) => {
    onUpdate(index, { children: children.filter((_, i) => i !== childIndex) });
  };

  const moveChild = (childIndex: number, direction: -1 | 1) => {
    const target = childIndex + direction;
    if (target < 0 || target >= children.length) return;
    const newChildren = [...children];
    [newChildren[childIndex], newChildren[target]] = [newChildren[target], newChildren[childIndex]];
    onUpdate(index, { children: newChildren.map((c, i) => ({ ...c, sort_order: i })) });
  };

  return (
    <div ref={setNodeRef} style={style} className="space-y-2">
      <div className="flex items-center gap-3 p-3 border rounded-lg bg-background">
        <button type="button" {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing touch-none">
          <GripVertical className="h-5 w-5 text-muted-foreground" />
        </button>
        <div className="flex-1 grid grid-cols-4 gap-3">
          <Input
            value={link.label}
            onChange={(e) => onUpdate(index, { label: e.target.value })}
            placeholder="Label"
          />
          <Input
            value={link.label_so}
            onChange={(e) => onUpdate(index, { label_so: e.target.value })}
            placeholder="Label (Somali)"
          />
          <Input
            value={link.href}
            onChange={(e) => onUpdate(index, { href: e.target.value })}
            placeholder="/path"
          />
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Add submenu item"
              onClick={addChild}
            >
              <Plus className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onUpdate(index, { visible: !link.visible })}
            >
              {link.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onRemove(index)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      </div>
      {children.length > 0 && (
        <div className="space-y-1">
          {children.map((child, ci) => (
            <ChildNavRow
              key={child.key}
              child={child}
              childIndex={ci}
              totalChildren={children.length}
              onUpdate={updateChild}
              onRemove={removeChild}
              onMove={moveChild}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function HeaderSettingsTab() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [headerSettings, setHeaderSettings] = useState<HeaderSettings | null>(null);

  useEffect(() => {
    if (settings?.header) {
      setHeaderSettings(settings.header.setting_value as HeaderSettings);
    }
  }, [settings]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleNavDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !headerSettings) return;
    const oldIndex = headerSettings.nav_links.findIndex((l) => l.key === active.id);
    const newIndex = headerSettings.nav_links.findIndex((l) => l.key === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(headerSettings.nav_links, oldIndex, newIndex).map((l, i) => ({ ...l, sort_order: i }));
    setHeaderSettings({ ...headerSettings, nav_links: reordered });
  }, [headerSettings]);

  if (isLoading || !headerSettings) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({
      settingKey: "header",
      value: headerSettings,
    });
  };

  const addNavLink = () => {
    const newLink: NavLink = {
      key: `custom-${Date.now()}`,
      label: "New Link",
      label_so: "",
      href: "/",
      visible: true,
      sort_order: headerSettings.nav_links.length,
    };
    setHeaderSettings({
      ...headerSettings,
      nav_links: [...headerSettings.nav_links, newLink],
    });
  };

  const updateNavLink = (index: number, updates: Partial<NavLink>) => {
    const newLinks = [...headerSettings.nav_links];
    newLinks[index] = { ...newLinks[index], ...updates };
    setHeaderSettings({ ...headerSettings, nav_links: newLinks });
  };

  const removeNavLink = (index: number) => {
    const newLinks = headerSettings.nav_links.filter((_, i) => i !== index);
    setHeaderSettings({ ...headerSettings, nav_links: newLinks });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layout className="h-5 w-5" />
            Logo & Branding
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="logo_url">Logo URL</Label>
            <div className="flex gap-2">
              <Input
                id="logo_url"
                value={headerSettings.logo_url || ""}
                onChange={(e) => setHeaderSettings({ ...headerSettings, logo_url: e.target.value || null })}
                placeholder="https://example.com/logo.png"
              />
              <ImageUploadButton
                folder="branding"
                label="Upload"
                onUploaded={(url) => setHeaderSettings({ ...headerSettings, logo_url: url })}
              />
            </div>
            {headerSettings.logo_url && (
              <img src={headerSettings.logo_url} alt="Logo preview" className="h-12 w-auto object-contain mt-2" />
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="logo_text">Logo Text (if no image)</Label>
            <Input
              id="logo_text"
              value={headerSettings.logo_text}
              onChange={(e) => setHeaderSettings({ ...headerSettings, logo_text: e.target.value })}
              placeholder="Site Name"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Navigation Links</CardTitle>
          <CardDescription>Manage the links in your site header. Drag to reorder.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleNavDragEnd}>
            <SortableContext items={headerSettings.nav_links.map((l) => l.key)} strategy={verticalListSortingStrategy}>
              {headerSettings.nav_links.map((link, index) => (
                <SortableNavLinkItem
                  key={link.key}
                  link={link}
                  index={index}
                  onUpdate={updateNavLink}
                  onRemove={removeNavLink}
                />
              ))}
            </SortableContext>
          </DndContext>
          <Button type="button" variant="outline" onClick={addNavLink}>
            <Plus className="mr-2 h-4 w-4" />
            Add Link
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Feature Toggles</CardTitle>
          <CardDescription>Show or hide header features</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="show_search">Show Search</Label>
            <Switch
              id="show_search"
              checked={headerSettings.show_search}
              onCheckedChange={(checked) => setHeaderSettings({ ...headerSettings, show_search: checked })}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <Label htmlFor="show_notifications">Show Notifications</Label>
            <Switch
              id="show_notifications"
              checked={headerSettings.show_notifications}
              onCheckedChange={(checked) => setHeaderSettings({ ...headerSettings, show_notifications: checked })}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <Label htmlFor="show_language">Show Language Switcher</Label>
            <Switch
              id="show_language"
              checked={headerSettings.show_language_switcher}
              onCheckedChange={(checked) => setHeaderSettings({ ...headerSettings, show_language_switcher: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Header Settings
        </Button>
      </div>
    </div>
  );
}

const slugifyLabel = (text: string): string => {
  return '/' + text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

function FooterSettingsTab() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [footerSettings, setFooterSettings] = useState<FooterSettings | null>(null);

  useEffect(() => {
    if (settings?.footer) {
      setFooterSettings(settings.footer.setting_value as FooterSettings);
    }
  }, [settings]);

  if (isLoading || !footerSettings) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({
      settingKey: "footer",
      value: footerSettings,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Footer Description</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="footer_description">Description (English)</Label>
            <Textarea
              id="footer_description"
              value={footerSettings.description}
              onChange={(e) => setFooterSettings({ ...footerSettings, description: e.target.value })}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="footer_description_so">Description (Somali)</Label>
            <Textarea
              id="footer_description_so"
              value={footerSettings.description_so}
              onChange={(e) => setFooterSettings({ ...footerSettings, description_so: e.target.value })}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Section Title (English)</Label>
              <Input
                value={footerSettings.section_titles?.contact?.en ?? "Contact Us"}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    section_titles: {
                      ...(footerSettings.section_titles ?? { contact: { en: "", so: "" }, social: { en: "", so: "" }, quick_links: { en: "", so: "" }, resources: { en: "", so: "" } }),
                      contact: { ...(footerSettings.section_titles?.contact ?? { en: "", so: "" }), en: e.target.value },
                    },
                  })
                }
                placeholder="Contact Us"
                className="font-semibold"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Section Title (Somali)</Label>
              <Input
                value={footerSettings.section_titles?.contact?.so ?? ""}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    section_titles: {
                      ...(footerSettings.section_titles ?? { contact: { en: "", so: "" }, social: { en: "", so: "" }, quick_links: { en: "", so: "" }, resources: { en: "", so: "" } }),
                      contact: { ...(footerSettings.section_titles?.contact ?? { en: "", so: "" }), so: e.target.value },
                    },
                  })
                }
                placeholder="Nala Soo Xidhiidh"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contact_phone">Phone</Label>
              <Input
                id="contact_phone"
                value={footerSettings.contact_phone}
                onChange={(e) => setFooterSettings({ ...footerSettings, contact_phone: e.target.value })}
                placeholder="+252 123 456 789"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_email">Email</Label>
              <Input
                id="contact_email"
                type="email"
                value={footerSettings.contact_email}
                onChange={(e) => setFooterSettings({ ...footerSettings, contact_email: e.target.value })}
                placeholder="info@example.com"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact_address">Address</Label>
            <Input
              id="contact_address"
              value={footerSettings.contact_address}
              onChange={(e) => setFooterSettings({ ...footerSettings, contact_address: e.target.value })}
              placeholder="Mogadishu, Somalia"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Section Title (English)
              </Label>
              <Input
                value={footerSettings.section_titles?.social?.en ?? "Social Media Links"}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    section_titles: {
                      ...(footerSettings.section_titles ?? { contact: { en: "", so: "" }, social: { en: "", so: "" }, quick_links: { en: "", so: "" }, resources: { en: "", so: "" } }),
                      social: { ...(footerSettings.section_titles?.social ?? { en: "", so: "" }), en: e.target.value },
                    },
                  })
                }
                placeholder="Social Media Links"
                className="font-semibold"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Section Title (Somali)</Label>
              <Input
                value={footerSettings.section_titles?.social?.so ?? ""}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    section_titles: {
                      ...(footerSettings.section_titles ?? { contact: { en: "", so: "" }, social: { en: "", so: "" }, quick_links: { en: "", so: "" }, resources: { en: "", so: "" } }),
                      social: { ...(footerSettings.section_titles?.social ?? { en: "", so: "" }), so: e.target.value },
                    },
                  })
                }
                placeholder="Xiriiriyaha Bulshada"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="facebook">Facebook</Label>
              <Input
                id="facebook"
                value={footerSettings.social_links.facebook}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    social_links: { ...footerSettings.social_links, facebook: e.target.value },
                  })
                }
                placeholder="https://facebook.com/yourpage"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="twitter">Twitter / X</Label>
              <Input
                id="twitter"
                value={footerSettings.social_links.twitter}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    social_links: { ...footerSettings.social_links, twitter: e.target.value },
                  })
                }
                placeholder="https://twitter.com/yourpage"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="instagram">Instagram</Label>
              <Input
                id="instagram"
                value={footerSettings.social_links.instagram}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    social_links: { ...footerSettings.social_links, instagram: e.target.value },
                  })
                }
                placeholder="https://instagram.com/yourpage"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="youtube">YouTube</Label>
              <Input
                id="youtube"
                value={footerSettings.social_links.youtube}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    social_links: { ...footerSettings.social_links, youtube: e.target.value },
                  })
                }
                placeholder="https://youtube.com/yourchannel"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Section Title (English)</Label>
              <Input
                value={footerSettings.section_titles?.quick_links?.en ?? "Quick Links"}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    section_titles: {
                      ...(footerSettings.section_titles ?? { contact: { en: "", so: "" }, social: { en: "", so: "" }, quick_links: { en: "", so: "" }, resources: { en: "", so: "" } }),
                      quick_links: { ...(footerSettings.section_titles?.quick_links ?? { en: "", so: "" }), en: e.target.value },
                    },
                  })
                }
                placeholder="Quick Links"
                className="font-semibold"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Section Title (Somali)</Label>
              <Input
                value={footerSettings.section_titles?.quick_links?.so ?? ""}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    section_titles: {
                      ...(footerSettings.section_titles ?? { contact: { en: "", so: "" }, social: { en: "", so: "" }, quick_links: { en: "", so: "" }, resources: { en: "", so: "" } }),
                      quick_links: { ...(footerSettings.section_titles?.quick_links ?? { en: "", so: "" }), so: e.target.value },
                    },
                  })
                }
                placeholder="Xiriiriyaha Degdega"
              />
            </div>
          </div>
          <CardDescription className="mt-2">Links shown in this column of the footer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {(footerSettings.quick_links || []).map((link, index) => (
            <div key={link.key} className="flex items-center gap-3 p-3 border rounded-lg">
              <GripVertical className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1 grid grid-cols-4 gap-3">
                <Input
                  value={link.label}
                  onChange={(e) => {
                    const newLinks = [...(footerSettings.quick_links || [])];
                    const newLabel = e.target.value;
                    const currentHref = newLinks[index].href;
                    const updates: Partial<NavLink> = { label: newLabel };
                    // Auto-fill href if it's still default or matches previous slug
                    if (currentHref === '/' || currentHref === slugifyLabel(newLinks[index].label)) {
                      updates.href = slugifyLabel(newLabel);
                    }
                    newLinks[index] = { ...newLinks[index], ...updates };
                    setFooterSettings({ ...footerSettings, quick_links: newLinks });
                  }}
                  placeholder="Label"
                />
                <Input
                  value={link.label_so}
                  onChange={(e) => {
                    const newLinks = [...(footerSettings.quick_links || [])];
                    newLinks[index] = { ...newLinks[index], label_so: e.target.value };
                    setFooterSettings({ ...footerSettings, quick_links: newLinks });
                  }}
                  placeholder="Label (Somali)"
                />
                <Input
                  value={link.href}
                  onChange={(e) => {
                    const newLinks = [...(footerSettings.quick_links || [])];
                    newLinks[index] = { ...newLinks[index], href: e.target.value };
                    setFooterSettings({ ...footerSettings, quick_links: newLinks });
                  }}
                  placeholder="/path"
                />
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const newLinks = [...(footerSettings.quick_links || [])];
                      newLinks[index] = { ...newLinks[index], visible: !newLinks[index].visible };
                      setFooterSettings({ ...footerSettings, quick_links: newLinks });
                    }}
                  >
                    {link.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const newLinks = (footerSettings.quick_links || []).filter((_, i) => i !== index);
                      setFooterSettings({ ...footerSettings, quick_links: newLinks });
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const newLink: NavLink = {
                key: `quick-${Date.now()}`,
                label: "New Link",
                label_so: "",
                href: "/",
                visible: true,
                sort_order: (footerSettings.quick_links || []).length,
              };
              setFooterSettings({ ...footerSettings, quick_links: [...(footerSettings.quick_links || []), newLink] });
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Quick Link
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Section Title (English)</Label>
              <Input
                value={footerSettings.section_titles?.resources?.en ?? "Resources"}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    section_titles: {
                      ...(footerSettings.section_titles ?? { contact: { en: "", so: "" }, social: { en: "", so: "" }, quick_links: { en: "", so: "" }, resources: { en: "", so: "" } }),
                      resources: { ...(footerSettings.section_titles?.resources ?? { en: "", so: "" }), en: e.target.value },
                    },
                  })
                }
                placeholder="Resources"
                className="font-semibold"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Section Title (Somali)</Label>
              <Input
                value={footerSettings.section_titles?.resources?.so ?? ""}
                onChange={(e) =>
                  setFooterSettings({
                    ...footerSettings,
                    section_titles: {
                      ...(footerSettings.section_titles ?? { contact: { en: "", so: "" }, social: { en: "", so: "" }, quick_links: { en: "", so: "" }, resources: { en: "", so: "" } }),
                      resources: { ...(footerSettings.section_titles?.resources ?? { en: "", so: "" }), so: e.target.value },
                    },
                  })
                }
                placeholder="Ilaha"
              />
            </div>
          </div>
          <CardDescription className="mt-2">Links shown in this column of the footer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {(footerSettings.resource_links || []).map((link, index) => (
            <div key={link.key} className="flex items-center gap-3 p-3 border rounded-lg">
              <GripVertical className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1 grid grid-cols-4 gap-3">
                <Input
                  value={link.label}
                  onChange={(e) => {
                    const newLinks = [...(footerSettings.resource_links || [])];
                    const newLabel = e.target.value;
                    const currentHref = newLinks[index].href;
                    const updates: Partial<NavLink> = { label: newLabel };
                    if (currentHref === '/' || currentHref === slugifyLabel(newLinks[index].label)) {
                      updates.href = slugifyLabel(newLabel);
                    }
                    newLinks[index] = { ...newLinks[index], ...updates };
                    setFooterSettings({ ...footerSettings, resource_links: newLinks });
                  }}
                  placeholder="Label"
                />
                <Input
                  value={link.label_so}
                  onChange={(e) => {
                    const newLinks = [...(footerSettings.resource_links || [])];
                    newLinks[index] = { ...newLinks[index], label_so: e.target.value };
                    setFooterSettings({ ...footerSettings, resource_links: newLinks });
                  }}
                  placeholder="Label (Somali)"
                />
                <Input
                  value={link.href}
                  onChange={(e) => {
                    const newLinks = [...(footerSettings.resource_links || [])];
                    newLinks[index] = { ...newLinks[index], href: e.target.value };
                    setFooterSettings({ ...footerSettings, resource_links: newLinks });
                  }}
                  placeholder="/path"
                />
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const newLinks = [...(footerSettings.resource_links || [])];
                      newLinks[index] = { ...newLinks[index], visible: !newLinks[index].visible };
                      setFooterSettings({ ...footerSettings, resource_links: newLinks });
                    }}
                  >
                    {link.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const newLinks = (footerSettings.resource_links || []).filter((_, i) => i !== index);
                      setFooterSettings({ ...footerSettings, resource_links: newLinks });
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const newLink: NavLink = {
                key: `resource-${Date.now()}`,
                label: "New Link",
                label_so: "",
                href: "/",
                visible: true,
                sort_order: (footerSettings.resource_links || []).length,
              };
              setFooterSettings({ ...footerSettings, resource_links: [...(footerSettings.resource_links || []), newLink] });
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Resource Link
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Copyright</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="copyright">Copyright Text (English)</Label>
            <Textarea
              id="copyright"
              rows={4}
              className="font-mono text-sm"
              placeholder={`© ${new Date().getFullYear()} DoorashoKaab. All rights reserved.`}
              value={footerSettings.copyright_text || ""}
              onChange={(e) => setFooterSettings({ ...footerSettings, copyright_text: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">Raw HTML supported (e.g. &lt;a href="..."&gt;, &lt;strong&gt;, &lt;br&gt;). Rendered as markup in the footer.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="copyright_so">Copyright Text (Somali)</Label>
            <Textarea
              id="copyright_so"
              rows={4}
              className="font-mono text-sm"
              placeholder={`© ${new Date().getFullYear()} DoorashoKaab. Dhammaan Xuquuqaha Way Dhowran Yihiin.`}
              value={footerSettings.copyright_text_so || ""}
              onChange={(e) => setFooterSettings({ ...footerSettings, copyright_text_so: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">Raw HTML supported (e.g. &lt;a href="..."&gt;, &lt;strong&gt;, &lt;br&gt;). Rendered as markup in the footer.</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Footer Settings
        </Button>
      </div>
    </div>
  );
}

function BrandingSettingsTab() {
  const { data: settings, isLoading } = useSiteSettings();
  const updateMutation = useUpdateSiteSetting();
  const [brandingSettings, setBrandingSettings] = useState<BrandingSettings | null>(null);

  useEffect(() => {
    if (settings?.branding) {
      setBrandingSettings(settings.branding.setting_value as BrandingSettings);
    }
  }, [settings]);

  useEffect(() => {
    if (!brandingSettings?.favicon_url) return;
    let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.type = 'image/x-icon';
    link.href = brandingSettings.favicon_url;
  }, [brandingSettings?.favicon_url]);

  if (isLoading || !brandingSettings) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const handleSave = async () => {
    await updateMutation.mutateAsync({
      settingKey: "branding",
      value: brandingSettings,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Site Identity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="site_name">Site Name (English)</Label>
              <Input
                id="site_name"
                value={brandingSettings.site_name}
                onChange={(e) => setBrandingSettings({ ...brandingSettings, site_name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="site_name_so">Site Name (Somali)</Label>
              <Input
                id="site_name_so"
                value={brandingSettings.site_name_so}
                onChange={(e) => setBrandingSettings({ ...brandingSettings, site_name_so: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tagline">Tagline (English)</Label>
              <Input
                id="tagline"
                value={brandingSettings.tagline}
                onChange={(e) => setBrandingSettings({ ...brandingSettings, tagline: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tagline_so">Tagline (Somali)</Label>
              <Input
                id="tagline_so"
                value={brandingSettings.tagline_so}
                onChange={(e) => setBrandingSettings({ ...brandingSettings, tagline_so: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Colors</CardTitle>
          <CardDescription>Customize your brand colors</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="space-y-2">
              <Label htmlFor="primary_color">Primary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="primary_color"
                  type="color"
                  value={brandingSettings.primary_color}
                  onChange={(e) => setBrandingSettings({ ...brandingSettings, primary_color: e.target.value })}
                  className="w-16 h-10 p-1 cursor-pointer"
                />
                <Input
                  value={brandingSettings.primary_color}
                  onChange={(e) => setBrandingSettings({ ...brandingSettings, primary_color: e.target.value })}
                  className="w-28"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Favicon</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="favicon_url">Favicon URL</Label>
            <div className="flex items-center gap-3">
              {brandingSettings.favicon_url && (
                <img
                  src={brandingSettings.favicon_url}
                  alt="Favicon preview"
                  className="h-8 w-8 rounded border object-contain bg-background shrink-0"
                />
              )}
              <div className="flex gap-2 flex-1">
                <Input
                  id="favicon_url"
                  value={brandingSettings.favicon_url || ""}
                  onChange={(e) => setBrandingSettings({ ...brandingSettings, favicon_url: e.target.value || null })}
                  placeholder="https://example.com/favicon.ico"
                />
                <ImageUploadButton
                  folder="branding"
                  label="Upload"
                  onUploaded={(url) => setBrandingSettings({ ...brandingSettings, favicon_url: url })}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Branding Settings
        </Button>
      </div>
    </div>
  );
}

export default function SiteSettings() {
  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Site Settings</h1>
          <p className="text-muted-foreground mt-1">
            Customize your site's header, footer, and branding
          </p>
        </div>

        <Tabs defaultValue="header" className="w-full">
          <TabsList className="grid w-full grid-cols-5 max-w-2xl">
            <TabsTrigger value="header">Header</TabsTrigger>
            <TabsTrigger value="footer">Footer</TabsTrigger>
            <TabsTrigger value="branding">Branding</TabsTrigger>
            <TabsTrigger value="locations">
              <Globe className="h-4 w-4 mr-1" />
              Locations
            </TabsTrigger>
            <TabsTrigger value="pages">
              <FileText className="h-4 w-4 mr-1" />
              Pages
            </TabsTrigger>
          </TabsList>
          <TabsContent value="header" className="mt-6">
            <HeaderSettingsTab />
          </TabsContent>
          <TabsContent value="footer" className="mt-6">
            <FooterSettingsTab />
          </TabsContent>
          <TabsContent value="branding" className="mt-6">
            <BrandingSettingsTab />
          </TabsContent>
          <TabsContent value="locations" className="mt-6">
            <LocationsTab />
          </TabsContent>
          <TabsContent value="pages" className="mt-6">
            <SystemPagesEditor />
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
