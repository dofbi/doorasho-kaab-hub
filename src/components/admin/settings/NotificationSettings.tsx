import { Bell, Volume2, BellRing } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNotificationPreferences, useNotificationSound, useBrowserNotification } from "@/hooks/useNotificationPreferences";
import { toast } from "@/hooks/use-toast";

export function NotificationSettings() {
  const {
    preferences,
    browserPermission,
    requestBrowserPermission,
    toggleSound,
    toggleBrowser,
  } = useNotificationPreferences();
  
  const { playSound } = useNotificationSound();
  const { showNotification } = useBrowserNotification();

  const handleTestSound = () => {
    playSound();
    toast({ title: "Test sound played" });
  };

  const handleTestBrowser = async () => {
    if (browserPermission === "default") {
      const permission = await requestBrowserPermission();
      if (permission !== "granted") {
        toast({ 
          title: "Permission denied", 
          description: "Please allow notifications in your browser settings",
          variant: "destructive" 
        });
        return;
      }
    }
    
    if (browserPermission === "denied") {
      toast({ 
        title: "Notifications blocked", 
        description: "Please enable notifications in your browser settings",
        variant: "destructive" 
      });
      return;
    }

    showNotification("Test Notification", {
      body: "This is a test browser notification",
      tag: "test-notification",
    });
    toast({ title: "Browser notification sent" });
  };

  const handleBrowserToggle = async () => {
    if (!preferences.browserEnabled && browserPermission === "default") {
      const permission = await requestBrowserPermission();
      if (permission !== "granted") {
        toast({ 
          title: "Permission required", 
          description: "Please allow notifications to enable this feature",
          variant: "destructive" 
        });
        return;
      }
    }
    toggleBrowser();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notification Preferences
        </CardTitle>
        <CardDescription>
          Configure how you receive alerts for new incidents
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Sound Notifications */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Volume2 className="h-5 w-5 text-muted-foreground" />
            <div className="space-y-0.5">
              <Label htmlFor="sound-toggle" className="text-base cursor-pointer">
                Sound Alerts
              </Label>
              <p className="text-sm text-muted-foreground">
                Play a sound when new incidents are reported
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleTestSound}
              className="text-xs"
            >
              Test
            </Button>
            <Switch
              id="sound-toggle"
              checked={preferences.soundEnabled}
              onCheckedChange={toggleSound}
            />
          </div>
        </div>

        {/* Browser Notifications */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BellRing className="h-5 w-5 text-muted-foreground" />
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Label htmlFor="browser-toggle" className="text-base cursor-pointer">
                  Browser Notifications
                </Label>
                {browserPermission === "denied" && (
                  <Badge variant="destructive" className="text-xs">
                    Blocked
                  </Badge>
                )}
                {browserPermission === "default" && (
                  <Badge variant="secondary" className="text-xs">
                    Not enabled
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                Show desktop notifications for new incidents
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleTestBrowser}
              className="text-xs"
              disabled={browserPermission === "denied"}
            >
              Test
            </Button>
            <Switch
              id="browser-toggle"
              checked={preferences.browserEnabled && browserPermission === "granted"}
              onCheckedChange={handleBrowserToggle}
              disabled={browserPermission === "denied"}
            />
          </div>
        </div>

        {browserPermission === "denied" && (
          <p className="text-sm text-destructive">
            Browser notifications are blocked. Please update your browser settings to enable them.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
