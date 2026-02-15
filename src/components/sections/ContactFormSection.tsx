import { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ContactFormSectionSettings {
  phone?: string;
  email?: string;
  address?: string;
  address_so?: string;
  hours?: string;
  hours_so?: string;
  notification_email?: string;
  button_text?: string;
  button_text_so?: string;
}

interface ContactFormSectionProps {
  title: string | null;
  content: string | null;
  settings: ContactFormSectionSettings;
  pageId?: string;
}

export function ContactFormSection({ title, content, settings, pageId }: ContactFormSectionProps) {
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    message: "",
  });

  const address = language === "so" ? (settings.address_so || settings.address) : settings.address;
  const hours = language === "so" ? (settings.hours_so || settings.hours) : settings.hours;
  const buttonText = language === "so" 
    ? (settings.button_text_so || settings.button_text || "Dir Fariin") 
    : (settings.button_text || "Send Message");

  const contactCards = [
    { icon: Phone, label: language === "so" ? "Taleefan" : "Phone", value: settings.phone },
    { icon: Mail, label: language === "so" ? "Iimayl" : "Email", value: settings.email },
    { icon: MapPin, label: language === "so" ? "Cinwaan" : "Location", value: address },
    { icon: Clock, label: language === "so" ? "Saacadaha Shaqada" : "Working Hours", value: hours },
  ].filter((c) => c.value);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.first_name || !formData.email || !formData.message) {
      toast.error(language === "so" ? "Fadlan buuxi meelaha lagama maarmaanka ah" : "Please fill in the required fields");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from("contact_submissions").insert({
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        page_id: pageId || null,
      });
      if (error) throw error;
      toast.success(language === "so" ? "Fariintaada waa la diray!" : "Your message has been sent!");
      setFormData({ first_name: "", last_name: "", email: "", phone: "", message: "" });
    } catch {
      toast.error(language === "so" ? "Wax qalad ah ayaa dhacay" : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4">
        {title && <h2 className="text-3xl font-bold mb-4 text-center">{title}</h2>}
        {content && (
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">{content}</p>
        )}

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Contact Info Cards */}
          <div className="lg:col-span-2 space-y-4">
            {contactCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <Card key={index} className="border-0 shadow-sm">
                  <CardContent className="flex items-start gap-4 p-5">
                    <div className="flex-shrink-0 p-3 rounded-full bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                      <p className="font-medium mt-0.5">{card.value}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Contact Form */}
          <Card className="lg:col-span-3 border-0 shadow-sm">
            <CardContent className="p-6 md:p-8">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{language === "so" ? "Magaca Koowaad" : "First Name"} *</Label>
                    <Input
                      value={formData.first_name}
                      onChange={(e) => setFormData((p) => ({ ...p, first_name: e.target.value }))}
                      placeholder={language === "so" ? "Magacaaga" : "Your first name"}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{language === "so" ? "Magaca Labaad" : "Last Name"}</Label>
                    <Input
                      value={formData.last_name}
                      onChange={(e) => setFormData((p) => ({ ...p, last_name: e.target.value }))}
                      placeholder={language === "so" ? "Magacaaga labaad" : "Your last name"}
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{language === "so" ? "Iimayl" : "Email"} *</Label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                      placeholder={language === "so" ? "Iimayl" : "your@email.com"}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{language === "so" ? "Taleefan" : "Phone"}</Label>
                    <Input
                      value={formData.phone}
                      onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="+252 XX XXX XXXX"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{language === "so" ? "Fariintaada" : "Message"} *</Label>
                  <Textarea
                    value={formData.message}
                    onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                    placeholder={language === "so" ? "Qor fariintaada halkan..." : "Write your message here..."}
                    rows={5}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  {buttonText}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
