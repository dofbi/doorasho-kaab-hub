import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ContactInfoEditorProps {
  email?: string;
  onEmailChange: (value: string) => void;
  phone?: string;
  onPhoneChange: (value: string) => void;
  address?: string;
  onAddressChange: (value: string) => void;
  addressSo?: string;
  onAddressSoChange: (value: string) => void;
  hours?: string;
  onHoursChange: (value: string) => void;
  hoursSo?: string;
  onHoursSoChange: (value: string) => void;
  website?: string;
  onWebsiteChange: (value: string) => void;
  mapEmbedUrl?: string;
  onMapEmbedUrlChange: (value: string) => void;
  layout?: 'side-by-side' | 'stacked';
  onLayoutChange?: (layout: 'side-by-side' | 'stacked') => void;
}

export function ContactInfoEditor({
  email,
  onEmailChange,
  phone,
  onPhoneChange,
  address,
  onAddressChange,
  addressSo,
  onAddressSoChange,
  hours,
  onHoursChange,
  hoursSo,
  onHoursSoChange,
  website,
  onWebsiteChange,
  mapEmbedUrl,
  onMapEmbedUrlChange,
  layout,
  onLayoutChange,
}: ContactInfoEditorProps) {
  return (
    <div className="space-y-4">
      {onLayoutChange && (
        <div className="space-y-2">
          <Label>Layout</Label>
          <Select value={layout || 'side-by-side'} onValueChange={(value) => onLayoutChange(value as 'side-by-side' | 'stacked')}>
            <SelectTrigger className="w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="side-by-side">Side by Side (with map)</SelectItem>
              <SelectItem value="stacked">Stacked</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Email</Label>
          <Input
            type="email"
            value={email || ""}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="contact@example.com"
          />
        </div>

        <div className="space-y-2">
          <Label>Phone</Label>
          <Input
            value={phone || ""}
            onChange={(e) => onPhoneChange(e.target.value)}
            placeholder="+1 (555) 000-0000"
          />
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
            <Textarea
              value={address || ""}
              onChange={(e) => onAddressChange(e.target.value)}
              placeholder="123 Main Street&#10;City, Country"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label>Business Hours</Label>
            <Input
              value={hours || ""}
              onChange={(e) => onHoursChange(e.target.value)}
              placeholder="Mon-Fri: 9am-5pm"
            />
          </div>
        </TabsContent>

        <TabsContent value="somali" className="space-y-3 mt-3">
          <div className="space-y-2">
            <Label>Address (Somali)</Label>
            <Textarea
              value={addressSo || ""}
              onChange={(e) => onAddressSoChange(e.target.value)}
              placeholder="123 Wadada Weyn&#10;Magaalo, Waddan"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label>Business Hours (Somali)</Label>
            <Input
              value={hoursSo || ""}
              onChange={(e) => onHoursSoChange(e.target.value)}
              placeholder="Isniinta-Jimcaha: 9am-5pm"
            />
          </div>
        </TabsContent>
      </Tabs>

      <div className="space-y-2">
        <Label>Website URL</Label>
        <Input
          value={website || ""}
          onChange={(e) => onWebsiteChange(e.target.value)}
          placeholder="https://example.com"
        />
      </div>

      <div className="space-y-2">
        <Label>Google Maps Embed URL</Label>
        <Input
          value={mapEmbedUrl || ""}
          onChange={(e) => onMapEmbedUrlChange(e.target.value)}
          placeholder="https://www.google.com/maps/embed?..."
        />
        <p className="text-xs text-muted-foreground">
          Go to Google Maps, click "Share", then "Embed a map" and copy the iframe src URL.
        </p>
      </div>
    </div>
  );
}
