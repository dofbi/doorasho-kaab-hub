import { useMemo, useRef, useState } from "react";
import { z } from "zod";
import { Loader2, Send, CheckCircle2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
        if (f.key === "age") s = (s as z.ZodNumber).int().min(18, "Must be 18+").max(35, "Must be 35 or younger");
        break;
      case "tel":
        s = z.string().trim().min(6, "Phone is too short").max(30);
        break;
      case "checkbox":
        s = z.boolean();
        break;
      case "textarea":
        s = z.string().trim().max(2000);
        if (f.key === "motivation") s = (s as z.ZodString).min(20, "Please write at least 20 characters");
        break;
      default:
        s = z.string().trim().max(500);
    }
    if (!f.required) {
      // make optional / allow empty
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

  const { data: pageSettings } = useAmbassadorsPageSettings();
  const formSettings = pageSettings?.application_form ?? DEFAULT_FORM;

  const fields = useMemo(
    () =>
      [...(formSettings.fields ?? [])]
        .filter((f) => f.visible)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    [formSettings.fields],
  );

  const initial = useMemo(() => {
    const o: Record<string, any> = {};
    for (const f of fields) o[f.key] = f.type === "checkbox" ? false : "";
    return o;
  }, [fields]);

  const [form, setForm] = useState<Record<string, any>>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [done, setDone] = useState(false);

  const update = (k: string, v: any) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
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
      toast.error(t("Please fix the errors in the form", "Fadlan saxi khaladaadka foomka"));
      return;
    }

    setSubmitting(true);
    try {
      const data = parsed.data as Record<string, any>;
      // Split system vs custom fields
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

      // Required system fields fall-back to ensure NOT NULL columns satisfied
      const insertRow: any = {
        full_name: row.full_name ?? "",
        email: row.email ?? "",
        phone: row.phone ?? "",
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
      if (error) throw error;
      setDone(true);
      setForm(initial);
      toast.success(t("Application submitted successfully!", "Codsiga si guul leh ayaa loo gudbiyay!"));
    } catch (err) {
      console.error(err);
      toast.error(t("Failed to submit application. Please try again.", "Gudbinta way fashilantay. Fadlan isku day mar kale."));
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex h-16 w-16 rounded-full bg-primary/10 text-primary items-center justify-center mb-4">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="text-2xl font-bold mb-2">
          {t(formSettings.success_title, formSettings.success_title_so)}
        </h3>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          {t(formSettings.success_message, formSettings.success_message_so)}
        </p>
        <Button variant="outline" onClick={() => setDone(false)}>
          {t("Submit another application", "Gudbi codsi kale")}
        </Button>
      </div>
    );
  }

  // Layout: textarea/photo span 2 cols; everything else half-width on md+
  const renderField = (f: ApplicationFormField) => {
    const id = f.key;
    const labelText = t(f.label, f.label_so);
    const placeholder = t(f.placeholder ?? "", f.placeholder_so ?? "");
    const help = t(f.help_text ?? "", f.help_text_so ?? "");
    const fullWidth = f.type === "textarea" || f.type === "photo" || f.type === "checkbox";
    const value = form[f.key];

    let control: React.ReactNode = null;
    switch (f.type) {
      case "textarea":
        control = (
          <Textarea
            id={id}
            rows={5}
            value={value ?? ""}
            placeholder={placeholder}
            onChange={(e) => update(f.key, e.target.value)}
          />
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
              <div key={opt.value} className="flex items-center gap-2">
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
        return (
          <div key={f.key} className="md:col-span-2 space-y-1.5">
            <div className="flex items-center gap-2">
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
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhotoUpload(e, f.key)}
            />
            {value ? (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
                <img
                  src={value}
                  alt={t("Uploaded photo", "Sawirka la geliyay")}
                  className="h-16 w-16 rounded-md object-cover border border-border"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {t("Photo uploaded", "Sawirka waa la geliyay")}
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => update(f.key, "")}>
                  <X className="h-4 w-4 mr-1" />
                  {t("Remove", "Tirtir")}
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full md:w-auto"
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4 mr-2" />
                )}
                {uploading
                  ? t("Uploading…", "Waa la gelinayaa…")
                  : t("Upload photo (max 5MB)", "Geli sawir (ugu badnaan 5MB)")}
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
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      {(formSettings.title || formSettings.subtitle) && (
        <div className="space-y-2 mb-2">
          {formSettings.title && (
            <h2 className="text-2xl font-bold">{t(formSettings.title, formSettings.title_so)}</h2>
          )}
          {formSettings.subtitle && (
            <p className="text-muted-foreground">{t(formSettings.subtitle, formSettings.subtitle_so)}</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {fields.map(renderField)}
      </div>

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
    </form>
  );
}
