import { useRef, useState } from "react";
import { z } from "zod";
import { Loader2, Send, CheckCircle2, Upload, X, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";

const schema = z.object({
  full_name: z.string().trim().min(2, "Name is too short").max(100),
  email: z.string().trim().email("Invalid email").max(255),
  phone: z.string().trim().min(6, "Phone is too short").max(30),
  age: z.coerce.number().int().min(18, "Must be 18+").max(35, "Must be 35 or younger"),
  city: z.string().trim().min(2).max(100),
  region: z.string().trim().max(100).optional().or(z.literal("")),
  education: z.string().trim().max(150).optional().or(z.literal("")),
  occupation: z.string().trim().max(150).optional().or(z.literal("")),
  motivation: z.string().trim().min(20, "Please write at least 20 characters").max(2000),
  experience: z.string().trim().max(2000).optional().or(z.literal("")),
  social_media: z.string().trim().max(255).optional().or(z.literal("")),
  availability: z.string().trim().max(100).optional().or(z.literal("")),
  photo_url: z.string().trim().max(500).optional().or(z.literal("")),
});

type FormState = {
  full_name: string;
  email: string;
  phone: string;
  age: string;
  city: string;
  region: string;
  education: string;
  occupation: string;
  motivation: string;
  experience: string;
  social_media: string;
  availability: string;
  photo_url: string;
};

const initial: FormState = {
  full_name: "",
  email: "",
  phone: "",
  age: "",
  city: "",
  region: "",
  education: "",
  occupation: "",
  motivation: "",
  experience: "",
  social_media: "",
  availability: "",
  photo_url: "",
};

export function AmbassadorApplicationForm() {
  const { language } = useLanguage();
  const isSo = language === "so";
  const t = (en: string, so: string) => (isSo ? so : en);

  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [done, setDone] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      update("photo_url", data.publicUrl);
      toast.success(t("Photo uploaded", "Sawirka waa la geliyay"));
    } catch (err: any) {
      toast.error(err?.message || t("Upload failed", "Geliddu way fashilantay"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const update = (k: keyof FormState, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      const { error } = await supabase.from("ambassador_applications").insert({
        full_name: parsed.data.full_name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        age: parsed.data.age,
        city: parsed.data.city,
        region: parsed.data.region || null,
        education: parsed.data.education || null,
        occupation: parsed.data.occupation || null,
        motivation: parsed.data.motivation,
        experience: parsed.data.experience || null,
        social_media: parsed.data.social_media || null,
        availability: parsed.data.availability || null,
        photo_url: parsed.data.photo_url || null,
      });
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
          {t("Thank you for applying!", "Mahadsanid codsigaaga!")}
        </h3>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          {t(
            "We've received your application. Our team will review it and contact you soon.",
            "Waan helnay codsigaaga. Kooxdayadu way dib u eegi doontaa oo ay ku soo xiriiri doontaa dhowaan."
          )}
        </p>
        <Button variant="outline" onClick={() => setDone(false)}>
          {t("Submit another application", "Gudbi codsi kale")}
        </Button>
      </div>
    );
  }

  const Field = ({
    name,
    label,
    label_so,
    required,
    children,
  }: {
    name: keyof FormState;
    label: string;
    label_so: string;
    required?: boolean;
    children: React.ReactNode;
  }) => (
    <div className="space-y-1.5">
      <Label htmlFor={name}>
        {t(label, label_so)} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {errors[name] && <p className="text-xs text-destructive">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Field name="full_name" label="Full Name" label_so="Magaca Buuxa" required>
          <Input id="full_name" value={form.full_name} onChange={(e) => update("full_name", e.target.value)} />
        </Field>
        <Field name="email" label="Email" label_so="Iimaylka" required>
          <Input id="email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
        </Field>
        <Field name="phone" label="Phone" label_so="Taleefanka" required>
          <Input id="phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
        </Field>
        <Field name="age" label="Age (18–35)" label_so="Da'da (18–35)" required>
          <Input id="age" type="number" min={18} max={35} value={form.age} onChange={(e) => update("age", e.target.value)} />
        </Field>
        <Field name="city" label="City" label_so="Magaalada" required>
          <Input id="city" value={form.city} onChange={(e) => update("city", e.target.value)} />
        </Field>
        <Field name="region" label="Region / State" label_so="Gobolka">
          <Input id="region" value={form.region} onChange={(e) => update("region", e.target.value)} />
        </Field>
        <Field name="education" label="Education Level" label_so="Heerka Waxbarasho">
          <Input id="education" value={form.education} onChange={(e) => update("education", e.target.value)} placeholder={t("e.g. University, Secondary…", "tus. Jaamacad, Sare…")} />
        </Field>
        <Field name="occupation" label="Occupation" label_so="Shaqada">
          <Input id="occupation" value={form.occupation} onChange={(e) => update("occupation", e.target.value)} />
        </Field>
        <Field name="availability" label="Weekly Availability" label_so="Wakhtiga Aad Heli Karto Toddobaadkii">
          <Select value={form.availability} onValueChange={(v) => update("availability", v)}>
            <SelectTrigger id="availability">
              <SelectValue placeholder={t("Select hours", "Dooro saacadaha")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1-5 hours">{t("1–5 hours", "1–5 saacadood")}</SelectItem>
              <SelectItem value="5-10 hours">{t("5–10 hours", "5–10 saacadood")}</SelectItem>
              <SelectItem value="10-20 hours">{t("10–20 hours", "10–20 saacadood")}</SelectItem>
              <SelectItem value="20+ hours">{t("20+ hours", "20+ saacadood")}</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field name="social_media" label="Social Media (optional)" label_so="Baraha Bulshada (ikhtiyaari)">
          <Input id="social_media" value={form.social_media} onChange={(e) => update("social_media", e.target.value)} placeholder="@username / link" />
        </Field>
      </div>

      <Field name="motivation" label="Why do you want to become an Ambassador?" label_so="Maxaad u rabtaa inaad noqoto Safiir?" required>
        <Textarea
          id="motivation"
          rows={5}
          value={form.motivation}
          onChange={(e) => update("motivation", e.target.value)}
          placeholder={t("Share your motivation…", "La wadaag dhiirrigelintaada…")}
        />
      </Field>

      <Field name="experience" label="Relevant experience (optional)" label_so="Khibradda la xiriirta (ikhtiyaari)">
        <Textarea
          id="experience"
          rows={4}
          value={form.experience}
          onChange={(e) => update("experience", e.target.value)}
          placeholder={t("Civic, volunteer, or community work…", "Shaqo madani, iskaa wax u qabso, ama bulsho…")}
        />
      </Field>

      <Field name="photo_url" label="Photo (optional)" label_so="Sawir (ikhtiyaari)">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handlePhotoUpload}
        />
        {form.photo_url ? (
          <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
            <img
              src={form.photo_url}
              alt={t("Uploaded photo", "Sawirka la geliyay")}
              className="h-16 w-16 rounded-md object-cover border border-border"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {t("Photo uploaded", "Sawirka waa la geliyay")}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {t("Click remove to change", "Riix tirtir si aad u beddesho")}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => update("photo_url", "")}
            >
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
      </Field>

      <Button type="submit" size="lg" disabled={submitting || uploading} className="w-full md:w-auto">
        {submitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t("Submitting…", "Waa la gudbinayaa…")}
          </>
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            {t("Submit Application", "Gudbi Codsiga")}
          </>
        )}
      </Button>
    </form>
  );
}
