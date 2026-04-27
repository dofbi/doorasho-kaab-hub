import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Trash2, Pencil, RotateCcw, Save, Loader2 } from "lucide-react";
import {
  useLocationsSettings,
  useUpsertLocationsSettings,
  type FederalStateOption,
  type RegionOption,
} from "@/hooks/useSiteSettings";
import {
  DEFAULT_FEDERAL_STATES,
  DEFAULT_REGIONS,
} from "@/lib/locationOptions";
import { toast } from "@/hooks/use-toast";

const COLOR_SWATCHES = [
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  "bg-lime-100 text-lime-700 dark:bg-lime-950 dark:text-lime-300",
  "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
  "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
];

function slugify(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function LocationsTab() {
  const { data, isLoading } = useLocationsSettings();
  const upsert = useUpsertLocationsSettings();

  const [federalStates, setFederalStates] = useState<FederalStateOption[]>([]);
  const [regions, setRegions] = useState<RegionOption[]>([]);
  const [dirty, setDirty] = useState(false);

  // Initialize from server (or defaults)
  useEffect(() => {
    if (isLoading) return;
    setFederalStates(
      data?.federal_states && data.federal_states.length > 0
        ? [...data.federal_states].sort((a, b) => a.sort_order - b.sort_order)
        : DEFAULT_FEDERAL_STATES,
    );
    setRegions(
      data?.regions && data.regions.length > 0
        ? [...data.regions].sort((a, b) => a.sort_order - b.sort_order)
        : DEFAULT_REGIONS,
    );
    setDirty(false);
  }, [data, isLoading]);

  const handleSave = () => {
    // Validate uniqueness
    const fsKeys = new Set<string>();
    for (const fs of federalStates) {
      if (!fs.key.trim() || !fs.label_en.trim()) {
        toast({ title: "Federal state needs a key and English label", variant: "destructive" });
        return;
      }
      if (fsKeys.has(fs.key)) {
        toast({ title: `Duplicate federal state key: ${fs.key}`, variant: "destructive" });
        return;
      }
      fsKeys.add(fs.key);
    }
    const rValues = new Set<string>();
    for (const r of regions) {
      if (!r.value.trim() || !r.label_en.trim()) {
        toast({ title: "Region needs a value and English label", variant: "destructive" });
        return;
      }
      const k = r.value.toLowerCase();
      if (rValues.has(k)) {
        toast({ title: `Duplicate region: ${r.value}`, variant: "destructive" });
        return;
      }
      rValues.add(k);
    }

    upsert.mutate(
      {
        federal_states: federalStates.map((fs, i) => ({ ...fs, sort_order: i })),
        regions: regions.map((r, i) => ({ ...r, sort_order: i })),
      },
      { onSuccess: () => setDirty(false) },
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={!dirty || upsert.isPending}>
          {upsert.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Save changes
        </Button>
      </div>

      <FederalStatesCard
        items={federalStates}
        onChange={(next) => {
          setFederalStates(next);
          setDirty(true);
        }}
        onReset={() => {
          setFederalStates(DEFAULT_FEDERAL_STATES);
          setDirty(true);
        }}
      />

      <RegionsCard
        items={regions}
        onChange={(next) => {
          setRegions(next);
          setDirty(true);
        }}
        onReset={() => {
          setRegions(DEFAULT_REGIONS);
          setDirty(true);
        }}
      />
    </div>
  );
}

// ============================== Federal States ==============================

function FederalStatesCard({
  items,
  onChange,
  onReset,
}: {
  items: FederalStateOption[];
  onChange: (next: FederalStateOption[]) => void;
  onReset: () => void;
}) {
  const [editing, setEditing] = useState<{ index: number; value: FederalStateOption } | null>(null);

  const openAdd = () =>
    setEditing({
      index: -1,
      value: {
        key: "",
        label_en: "",
        label_so: "",
        color: COLOR_SWATCHES[0],
        sort_order: items.length,
      },
    });

  const openEdit = (i: number) => setEditing({ index: i, value: { ...items[i] } });

  const remove = (i: number) => {
    const next = items.filter((_, idx) => idx !== i).map((it, idx) => ({ ...it, sort_order: idx }));
    onChange(next);
  };

  const save = () => {
    if (!editing) return;
    const v = editing.value;
    if (!v.key.trim()) v.key = slugify(v.label_en);
    if (!v.label_so.trim()) v.label_so = v.label_en;
    if (!v.label_en.trim() || !v.key.trim()) {
      toast({ title: "Key and English label required", variant: "destructive" });
      return;
    }
    let next: FederalStateOption[];
    if (editing.index === -1) next = [...items, v];
    else next = items.map((it, i) => (i === editing.index ? v : it));
    onChange(next.map((it, i) => ({ ...it, sort_order: i })));
    setEditing(null);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <CardTitle>Federal States</CardTitle>
            <CardDescription>
              Federal-state options shown in the Add/Edit Team Member dialog and admin filters.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onReset}>
              <RotateCcw className="h-4 w-4 mr-2" /> Reset
            </Button>
            <Button size="sm" onClick={openAdd}>
              <Plus className="h-4 w-4 mr-2" /> Add federal state
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Key</TableHead>
                <TableHead>English</TableHead>
                <TableHead>Somali</TableHead>
                <TableHead>Preview</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((fs, i) => (
                <TableRow key={fs.key + i}>
                  <TableCell className="font-mono text-xs">{fs.key}</TableCell>
                  <TableCell>{fs.label_en}</TableCell>
                  <TableCell>{fs.label_so}</TableCell>
                  <TableCell>
                    <Badge className={fs.color} variant="secondary">
                      {fs.label_en}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(i)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => remove(i)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                    No federal states. Click "Add federal state" to create one.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {/* Add/Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.index === -1 ? "Add" : "Edit"} federal state</DialogTitle>
            <DialogDescription>
              The key is the stored value (lowercase slug). Labels are shown to users in their language.
            </DialogDescription>
          </DialogHeader>

          {editing && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>English label</Label>
                <Input
                  value={editing.value.label_en}
                  onChange={(e) =>
                    setEditing({ ...editing, value: { ...editing.value, label_en: e.target.value } })
                  }
                  placeholder="e.g. Banadir"
                />
              </div>
              <div className="space-y-2">
                <Label>Somali label</Label>
                <Input
                  value={editing.value.label_so}
                  onChange={(e) =>
                    setEditing({ ...editing, value: { ...editing.value, label_so: e.target.value } })
                  }
                  placeholder="e.g. Banaadir"
                />
              </div>
              <div className="space-y-2">
                <Label>Key (slug)</Label>
                <Input
                  value={editing.value.key}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      value: { ...editing.value, key: slugify(e.target.value) },
                    })
                  }
                  placeholder="auto-generated from English label"
                />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        setEditing({ ...editing, value: { ...editing.value, color: c } })
                      }
                      className={`h-8 w-12 rounded border-2 ${c} ${
                        editing.value.color === c ? "border-foreground" : "border-transparent"
                      }`}
                      aria-label="Select color"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

// ============================== Regions ==============================

function RegionsCard({
  items,
  onChange,
  onReset,
}: {
  items: RegionOption[];
  onChange: (next: RegionOption[]) => void;
  onReset: () => void;
}) {
  const [editing, setEditing] = useState<{ index: number; value: RegionOption } | null>(null);

  const openAdd = () =>
    setEditing({
      index: -1,
      value: { value: "", label_en: "", label_so: "", sort_order: items.length },
    });

  const openEdit = (i: number) => setEditing({ index: i, value: { ...items[i] } });

  const remove = (i: number) => {
    const next = items.filter((_, idx) => idx !== i).map((it, idx) => ({ ...it, sort_order: idx }));
    onChange(next);
  };

  const save = () => {
    if (!editing) return;
    const v = editing.value;
    if (!v.label_so.trim()) v.label_so = v.label_en;
    if (!v.value.trim()) v.value = v.label_en;
    if (!v.value.trim() || !v.label_en.trim()) {
      toast({ title: "Value and English label required", variant: "destructive" });
      return;
    }
    let next: RegionOption[];
    if (editing.index === -1) next = [...items, v];
    else next = items.map((it, i) => (i === editing.index ? v : it));
    onChange(next.map((it, i) => ({ ...it, sort_order: i })));
    setEditing(null);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <CardTitle>Regions</CardTitle>
            <CardDescription>
              Region (gobol) options shown in the Add/Edit Team Member dialog and admin filters.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onReset}>
              <RotateCcw className="h-4 w-4 mr-2" /> Reset
            </Button>
            <Button size="sm" onClick={openAdd}>
              <Plus className="h-4 w-4 mr-2" /> Add region
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Value (stored)</TableHead>
                <TableHead>English</TableHead>
                <TableHead>Somali</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((r, i) => (
                <TableRow key={r.value + i}>
                  <TableCell className="font-mono text-xs">{r.value}</TableCell>
                  <TableCell>{r.label_en}</TableCell>
                  <TableCell>{r.label_so}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(i)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => remove(i)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-6">
                    No regions. Click "Add region" to create one.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.index === -1 ? "Add" : "Edit"} region</DialogTitle>
            <DialogDescription>
              The "value" is what's stored in the database (e.g., on polling stations). Labels are shown to users.
            </DialogDescription>
          </DialogHeader>

          {editing && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>English label</Label>
                <Input
                  value={editing.value.label_en}
                  onChange={(e) =>
                    setEditing({ ...editing, value: { ...editing.value, label_en: e.target.value } })
                  }
                  placeholder="e.g. Lower Juba"
                />
              </div>
              <div className="space-y-2">
                <Label>Somali label</Label>
                <Input
                  value={editing.value.label_so}
                  onChange={(e) =>
                    setEditing({ ...editing, value: { ...editing.value, label_so: e.target.value } })
                  }
                  placeholder="e.g. Jubbada Hoose"
                />
              </div>
              <div className="space-y-2">
                <Label>Stored value</Label>
                <Input
                  value={editing.value.value}
                  onChange={(e) =>
                    setEditing({ ...editing, value: { ...editing.value, value: e.target.value } })
                  }
                  placeholder="defaults to the English label"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
