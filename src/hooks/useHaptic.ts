import { useCallback } from "react";

type HapticPattern = "light" | "medium" | "heavy" | "success" | "error" | "selection";

const hapticPatterns: Record<HapticPattern, number | number[]> = {
  light: 10,
  medium: 25,
  heavy: 50,
  success: [10, 50, 10],
  error: [50, 100, 50],
  selection: 5,
};

export function useHaptic() {
  const trigger = useCallback((pattern: HapticPattern = "light") => {
    // Check if vibration API is supported
    if (!navigator.vibrate) {
      return false;
    }

    try {
      const vibrationPattern = hapticPatterns[pattern];
      navigator.vibrate(vibrationPattern);
      return true;
    } catch (error) {
      console.warn("Haptic feedback failed:", error);
      return false;
    }
  }, []);

  const isSupported = typeof navigator !== "undefined" && "vibrate" in navigator;

  return { trigger, isSupported };
}

// Standalone function for use outside React components
export function triggerHaptic(pattern: HapticPattern = "light") {
  if (!navigator.vibrate) return false;
  
  try {
    navigator.vibrate(hapticPatterns[pattern]);
    return true;
  } catch {
    return false;
  }
}
