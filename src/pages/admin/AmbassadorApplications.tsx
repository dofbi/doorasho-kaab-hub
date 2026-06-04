import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";

import {
  Mail,
  MailOpen,
  Trash2,
  Search,
  Loader2,
  Eye,
  Check,
  X,
  Phone,
  User,
  Users,
  Clock,
  MapPin,
  GraduationCap,
  Briefcase,
  CalendarDays,
  Globe,
  CircleDot,
  Hash,
  Type,
  CheckSquare,
  ListChecks,
  ShieldAlert,
  Download,
  Pencil,
  Save,
  Upload,
} from "lucide-react";

import { useAmbassadorsPageSettings, type ApplicationFormField } from "@/hooks/useSiteSettings";
import { useLanguage } from "@/contexts/LanguageContext";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type StatusFilter = "all" | "pending" | "accepted" | "rejected";

const statusBadge = (status: string) => {
  switch (status) {
    case "accepted":
      return <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30">Accepted</Badge>;
    case "rejected":
      return <Badge className="bg-destructive/15 text-destructive border-destructive/30">Rejected</Badge>;
    default:
      return <Badge variant="outline">Pending</Badge>;
  }
};

export default function AmbassadorApplications() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [viewApp, setViewApp] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<any>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [duplicatesOpen, setDuplicatesOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { language } = useLanguage();
  const { data: ambassadorsSettings } = useAmbassadorsPageSettings();
  const formFields = ambassadorsSettings?.application_form?.fields;

  const { data: duplicateAttempts } = useQuery({
    queryKey: ["ambassador-duplicate-attempts"],
    queryFn: async () => {
      const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from("ambassador_duplicate_attempts" as any)
        .select("*")
        .gte("attempted_at", since)
        .order("attempted_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });

  const { data: applications, isLoading } = useQuery({
    queryKey: ["ambassador-applications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_applications")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const markReadMutation = useMutation({
    mutationFn: async ({ id, is_read }: { id: string; is_read: boolean }) => {
      const { error } = await supabase
        .from("ambassador_applications")
        .update({ is_read })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["ambassador-applications"] }),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "accepted" | "rejected" | "pending" }) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase
        .from("ambassador_applications")
        .update({
          status,
          reviewed_at: status === "pending" ? null : new Date().toISOString(),
          reviewed_by: status === "pending" ? null : user?.id ?? null,
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["ambassador-applications"] });
      toast({
        title:
          vars.status === "accepted"
            ? "Application accepted"
            : vars.status === "rejected"
            ? "Application rejected"
            : "Reset to pending",
      });
      setViewApp((prev: any) =>
        prev && prev.id === vars.id ? { ...prev, status: vars.status } : prev
      );
    },
    onError: (err: any) =>
      toast({ title: "Update failed", description: err.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // Look up the record so we can clean its uploaded photo from storage too
      const { data: app, error: fetchErr } = await supabase
        .from("ambassador_applications")
        .select("photo_url")
        .eq("id", id)
        .maybeSingle();
      if (fetchErr) throw fetchErr;

      // Best-effort storage cleanup — extract object path after `/content-files/`
      const photoUrl: string | null = (app as any)?.photo_url ?? null;
      if (photoUrl) {
        const marker = "/content-files/";
        const idx = photoUrl.indexOf(marker);
        if (idx !== -1) {
          const path = decodeURIComponent(photoUrl.slice(idx + marker.length));
          const { error: storageErr } = await supabase.storage
            .from("content-files")
            .remove([path]);
          if (storageErr) {
            // Don't block the DB delete on a storage cleanup failure
            console.warn("Failed to remove ambassador photo from storage:", storageErr);
          }
        }
      }

      const { error } = await supabase
        .from("ambassador_applications")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ambassador-applications"] });
      toast({ title: "Record deleted successfully." });
      setDeleteId(null);
      setViewApp(null);
    },
    onError: (err: any) =>
      toast({
        title: "Delete failed. Please try again.",
        description: err?.message,
        variant: "destructive",
      }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: any }) => {
      const { error } = await supabase
        .from("ambassador_applications")
        .update(patch)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["ambassador-applications"] });
      toast({ title: "Application updated" });
      setViewApp((prev: any) =>
        prev && prev.id === vars.id ? { ...prev, ...vars.patch } : prev,
      );
      setIsEditing(false);
      setDraft(null);
    },
    onError: (err: any) =>
      toast({ title: "Update failed", description: err?.message, variant: "destructive" }),
  });

  const handleView = (app: any) => {
    setViewApp(app);
    setIsEditing(false);
    setDraft(null);
    if (!app.is_read) markReadMutation.mutate({ id: app.id, is_read: true });
  };

  const startEditing = () => {
    if (!viewApp) return;
    setDraft({ ...viewApp, custom_data: { ...(viewApp.custom_data || {}) } });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!viewApp || !draft) return;
    const systemKeys = [
      "full_name", "email", "phone", "age", "city", "region",
      "education", "occupation", "motivation", "experience",
      "social_media", "availability", "photo_url",
    ];
    const patch: any = { custom_data: draft.custom_data || {} };
    for (const k of systemKeys) {
      let v = draft[k];
      if (k === "age") v = v === "" || v == null ? null : Number(v);
      else if (typeof v === "string") v = v.trim() === "" ? null : v;
      patch[k] = v ?? null;
    }
    updateMutation.mutate({ id: viewApp.id, patch });
  };

  const handlePhotoUpload = async (file: File) => {
    if (!viewApp) return;
    setPhotoUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `ambassador-photos/${viewApp.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("content-files")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from("content-files").getPublicUrl(path);
      setDraft((d: any) => ({ ...d, photo_url: pub.publicUrl }));
    } catch (err: any) {
      toast({ title: "Photo upload failed", description: err?.message, variant: "destructive" });
    } finally {
      setPhotoUploading(false);
    }
  };


  const filtered = applications?.filter((a) => {
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      a.full_name?.toLowerCase().includes(q) ||
      a.email?.toLowerCase().includes(q) ||
      a.phone?.toLowerCase().includes(q) ||
      a.city?.toLowerCase().includes(q) ||
      a.region?.toLowerCase().includes(q)
    );
  });

  const unreadCount = applications?.filter((a) => !a.is_read).length || 0;
  const pendingCount = applications?.filter((a) => a.status === "pending").length || 0;

  const handleExportCsv = () => {
    if (!filtered?.length) {
      toast({ title: "Nothing to export", description: "No applications match the current filters." });
      return;
    }
    const cols: { label: string; get: (a: any) => any }[] = [
      { label: "Full Name", get: (a) => a.full_name },
      { label: "Email", get: (a) => a.email },
      { label: "Phone", get: (a) => a.phone },
      { label: "Age", get: (a) => a.age },
      { label: "City", get: (a) => a.city },
      { label: "Region", get: (a) => a.region },
      { label: "Education", get: (a) => a.education },
      { label: "Occupation", get: (a) => a.occupation },
      { label: "Availability", get: (a) => a.availability },
      { label: "Social Media", get: (a) => a.social_media },
      { label: "Motivation", get: (a) => a.motivation },
      { label: "Experience", get: (a) => a.experience },
      { label: "Status", get: (a) => a.status },
      { label: "Submitted At", get: (a) => format(new Date(a.created_at), "yyyy-MM-dd HH:mm") },
      { label: "Reviewed At", get: (a) => (a.reviewed_at ? format(new Date(a.reviewed_at), "yyyy-MM-dd HH:mm") : "") },
      { label: "Photo URL", get: (a) => a.photo_url },
    ];

    const escape = (v: any) => {
      if (v == null) return "";
      const s = String(v).replace(/\r?\n/g, " ").trim();
      return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const customKeys = new Set<string>();
    filtered.forEach((a: any) => {
      if (a.custom_data && typeof a.custom_data === "object") {
        Object.keys(a.custom_data).forEach((k) => customKeys.add(k));
      }
    });
    const customCols = Array.from(customKeys).sort();

    const header = [...cols.map((c) => c.label), ...customCols.map((k) => `Custom: ${k}`)];
    const rows = filtered.map((a: any) => {
      const base = cols.map((c) => escape(c.get(a)));
      const custom = customCols.map((k) => {
        const v = a.custom_data?.[k];
        return escape(
          Array.isArray(v) ? v.join("; ") : typeof v === "object" && v !== null ? JSON.stringify(v) : v
        );
      });
      return [...base, ...custom].join(",");
    });
    const csv = "\uFEFF" + [header.join(","), ...rows].join("\n");

    const stamp = format(new Date(), "yyyy-MM-dd_HHmm");
    const suffix = statusFilter === "all" ? "all" : statusFilter;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ambassador-applications_${suffix}_${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Export ready",
      description: `${filtered.length} application${filtered.length === 1 ? "" : "s"} exported.`,
    });
  };

  return (
    <AdminLayout>
      <div className="p-4 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Ambassador Applications</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {pendingCount} pending · {unreadCount} unread · {applications?.length || 0} total
            </p>
          </div>
          {(duplicateAttempts?.length ?? 0) > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDuplicatesOpen(true)}
              className="gap-2 border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10"
            >
              <ShieldAlert className="h-4 w-4" />
              {duplicateAttempts!.length} duplicate {duplicateAttempts!.length === 1 ? "attempt" : "attempts"} (30d)
            </Button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search name, email, city…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="default"
            onClick={handleExportCsv}
            disabled={!filtered?.length}
            className="gap-2 sm:ml-auto"
            title="Export filtered applications to CSV"
          >
            <Download className="h-4 w-4" />
            Export CSV{filtered?.length ? ` (${filtered.length})` : ""}
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : !filtered?.length ? (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p>No ambassador applications found.</p>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10"></TableHead>
                  <TableHead className="w-14">Photo</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Email</TableHead>
                  <TableHead className="hidden lg:table-cell">City</TableHead>
                  <TableHead className="hidden sm:table-cell">Age</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((a) => (
                  <TableRow
                    key={a.id}
                    className={!a.is_read ? "bg-primary/5 font-medium" : ""}
                  >
                    <TableCell>
                      {a.is_read ? (
                        <MailOpen className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Mail className="h-4 w-4 text-primary" />
                      )}
                    </TableCell>
                    <TableCell>
                      {(a as any).photo_url ? (
                        <img
                          src={(a as any).photo_url}
                          alt={a.full_name}
                          className="h-9 w-9 rounded-full object-cover border border-border"
                        />
                      ) : (
                        <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center">
                          <User className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => handleView(a)}
                        className="text-left hover:underline"
                      >
                        {a.full_name}
                      </button>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {a.email}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">
                      {a.city}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">
                      {a.age}
                    </TableCell>
                    <TableCell>{statusBadge(a.status)}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {format(new Date(a.created_at), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleView(a)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        {a.status !== "accepted" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-emerald-600 hover:text-emerald-700"
                            onClick={() => statusMutation.mutate({ id: a.id, status: "accepted" })}
                            title="Accept"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        {a.status !== "rejected" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => statusMutation.mutate({ id: a.id, status: "rejected" })}
                            title="Reject"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteId(a.id)}
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* View Dialog */}
      <Dialog open={!!viewApp} onOpenChange={(o) => { if (!o) { setViewApp(null); setIsEditing(false); setDraft(null); } }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between gap-3 pr-6">
              <span>Ambassador Application{isEditing ? " — Editing" : ""}</span>
              <div className="flex items-center gap-2">
                {viewApp && statusBadge(viewApp.status)}
                {viewApp && !isEditing && (
                  <Button size="sm" variant="outline" onClick={startEditing}>
                    <Pencil className="h-4 w-4 mr-1" /> Edit
                  </Button>
                )}
              </div>
            </DialogTitle>
          </DialogHeader>
          {viewApp && (
            <div className="space-y-5">
              <div className="flex items-start gap-4">
                {(isEditing ? draft?.photo_url : viewApp.photo_url) ? (
                  <img
                    src={isEditing ? draft.photo_url : viewApp.photo_url}
                    alt={viewApp.full_name}
                    className="h-24 w-24 rounded-lg object-cover border border-border"
                  />
                ) : (
                  <div className="h-24 w-24 rounded-lg bg-muted flex items-center justify-center">
                    <User className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0 space-y-2">
                  {isEditing ? (
                    <>
                      <Input
                        value={draft?.full_name ?? ""}
                        onChange={(e) => setDraft((d: any) => ({ ...d, full_name: e.target.value }))}
                        placeholder="Full name"
                      />
                      <div className="flex items-center gap-2">
                        <Label className="text-xs text-muted-foreground">Age</Label>
                        <Input
                          type="number"
                          className="h-8 w-24"
                          value={draft?.age ?? ""}
                          onChange={(e) => setDraft((d: any) => ({ ...d, age: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="inline-flex items-center gap-2 text-xs text-primary cursor-pointer hover:underline">
                          <Upload className="h-3.5 w-3.5" />
                          {photoUploading ? "Uploading…" : "Replace photo"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={photoUploading}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handlePhotoUpload(f);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="text-lg font-semibold">{viewApp.full_name}</h3>
                      <p className="text-sm text-muted-foreground">Age {viewApp.age}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Submitted {format(new Date(viewApp.created_at), "MMM d, yyyy h:mm a")}
                      </p>
                    </>
                  )}
                </div>
              </div>

              {isEditing ? (
                <DynamicSubmissionEdit draft={draft} setDraft={setDraft} fields={formFields} language={language} />
              ) : (
                <DynamicSubmissionView app={viewApp} fields={formFields} language={language} />
              )}

              <div className="flex flex-wrap gap-2 border-t pt-4">
                {isEditing ? (
                  <>
                    <Button
                      onClick={handleSave}
                      disabled={updateMutation.isPending || photoUploading}
                    >
                      {updateMutation.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Save changes
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => { setIsEditing(false); setDraft(null); }}
                      disabled={updateMutation.isPending}
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      disabled={viewApp.status === "accepted" || statusMutation.isPending}
                      onClick={() => statusMutation.mutate({ id: viewApp.id, status: "accepted" })}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Accept
                    </Button>
                    <Button
                      variant="destructive"
                      disabled={viewApp.status === "rejected" || statusMutation.isPending}
                      onClick={() => statusMutation.mutate({ id: viewApp.id, status: "rejected" })}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                    {viewApp.status !== "pending" && (
                      <Button
                        variant="outline"
                        disabled={statusMutation.isPending}
                        onClick={() => statusMutation.mutate({ id: viewApp.id, status: "pending" })}
                      >
                        <Clock className="h-4 w-4 mr-2" />
                        Reset to pending
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      className="ml-auto text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(viewApp.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>


      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) setDeleteId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to delete this record?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this ambassador application and any uploaded photo. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (deleteId && !deleteMutation.isPending) deleteMutation.mutate(deleteId);
              }}
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting…
                </>
              ) : (
                "Yes, Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Duplicate attempts dialog */}
      <Dialog open={duplicatesOpen} onOpenChange={setDuplicatesOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-amber-500" />
              Duplicate submission attempts (last 30 days)
            </DialogTitle>
          </DialogHeader>
          {!duplicateAttempts?.length ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No duplicate attempts recorded.</p>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>When</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead className="hidden md:table-cell">Device</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {duplicateAttempts.map((d: any) => (
                    <TableRow key={d.id}>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(d.attempted_at), "MMM d, yyyy h:mm a")}
                      </TableCell>
                      <TableCell>{d.full_name || "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{d.email || "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{d.phone || "—"}</TableCell>
                      <TableCell className="hidden md:table-cell text-xs text-muted-foreground truncate max-w-[240px]">
                        {d.user_agent || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium break-words">{value || "—"}</p>
      </div>
    </div>
  );
}

const SYSTEM_FIELD_ICONS: Record<string, React.ElementType> = {
  full_name: User,
  email: Mail,
  phone: Phone,
  city: MapPin,
  region: MapPin,
  age: Hash,
  education: GraduationCap,
  occupation: Briefcase,
  availability: CalendarDays,
  social_media: Globe,
  motivation: Type,
  experience: Briefcase,
  photo_url: User,
};

const LONG_TEXT_KEYS = new Set(["motivation", "experience"]);

function getFieldLabel(field: ApplicationFormField, lang: string): string {
  if (lang === "so" && field.label_so) return field.label_so;
  return field.label || field.key;
}

function getOptionLabel(
  field: ApplicationFormField,
  rawValue: any,
  lang: string
): string {
  if (rawValue === null || rawValue === undefined || rawValue === "") return "—";
  const opts = field.options || [];
  const values = Array.isArray(rawValue) ? rawValue : [rawValue];
  const labels = values.map((v) => {
    const opt = opts.find((o) => o.value === String(v));
    if (!opt) return String(v);
    return lang === "so" && opt.label_so ? opt.label_so : opt.label;
  });
  return labels.join(", ");
}

function formatValue(field: ApplicationFormField, value: any, lang: string): string {
  if (value === null || value === undefined || value === "") return "—";
  if (field.type === "select" || field.type === "radio") {
    return getOptionLabel(field, value, lang);
  }
  if (field.type === "checkbox") {
    if (Array.isArray(value)) return getOptionLabel(field, value, lang);
    return value ? "Yes" : "No";
  }
  if (field.type === "number") return String(value);
  return String(value);
}

function resolveValue(field: ApplicationFormField, app: any): any {
  if (field.is_system) return app?.[field.key];
  return app?.custom_data?.[field.key];
}

function DynamicSubmissionView({
  app,
  fields,
  language,
}: {
  app: any;
  fields?: ApplicationFormField[];
  language: string;
}) {
  // Fallback: legacy hardcoded layout if settings not loaded
  if (!fields || fields.length === 0) {
    return (
      <>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t pt-4">
          <InfoRow icon={Mail} label="Email" value={app.email} />
          <InfoRow icon={Phone} label="Phone" value={app.phone} />
          <InfoRow icon={MapPin} label="City" value={app.city} />
          <InfoRow icon={MapPin} label="Region" value={app.region} />
          <InfoRow icon={GraduationCap} label="Education" value={app.education} />
          <InfoRow icon={Briefcase} label="Occupation" value={app.occupation} />
          <InfoRow icon={CalendarDays} label="Availability" value={app.availability} />
          <InfoRow icon={Globe} label="Social media" value={app.social_media} />
        </div>
        <div className="border-t pt-4">
          <p className="text-xs text-muted-foreground mb-1">Motivation</p>
          <p className="text-sm whitespace-pre-wrap">{app.motivation || "—"}</p>
        </div>
        {app.experience && (
          <div className="border-t pt-4">
            <p className="text-xs text-muted-foreground mb-1">Experience</p>
            <p className="text-sm whitespace-pre-wrap">{app.experience}</p>
          </div>
        )}
      </>
    );
  }

  // Sort by sort_order, filter visible, skip photo (shown in header) and full_name/age (shown in header)
  const ordered = [...fields]
    .filter((f) => f.visible !== false)
    .filter((f) => !["photo_url", "full_name", "age"].includes(f.key))
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  const compact: ApplicationFormField[] = [];
  const longBlocks: ApplicationFormField[] = [];

  for (const f of ordered) {
    const isLong =
      f.type === "textarea" ||
      LONG_TEXT_KEYS.has(f.key) ||
      (f.type === "checkbox" && (f.options?.length ?? 0) > 0);
    if (isLong) longBlocks.push(f);
    else compact.push(f);
  }

  // Track keys consumed from custom_data so leftover unknown fields can still appear
  const consumedCustomKeys = new Set(
    fields.filter((f) => !f.is_system).map((f) => f.key)
  );
  const leftoverCustom: Array<[string, any]> = app?.custom_data
    ? Object.entries(app.custom_data as Record<string, any>).filter(
        ([k]) => !consumedCustomKeys.has(k)
      )
    : [];

  return (
    <>
      {compact.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t pt-4">
          {compact.map((f) => {
            const Icon =
              (f.is_system && SYSTEM_FIELD_ICONS[f.key]) ||
              (f.type === "checkbox"
                ? CheckSquare
                : f.type === "select" || f.type === "radio"
                ? ListChecks
                : f.type === "number"
                ? Hash
                : f.type === "email"
                ? Mail
                : f.type === "tel"
                ? Phone
                : f.type === "textarea"
                ? Type
                : CircleDot);
            return (
              <InfoRow
                key={f.key}
                icon={Icon}
                label={getFieldLabel(f, language)}
                value={formatValue(f, resolveValue(f, app), language)}
              />
            );
          })}
        </div>
      )}

      {longBlocks.map((f) => {
        const value = resolveValue(f, app);
        const formatted = formatValue(f, value, language);
        if (!formatted || formatted === "—") {
          // Hide empty optional long blocks unless required
          if (!f.required) return null;
        }
        return (
          <div key={f.key} className="border-t pt-4">
            <p className="text-xs text-muted-foreground mb-1">
              {getFieldLabel(f, language)}
            </p>
            <p className="text-sm whitespace-pre-wrap">{formatted}</p>
          </div>
        );
      })}

      {leftoverCustom.length > 0 && (
        <div className="border-t pt-4">
          <p className="text-xs text-muted-foreground mb-2">Additional fields</p>
          <div className="space-y-2">
            {leftoverCustom.map(([k, v]) => (
              <div key={k} className="text-sm">
                <span className="text-muted-foreground">{k}: </span>
                <span className="whitespace-pre-wrap">
                  {v === null || v === "" ? "—" : String(v)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function DynamicSubmissionEdit({
  draft,
  setDraft,
  fields,
  language,
}: {
  draft: any;
  setDraft: (updater: any) => void;
  fields?: ApplicationFormField[];
  language: string;
}) {
  if (!draft) return null;

  const setVal = (field: ApplicationFormField, value: any) => {
    setDraft((d: any) => {
      if (!d) return d;
      if (field.is_system) return { ...d, [field.key]: value };
      return { ...d, custom_data: { ...(d.custom_data || {}), [field.key]: value } };
    });
  };

  const getVal = (field: ApplicationFormField): any => {
    if (field.is_system) return draft?.[field.key] ?? "";
    return draft?.custom_data?.[field.key] ?? "";
  };

  // If form fields metadata is missing, fall back to editing the known system columns
  const FALLBACK: ApplicationFormField[] = [
    { key: "email", type: "email", label: "Email", label_so: "Iimaylka", required: false, visible: true, sort_order: 1, is_system: true },
    { key: "phone", type: "tel", label: "Phone", label_so: "Taleefan", required: false, visible: true, sort_order: 2, is_system: true },
    { key: "city", type: "text", label: "City", label_so: "Magaalo", required: false, visible: true, sort_order: 3, is_system: true },
    { key: "region", type: "text", label: "Region", label_so: "Gobol", required: false, visible: true, sort_order: 4, is_system: true },
    { key: "education", type: "text", label: "Education", label_so: "Waxbarasho", required: false, visible: true, sort_order: 5, is_system: true },
    { key: "occupation", type: "text", label: "Occupation", label_so: "Shaqo", required: false, visible: true, sort_order: 6, is_system: true },
    { key: "availability", type: "text", label: "Availability", label_so: "Heli karnaa", required: false, visible: true, sort_order: 7, is_system: true },
    { key: "social_media", type: "text", label: "Social media", label_so: "Bulsho", required: false, visible: true, sort_order: 8, is_system: true },
    { key: "motivation", type: "textarea", label: "Motivation", label_so: "Dhiirrigelin", required: false, visible: true, sort_order: 9, is_system: true },
    { key: "experience", type: "textarea", label: "Experience", label_so: "Khibrad", required: false, visible: true, sort_order: 10, is_system: true },
  ];

  const list = (fields && fields.length > 0 ? fields : FALLBACK)
    .filter((f) => f.visible !== false && !["photo_url", "full_name", "age", "page_break"].includes(f.key) && f.type !== ("page_break" as any))
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  const labelOf = (f: ApplicationFormField) =>
    (language === "so" && f.label_so) ? f.label_so : (f.label || f.key);

  return (
    <div className="space-y-4 border-t pt-4">
      {list.map((f) => {
        const val = getVal(f);
        const id = `edit_${f.key}`;
        const opts = f.options || [];

        if (f.type === "textarea") {
          return (
            <div key={f.key} className="space-y-1.5">
              <Label htmlFor={id}>{labelOf(f)}{f.required && " *"}</Label>
              <Textarea id={id} rows={4} value={val ?? ""} onChange={(e) => setVal(f, e.target.value)} />
            </div>
          );
        }

        if (f.type === "select") {
          return (
            <div key={f.key} className="space-y-1.5">
              <Label htmlFor={id}>{labelOf(f)}{f.required && " *"}</Label>
              <Select value={String(val ?? "")} onValueChange={(v) => setVal(f, v)}>
                <SelectTrigger id={id}><SelectValue placeholder="—" /></SelectTrigger>
                <SelectContent>
                  {opts.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {language === "so" && o.label_so ? o.label_so : o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          );
        }

        if (f.type === "radio") {
          return (
            <div key={f.key} className="space-y-1.5">
              <Label>{labelOf(f)}{f.required && " *"}</Label>
              <RadioGroup value={String(val ?? "")} onValueChange={(v) => setVal(f, v)} className="flex flex-wrap gap-3">
                {opts.map((o) => (
                  <label key={o.value} className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value={o.value} id={`${id}_${o.value}`} />
                    <span>{language === "so" && o.label_so ? o.label_so : o.label}</span>
                  </label>
                ))}
              </RadioGroup>
            </div>
          );
        }

        if (f.type === "checkbox") {
          if (opts.length > 0) {
            const arr: string[] = Array.isArray(val) ? val : [];
            const toggle = (v: string, on: boolean) => {
              const next = on ? Array.from(new Set([...arr, v])) : arr.filter((x) => x !== v);
              setVal(f, next);
            };
            return (
              <div key={f.key} className="space-y-1.5">
                <Label>{labelOf(f)}{f.required && " *"}</Label>
                <div className="flex flex-wrap gap-3">
                  {opts.map((o) => (
                    <label key={o.value} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={arr.includes(o.value)}
                        onCheckedChange={(c) => toggle(o.value, !!c)}
                      />
                      <span>{language === "so" && o.label_so ? o.label_so : o.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          }
          return (
            <div key={f.key} className="flex items-center justify-between">
              <Label htmlFor={id}>{labelOf(f)}{f.required && " *"}</Label>
              <Switch id={id} checked={!!val} onCheckedChange={(c) => setVal(f, c)} />
            </div>
          );
        }

        return (
          <div key={f.key} className="space-y-1.5">
            <Label htmlFor={id}>{labelOf(f)}{f.required && " *"}</Label>
            <Input
              id={id}
              type={f.type === "number" ? "number" : f.type === "email" ? "email" : f.type === "tel" ? "tel" : "text"}
              value={val ?? ""}
              onChange={(e) => setVal(f, e.target.value)}
              placeholder={(language === "so" ? f.placeholder_so : f.placeholder) || ""}
            />
          </div>
        );
      })}
    </div>
  );
}
