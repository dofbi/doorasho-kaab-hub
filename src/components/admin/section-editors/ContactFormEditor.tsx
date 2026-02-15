import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ContactFormEditorProps {
  phone?: string;
  onPhoneChange: (value: string) => void;
  email?: string;
  onEmailChange: (value: string) => void;
  address?: string;
  onAddressChange: (value: string) => void;
  addressSo?: string;
  onAddressSoChange: (value: string) => void;
  hours?: string;
  onHoursChange: (value: string) => void;
  hoursSo?: string;
  onHoursSoChange: (value: string) => void;
  notificationEmail?: string;
  onNotificationEmailChange: (value: string) => void;
  buttonText?: string;
  onButtonTextChange: (value: string) => void;
  buttonTextSo?: string;
  onButtonTextSoChange: (value: string) => void;
}

export function ContactFormEditor({
  phone, onPhoneChange,
  email, onEmailChange,
  address, onAddressChange,
  addressSo, onAddressSoChange,
  hours, onHoursChange,
  hoursSo, onHoursSoChange,
  notificationEmail, onNotificationEmailChange,
  buttonText, onButtonTextChange,
  buttonTextSo, onButtonTextSoChange,
}: ContactFormEditorProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Configure the contact info cards shown alongside the form.</p>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Phone</Label>
          <Input value={phone || ""} onChange={(e) => onPhoneChange(e.target.value)} placeholder="+252 XX XXX XXXX" />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input type="email" value={email || ""} onChange={(e) => onEmailChange(e.target.value)} placeholder="info@example.com" />
        </div>
      </div>

      <Tabs defaultValue="english" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
          <TabsTrigger value="english">English</TabsTrigger>
          <TabsTrigger value="somali">Somali</TabsTrigger>
        </TabsList>
        <TabsContent value="english" className="space-y-3 mt-3">
          <div className="space-y-2">
            <Label>Address</Label>
            <Input value={address || ""} onChange={(e) => onAddressChange(e.target.value)} placeholder="Mogadishu, Somalia" />
          </div>
          <div className="space-y-2">
            <Label>Working Hours</Label>
            <Input value={hours || ""} onChange={(e) => onHoursChange(e.target.value)} placeholder="Mon-Fri: 9AM-5PM" />
          </div>
          <div className="space-y-2">
            <Label>Submit Button Text</Label>
            <Input value={buttonText || ""} onChange={(e) => onButtonTextChange(e.target.value)} placeholder="Send Message" />
          </div>
        </TabsContent>
        <TabsContent value="somali" className="space-y-3 mt-3">
          <div className="space-y-2">
            <Label>Address (Somali)</Label>
            <Input value={addressSo || ""} onChange={(e) => onAddressSoChange(e.target.value)} placeholder="Muqdisho, Soomaaliya" />
          </div>
          <div className="space-y-2">
            <Label>Working Hours (Somali)</Label>
            <Input value={hoursSo || ""} onChange={(e) => onHoursSoChange(e.target.value)} placeholder="Isniinta-Jimcaha: 9AM-5PM" />
          </div>
          <div className="space-y-2">
            <Label>Submit Button Text (Somali)</Label>
            <Input value={buttonTextSo || ""} onChange={(e) => onButtonTextSoChange(e.target.value)} placeholder="Dir Fariin" />
          </div>
        </TabsContent>
      </Tabs>

      <div className="space-y-2">
        <Label>Notification Email (optional)</Label>
        <Input value={notificationEmail || ""} onChange={(e) => onNotificationEmailChange(e.target.value)} placeholder="admin@example.com" />
        <p className="text-xs text-muted-foreground">Email to notify when a new submission is received.</p>
      </div>
    </div>
  );
}
