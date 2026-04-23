import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { Loader2, Send, CheckCircle2, Upload, X, ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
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
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAmbassadorsPageSettings, type ApplicationFormField, type ApplicationFormSettings } from "@/hooks/useSiteSettings";

// System field keys that map to ambassador_applications columns
const SYSTEM_KEYS = new Set([
  "full_name",
  "email",
  "phone",
  "age",
  "city",
  "region",
  "education",
  "occupation",
  "motivation",
  "experience",
  "social_media",
  "availability",
  "photo_url",
]);

const DRAFT_KEY = "ambassador_application_draft_v1";
const SUBMITTED_KEY = "ambassador_application_submitted_v1";

function normalizeEmail(v: string): string {
  return (v ?? "").trim().toLowerCase();
}
function normalizePhone(v: string): string {
  return (v ?? "").replace(/\s+/g, "");
}

// Section grouping by key prefix/membership
const SECTION_DEFS: Array<{ id: string; en: string; so: string; keys: string[]; prefix?: string[] }> = [
  { id: "personal", en: "Personal Info", so: "Macluumaadka Shakhsi", keys: ["full_name", "gender", "email", "phone", "age", "region", "city"] },
  { id: "background", en: "Background", so: "Asalka", keys: ["education", "occupation", "work_status", "social_media", "experience_brief", "experience", "experience_areas"], prefix: ["experience_"] },
  { id: "motivation", en: "Motivation", so: "Dhiirrigelinta", keys: ["motivation", "passion_issue", "youth_engagement"] },
  { id: "skills", en: "Skills & Availability", so: "Xirfadaha & Heli karnaa", keys: ["smartphone_access", "digital_comfort", "availability"] },
  { id: "commitment", en: "Commitment", so: "Ballanqaad", keys: ["nonpartisan", "accurate_info", "ethical_guidelines"] },
  { id: "photo", en: "Photo", so: "Sawir", keys: ["photo_url"] },
];

function sectionForKey(key: string): string {
  for (const sec of SECTION_DEFS) {
    if (sec.keys.includes(key)) return sec.id;
    if (sec.prefix?.some((p) => key.startsWith(p))) return sec.id;
  }
  return "additional";
}

const DEFAULT_FORM: ApplicationFormSettings = {
  title: "Apply to Become an Ambassador",
  title_so: "Codso Inaad Noqoto Safiir",
  subtitle: "",
  subtitle_so: "",
  submit_label: "Submit Application",
  submit_label_so: "Gudbi Codsiga",
  success_title: "Thank you for applying!",
  success_title_so: "Mahadsanid codsigaaga!",
  success_message: "We've received your application. Our team will review it and contact you soon.",
  success_message_so: "Waan helnay codsigaaga. Kooxdayadu way dib u eegi doontaa oo ay ku soo xiriiri doontaa dhowaan.",
  fields: [],
};

function buildSchema(fields: ApplicationFormField[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of fields) {
    if (!f.visible) continue;
    let s: z.ZodTypeAny;
    switch (f.type) {
      case "email":
        s = z.string().trim().email("Invalid email").max(255);
        break;
      case "number":
        s = z.coerce.number({ invalid_type_error: "Must be a number" });
        break;
      case "tel":
        s = z.string().trim().min(6, "Phone is too short").max(30);
        break;
      case "checkbox":
        // Multi-select when options are configured, else single boolean
        if (f.options && f.options.length > 0) {
          s = z.array(z.string());
          if (f.required) s = (s as z.ZodArray<z.ZodString>).min(1, "Please select at least one option");
        } else {
          s = z.boolean();
        }
        break;
      case "textarea":
        s = z.string().trim().max(2000);
        if (f.key === "motivation") s = (s as z.ZodString).min(20, "Please write at least 20 characters");
        break;
      default:
        s = z.string().trim().max(500);
    }
    if (!f.required) {
      if (f.type === "checkbox") s = s.optional();
      else if (f.type === "number") s = z.union([s, z.literal("").transform(() => undefined)]).optional() as z.ZodTypeAny;
      else s = (s as z.ZodString).optional().or(z.literal(""));
    } else if (f.type === "text" || f.type === "select" || f.type === "radio" || f.type === "email" || f.type === "tel" || f.type === "textarea") {
      s = (s as z.ZodString).min(1, "This field is required");
    }
    shape[f.key] = s;
  }
  return z.object(shape);
}

export function AmbassadorApplicationForm() {
  const { language } = useLanguage();
  const isSo = language === "so";
  const t = (en: string, so: string) => (isSo ? so : en);
  const navigate = useNavigate();

  const { data: pageSettings } = useAmbassadorsPageSettings();
  const formSettings = pageSettings?.application_form ?? DEFAULT_FORM;

  // All visible fields including page_breaks (kept for page splitting)
  const allVisible = useMemo(
    () =>
      [...(formSettings.fields ?? [])]
        .filter((f) => f.visible)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    [formSettings.fields],
  );

  // Renderable fields (no page_breaks) — used for schema, defaults, submit, draft
  const fields = useMemo(
    () => allVisible.filter((f) => f.type !== "page_break"),
    [allVisible],
  );

  // Split into pages by page_break markers
  const pages = useMemo<ApplicationFormField[][]>(() => {
    const result: ApplicationFormField[][] = [[]];
    for (const f of allVisible) {
      if (f.type === "page_break") {
        if (result[result.length - 1].length > 0) result.push([]);
      } else {
        result[result.length - 1].push(f);
      }
    }
    // ensure non-empty
    return result.filter((p) => p.length > 0).length ? result.filter((p) => p.length > 0) : [[]];
  }, [allVisible]);

  const initial = useMemo(() => {
    const o: Record<string, any> = {};
    for (const f of fields) {
      if (f.type === "checkbox") {
        o[f.key] = f.options && f.options.length > 0 ? [] : false;
      } else {
        o[f.key] = "";
      }
    }
    return o;
  }, [fields]);

  const [form, setForm] = useState<Record<string, any>>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [done, setDone] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(0);
  const formTopRef = useRef<HTMLFormElement>(null);
  const hydratedRef = useRef(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const resetForm = () => {
    setForm(initial);
    setErrors({});
    setCurrentPage(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
    try {
      localStorage.removeItem(DRAFT_KEY);
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  const handleCancelClick = () => {
    // Check if any field has been touched
    const dirty = Object.keys(form).some((k) => {
      const v = form[k];
      const init = initial[k];
      if (Array.isArray(v)) return v.length > 0;
      if (typeof v === "boolean") return v !== init;
      return v != null && String(v).trim() !== "";
    });
    if (dirty) {
      setConfirmCancelOpen(true);
    } else {
      resetForm();
    }
  };

  // Clamp currentPage if pages change
  useEffect(() => {
    if (currentPage > pages.length - 1) setCurrentPage(Math.max(0, pages.length - 1));
  }, [pages.length, currentPage]);

  const isWizard = pages.length > 1;
  const isLastPage = currentPage >= pages.length - 1;
  const currentPageFields = pages[currentPage] ?? [];


  // Group CURRENT PAGE fields into sections (preserve sort order within section)
  const sectionedFields = useMemo(() => {
    const groups = new Map<string, ApplicationFormField[]>();
    for (const f of currentPageFields) {
      const sid = sectionForKey(f.key);
      if (!groups.has(sid)) groups.set(sid, []);
      groups.get(sid)!.push(f);
    }
    const ordered: Array<{ id: string; en: string; so: string; items: ApplicationFormField[] }> = [];
    for (const def of SECTION_DEFS) {
      const items = groups.get(def.id);
      if (items?.length) ordered.push({ id: def.id, en: def.en, so: def.so, items });
    }
    const extra = groups.get("additional");
    if (extra?.length) ordered.push({ id: "additional", en: "Additional", so: "Dheeraad", items: extra });
    return ordered;
  }, [currentPageFields]);

  // Required fields for progress
  const requiredKeys = useMemo(() => fields.filter((f) => f.required).map((f) => f.key), [fields]);
  const progressPct = useMemo(() => {
    if (!requiredKeys.length) return 0;
    let filled = 0;
    for (const k of requiredKeys) {
      const v = form[k];
      const isFilled = Array.isArray(v)
        ? v.length > 0
        : typeof v === "boolean"
          ? v
          : v != null && String(v).trim() !== "";
      if (isFilled) filled++;
    }
    return Math.round((filled / requiredKeys.length) * 100);
  }, [form, requiredKeys]);

  // Refresh = blank form: clear any stale draft on mount, never restore.
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    try {
      localStorage.removeItem(DRAFT_KEY);
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  }, []);

  // Debounced autosave (in-session only — wiped on refresh by the effect above)
  useEffect(() => {
    if (!hydratedRef.current) return;
    const handle = setTimeout(() => {
      try {
        const { photo_url: _omit, ...rest } = form;
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...rest, __currentPage: currentPage }));
      } catch {
        // ignore quota errors
      }
    }, 500);
    return () => clearTimeout(handle);
  }, [form, currentPage]);

  // Wipe draft when user closes/refreshes the tab
  useEffect(() => {
    const wipe = () => {
      try {
        localStorage.removeItem(DRAFT_KEY);
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
    };
    window.addEventListener("beforeunload", wipe);
    return () => window.removeEventListener("beforeunload", wipe);
  }, []);

  // Track active section via IntersectionObserver
  useEffect(() => {
    if (!sectionedFields.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveSection((visible[0].target as HTMLElement).dataset.sectionId || "");
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    sectionedFields.forEach((s) => {
      const el = document.getElementById(`section-${s.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [sectionedFields]);

  const update = (k: string, v: any) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(`section-${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("Please select an image file", "Fadlan dooro fayl sawir ah"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("Image must be smaller than 5MB", "Sawirku waa inuu ka yaraadaa 5MB"));
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `ambassadors/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("content-files")
        .upload(path, file, { contentType: file.type });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from("content-files").getPublicUrl(path);
      update(key, data.publicUrl);
      toast.success(t("Photo uploaded", "Sawirka waa la geliyay"));
    } catch (err: any) {
      toast.error(err?.message || t("Upload failed", "Geliddu way fashilantay"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const validatePage = (pageIdx: number): boolean => {
    const pageFields = pages[pageIdx] ?? [];
    const schema = buildSchema(pageFields);
    const subset: Record<string, any> = {};
    for (const f of pageFields) subset[f.key] = form[f.key];
    const parsed = schema.safeParse(subset);
    if (!parsed.success) {
      const map: Record<string, string> = { ...errors };
      // clear current page's errors first
      for (const f of pageFields) delete map[f.key];
      parsed.error.issues.forEach((i) => {
        if (i.path[0]) map[i.path[0] as string] = i.message;
      });
      setErrors(map);
      return false;
    }
    // clear errors for this page
    setErrors((prev) => {
      const next = { ...prev };
      for (const f of pageFields) delete next[f.key];
      return next;
    });
    return true;
  };

  const scrollFormTop = () => {
    if (formTopRef.current) {
      formTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goNext = () => {
    if (!validatePage(currentPage)) {
      toast.error(t("Please fix the errors before continuing", "Fadlan saxi khaladaadka ka hor inta aadan sii wadin"));
      return;
    }
    setCurrentPage((p) => Math.min(pages.length - 1, p + 1));
    scrollFormTop();
  };

  const goBack = () => {
    setCurrentPage((p) => Math.max(0, p - 1));
    scrollFormTop();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const schema = buildSchema(fields);
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const map: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        if (i.path[0]) map[i.path[0] as string] = i.message;
      });
      setErrors(map);
      // Jump to the first page that has an error
      const firstBadPage = pages.findIndex((p) => p.some((f) => map[f.key]));
      if (firstBadPage >= 0 && firstBadPage !== currentPage) {
        setCurrentPage(firstBadPage);
        scrollFormTop();
      }
      toast.error(t("Please fix the errors in the form", "Fadlan saxi khaladaadka foomka"));
      return;
    }

    setSubmitting(true);
    try {
      const data = parsed.data as Record<string, any>;
      const row: Record<string, any> = {};
      const custom: Record<string, any> = {};
      for (const f of fields) {
        const v = data[f.key];
        if (f.is_system && SYSTEM_KEYS.has(f.key)) {
          if (f.key === "age") {
            row.age = v;
          } else {
            row[f.key] = v === "" || v === undefined ? null : v;
          }
        } else {
          custom[f.key] = v ?? null;
        }
      }

      const normalizedEmail = normalizeEmail(row.email ?? "");
      const normalizedPhone = normalizePhone(row.phone ?? "");

      // Device-level pre-check: block instantly if this browser already submitted
      try {
        const raw = localStorage.getItem(SUBMITTED_KEY);
        if (raw) {
          const prev = JSON.parse(raw);
          const sameEmail = prev?.email && normalizedEmail && prev.email === normalizedEmail;
          const samePhone = prev?.phone && normalizedPhone && prev.phone === normalizedPhone;
          if (sameEmail || samePhone || (prev?.email && prev?.phone)) {
            toast.error(
              t(
                "You have already submitted an application. Duplicate submissions are not allowed.",
                "Mar hore ayaad gudbisay codsi. Codsiyada labanlaaban looma ogola.",
              ),
            );
            setSubmitting(false);
            return;
          }
        }
      } catch { /* ignore */ }

      const insertRow: any = {
        full_name: row.full_name ?? "",
        email: normalizedEmail,
        phone: normalizedPhone,
        age: row.age ?? 18,
        city: row.city ?? "",
        motivation: row.motivation ?? "",
        region: row.region ?? null,
        education: row.education ?? null,
        occupation: row.occupation ?? null,
        experience: row.experience ?? null,
        social_media: row.social_media ?? null,
        availability: row.availability ?? null,
        photo_url: row.photo_url ?? null,
        custom_data: Object.keys(custom).length ? custom : null,
      };

      const { error } = await supabase.from("ambassador_applications").insert(insertRow);
      if (error) {
        // Postgres unique violation → already submitted
        if ((error as any).code === "23505") {
          // Best-effort log of the duplicate attempt (does not block UX)
          try {
            await supabase.from("ambassador_duplicate_attempts" as any).insert({
              email: normalizedEmail || null,
              phone: normalizedPhone || null,
              full_name: row.full_name ?? null,
              reason: (error as any).message ?? "unique_violation",
              user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
            });
          } catch { /* ignore */ }

          // Persist the device flag so future attempts are blocked instantly
          try {
            localStorage.setItem(
              SUBMITTED_KEY,
              JSON.stringify({ email: normalizedEmail, phone: normalizedPhone, submittedAt: new Date().toISOString() }),
            );
          } catch { /* ignore */ }

          toast.error(
            t(
              "You have already submitted an application. Duplicate submissions are not allowed.",
              "Mar hore ayaad gudbisay codsi. Codsiyada labanlaaban looma ogola.",
            ),
          );
          return;
        }
        throw error;
      }

      // Success: store device flag + clear draft
      try {
        localStorage.setItem(
          SUBMITTED_KEY,
          JSON.stringify({ email: normalizedEmail, phone: normalizedPhone, submittedAt: new Date().toISOString() }),
        );
      } catch { /* ignore */ }
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }

      setDone(true);
      setForm(initial);
      setCurrentPage(0);
      toast.success(t("Application submitted successfully!", "Codsiga si guul leh ayaa loo gudbiyay!"));
      setTimeout(() => {
        navigate("/ambassadors");
      }, 2000);
    } catch (err) {
      console.error(err);
      toast.error(t("Failed to submit application. Please try again.", "Gudbinta way fashilantay. Fadlan isku day mar kale."));
    } finally {
      setSubmitting(false);
    }
  };

  const renderField = (f: ApplicationFormField) => {
    const id = f.key;
    const labelText = t(f.label, f.label_so);
    const placeholder = t(f.placeholder ?? "", f.placeholder_so ?? "");
    const help = t(f.help_text ?? "", f.help_text_so ?? "");
    const fullWidth = f.type === "textarea" || f.type === "photo" || f.type === "checkbox";
    const value = form[f.key];

    const autoCompleteMap: Record<string, string> = {
      full_name: "name",
      name: "name",
      email: "email",
      phone: "tel",
      tel: "tel",
      age: "bday-year",
      address: "street-address",
      location: "street-address",
      city: "address-level2",
      region: "address-level1",
    };
    const autoCompleteAttr = autoCompleteMap[f.key] ?? "on";

    let control: React.ReactNode = null;
    switch (f.type) {
      case "textarea":
        control = (
          <Textarea id={id} rows={5} value={value ?? ""} placeholder={placeholder} autoComplete={autoCompleteAttr} onChange={(e) => update(f.key, e.target.value)} />
        );
        break;
      case "select":
        control = (
          <Select value={value ?? ""} onValueChange={(v) => update(f.key, v)}>
            <SelectTrigger id={id}>
              <SelectValue placeholder={placeholder || t("Select…", "Dooro…")} />
            </SelectTrigger>
            <SelectContent>
              {(f.options ?? []).map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {t(opt.label, opt.label_so)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
        break;
      case "radio":
        control = (
          <RadioGroup value={value ?? ""} onValueChange={(v) => update(f.key, v)} className="flex flex-col gap-2">
            {(f.options ?? []).map((opt) => (
              <div key={opt.value} className="flex items-center gap-2 py-2">
                <RadioGroupItem value={opt.value} id={`${id}_${opt.value}`} />
                <Label htmlFor={`${id}_${opt.value}`} className="font-normal cursor-pointer">
                  {t(opt.label, opt.label_so)}
                </Label>
              </div>
            ))}
          </RadioGroup>
        );
        break;
      case "checkbox":
        // Multi-select group when options exist
        if (f.options && f.options.length > 0) {
          const selected: string[] = Array.isArray(value) ? value : [];
          const toggle = (optVal: string, checked: boolean) => {
            const next = checked
              ? Array.from(new Set([...selected, optVal]))
              : selected.filter((v) => v !== optVal);
            update(f.key, next);
          };
          return (
            <div key={f.key} className="md:col-span-2 space-y-3">
              <div>
                <h3 className="text-lg font-bold tracking-tight">
                  {labelText} {f.required && <span className="text-destructive">*</span>}
                </h3>
                {help && <p className="text-sm text-muted-foreground mt-1">{help}</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {f.options.map((opt) => {
                  const checked = selected.includes(opt.value);
                  const optId = `${id}_${opt.value}`;
                  return (
                    <div key={opt.value} className="flex items-center gap-2 py-1.5">
                      <Checkbox
                        id={optId}
                        checked={checked}
                        onCheckedChange={(v) => toggle(opt.value, !!v)}
                      />
                      <Label htmlFor={optId} className="font-normal cursor-pointer">
                        {t(opt.label, opt.label_so)}
                      </Label>
                    </div>
                  );
                })}
              </div>
              {errors[f.key] && <p className="text-xs text-destructive">{errors[f.key]}</p>}
            </div>
          );
        }
        return (
          <div key={f.key} className="md:col-span-2 space-y-1.5">
            <div className="flex items-center gap-2 py-2">
              <Checkbox id={id} checked={!!value} onCheckedChange={(v) => update(f.key, !!v)} />
              <Label htmlFor={id} className="cursor-pointer">
                {labelText} {f.required && <span className="text-destructive">*</span>}
              </Label>
            </div>
            {help && <p className="text-xs text-muted-foreground">{help}</p>}
            {errors[f.key] && <p className="text-xs text-destructive">{errors[f.key]}</p>}
          </div>
        );
      case "photo":
        control = (
          <>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(e, f.key)} />
            {value ? (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
                <img src={value} alt={t("Uploaded photo", "Sawirka la geliyay")} className="h-16 w-16 rounded-md object-cover border border-border" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{t("Photo uploaded", "Sawirka waa la geliyay")}</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => update(f.key, "")}>
                  <X className="h-4 w-4 mr-1" />
                  {t("Remove", "Tirtir")}
                </Button>
              </div>
            ) : (
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="w-full md:w-auto">
                {uploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                {uploading ? t("Uploading…", "Waa la gelinayaa…") : t("Upload photo (max 5MB)", "Geli sawir (ugu badnaan 5MB)")}
              </Button>
            )}
          </>
        );
        break;
      case "number":
        control = (
          <Input
            id={id}
            type="number"
            min={f.key === "age" ? 18 : undefined}
            max={f.key === "age" ? 35 : undefined}
            value={value ?? ""}
            placeholder={placeholder}
            autoComplete={autoCompleteAttr}
            onChange={(e) => update(f.key, e.target.value)}
          />
        );
        break;
      default:
        control = (
          <Input
            id={id}
            type={f.type === "email" ? "email" : f.type === "tel" ? "tel" : "text"}
            value={value ?? ""}
            placeholder={placeholder}
            autoComplete={autoCompleteAttr}
            onChange={(e) => update(f.key, e.target.value)}
          />
        );
    }

    return (
      <div key={f.key} className={`space-y-1.5 ${fullWidth ? "md:col-span-2" : ""}`}>
        <Label htmlFor={id}>
          {labelText} {f.required && <span className="text-destructive">*</span>}
        </Label>
        {control}
        {help && <p className="text-xs text-muted-foreground">{help}</p>}
        {errors[f.key] && <p className="text-xs text-destructive">{errors[f.key]}</p>}
      </div>
    );
  };

  return (
    <AnimatePresence mode="wait">
      {done ? (
        <motion.div
          key="success"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="w-full max-w-md rounded-2xl border border-border bg-background shadow-2xl p-8 text-center"
          >
            <div className="inline-flex h-16 w-16 rounded-full bg-primary/10 text-primary items-center justify-center mb-4">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="text-2xl font-bold mb-2">{t(formSettings.success_title, formSettings.success_title_so)}</h3>
            <p className="text-muted-foreground mb-5">{t(formSettings.success_message, formSettings.success_message_so)}</p>
            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("Redirecting…", "Waa lagu wareejinayaa…")}
            </p>
            <div className="mt-5">
              <Button onClick={() => navigate("/ambassadors")} className="w-full sm:w-auto">
                {t("Go to Ambassadors", "Aad Safiirrada")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          ref={formTopRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onSubmit={handleSubmit}
          autoComplete="on"
          className="space-y-5 text-left scroll-mt-24 relative"
        >
          {/* Cancel / reset control — top-right */}
          <button
            type="button"
            onClick={handleCancelClick}
            disabled={submitting || uploading}
            aria-label={t("Cancel and clear form", "Jooji oo nadiifi foomka")}
            title={t("Clear form", "Nadiifi foomka")}
            className="absolute top-0 right-0 z-30 inline-flex items-center justify-center h-9 w-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/60 hover:rotate-90 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none"
          >
            <X className="h-5 w-5" />
          </button>

          {(formSettings.title || formSettings.subtitle) && (
            <div className="space-y-2 mb-2 pr-12">
              {formSettings.title && (
                <h2 className="text-2xl font-bold">{t(formSettings.title, formSettings.title_so)}</h2>
              )}
              {formSettings.subtitle && (
                <p className="text-muted-foreground">{t(formSettings.subtitle, formSettings.subtitle_so)}</p>
              )}
            </div>
          )}

          {/* Sticky progress + step/section nav */}
          {sectionedFields.length > 0 && (
            <div className="sticky top-16 z-20 -mx-4 px-4 py-3 bg-background/85 backdrop-blur-md border-b border-border">
              {isWizard ? (
                <>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t("Step", "Tallaabo")} {currentPage + 1} {t("of", "ka mid ah")} {pages.length}
                    </span>
                    <span className="text-xs font-semibold text-foreground">
                      {Math.round(((currentPage + 1) / pages.length) * 100)}%
                    </span>
                  </div>
                  <Progress value={((currentPage + 1) / pages.length) * 100} className="h-1.5" />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t("Progress", "Horumar")}
                    </span>
                    <span className="text-xs font-semibold text-foreground">{progressPct}%</span>
                  </div>
                  <Progress value={progressPct} className="h-1.5 mb-3" />
                  <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-1 px-1">
                    {sectionedFields.map((s, idx) => {
                      const active = activeSection ? activeSection === s.id : idx === 0;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => scrollToSection(s.id)}
                          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                            active
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-muted/40 text-muted-foreground border-border hover:bg-muted"
                          }`}
                        >
                          {idx + 1}. {t(s.en, s.so)}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={`page-${currentPage}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              {sectionedFields.map((sec) => (
                <section
                  key={sec.id}
                  id={`section-${sec.id}`}
                  data-section-id={sec.id}
                  className="scroll-mt-40 space-y-4 pt-2"
                >
                  <div className="space-y-2 border-b border-border/60 pb-3">
                    <h3 className="text-lg font-bold tracking-tight">{t(sec.en, sec.so)}</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {sec.items.map(renderField)}
                  </div>
                </section>
              ))}
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div>
              {isWizard && currentPage > 0 && (
                <Button type="button" variant="outline" size="lg" onClick={goBack} disabled={submitting}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {t("Back", "Dib u noqo")}
                </Button>
              )}
            </div>
            <div>
              {isWizard && !isLastPage ? (
                <Button type="button" size="lg" onClick={goNext} disabled={uploading}>
                  {t("Next", "Xiga")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" size="lg" disabled={submitting || uploading} className="w-full md:w-auto">
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("Submitting…", "Waa la gudbinayaa…")}
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      {t(formSettings.submit_label, formSettings.submit_label_so)}
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </motion.form>
      )}
      <AlertDialog open={confirmCancelOpen} onOpenChange={setConfirmCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("Are you sure you want to cancel?", "Ma hubtaa inaad rabto inaad joojiso?")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "All entered data will be lost.",
                "Dhammaan xogtii la geliyay way lumi doontaa.",
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("Continue Editing", "Sii wad wax ka beddelka")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                resetForm();
                setConfirmCancelOpen(false);
                toast.success(t("Form cleared", "Foomka waa la nadiifiyay"));
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              {t("Yes, Clear Form", "Haa, Nadiifi Foomka")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AnimatePresence>
  );
}

