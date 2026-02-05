import { useState, useEffect, useCallback, useRef } from "react";

const STORAGE_KEY = "admin-notification-preferences";

interface NotificationPreferences {
  soundEnabled: boolean;
  browserEnabled: boolean;
}

const defaultPreferences: NotificationPreferences = {
  soundEnabled: true,
  browserEnabled: true,
};

export function useNotificationPreferences() {
  const [preferences, setPreferences] = useState<NotificationPreferences>(() => {
    if (typeof window === "undefined") return defaultPreferences;
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return { ...defaultPreferences, ...JSON.parse(stored) };
      }
    } catch {
      // Ignore parsing errors
    }
    return defaultPreferences;
  });

  const [browserPermission, setBrowserPermission] = useState<NotificationPermission>(
    typeof window !== "undefined" && "Notification" in window 
      ? Notification.permission 
      : "default"
  );

  // Persist preferences to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage errors
    }
  }, [preferences]);

  const requestBrowserPermission = useCallback(async () => {
    if (!("Notification" in window)) {
      return "denied" as NotificationPermission;
    }

    const permission = await Notification.requestPermission();
    setBrowserPermission(permission);
    return permission;
  }, []);

  const updatePreference = useCallback(
    <K extends keyof NotificationPreferences>(
      key: K,
      value: NotificationPreferences[K]
    ) => {
      setPreferences((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const toggleSound = useCallback(() => {
    setPreferences((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const toggleBrowser = useCallback(async () => {
    if (!preferences.browserEnabled && browserPermission === "default") {
      await requestBrowserPermission();
    }
    setPreferences((prev) => ({ ...prev, browserEnabled: !prev.browserEnabled }));
  }, [preferences.browserEnabled, browserPermission, requestBrowserPermission]);

  return {
    preferences,
    browserPermission,
    requestBrowserPermission,
    updatePreference,
    toggleSound,
    toggleBrowser,
  };
}

// Hook to play notification sound
export function useNotificationSound() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playSound = useCallback(() => {
    try {
      // Create audio element if it doesn't exist
      if (!audioRef.current) {
        audioRef.current = new Audio();
        // Use a simple notification sound (base64 encoded short beep)
        audioRef.current.src = "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdX2Dhot9aWVveIWNjYJ2aGZze4SLi4N4bWhwfIWMi4J3bGhwfIWMjIF2a2ZwfIWMjIJ2a2dxfYaMjIF2a2hwfYaLi4F1amhxfYaMi4F2a2hxfYaMi4F2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaLi4F2a2hwfYaLi4F2a2hwfYaLi4F2a2hwfYaMi4F2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF1amhwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjIF2a2hwfYaMjA==";
      }
      
      audioRef.current.currentTime = 0;
      audioRef.current.volume = 0.5;
      audioRef.current.play().catch(() => {
        // Ignore autoplay errors
      });
    } catch {
      // Ignore audio errors
    }
  }, []);

  return { playSound };
}

// Hook to show browser notification
export function useBrowserNotification() {
  const showNotification = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (!("Notification" in window)) return;
      if (Notification.permission !== "granted") return;

      try {
        const notification = new Notification(title, {
          icon: "/images/site_logo.png",
          badge: "/images/site_logo.png",
          ...options,
        });

        // Auto close after 5 seconds
        setTimeout(() => notification.close(), 5000);

        return notification;
      } catch {
        // Ignore notification errors (e.g., in service worker contexts)
      }
    },
    []
  );

  return { showNotification };
}
