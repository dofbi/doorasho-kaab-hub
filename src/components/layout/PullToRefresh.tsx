import { ReactNode, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { useHaptic } from "@/hooks/useHaptic";

interface PullToRefreshProps {
  children: ReactNode;
}

const THRESHOLD = 70;
const MAX_PULL = 120;

export function PullToRefresh({ children }: PullToRefreshProps) {
  const isMobile = useIsMobile();
  const haptic = useHaptic();
  const queryClient = useQueryClient();
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef<number | null>(null);
  const tracking = useRef(false);
  const triggeredHaptic = useRef(false);

  useEffect(() => {
    if (!isMobile) return;

    const onTouchStart = (e: TouchEvent) => {
      if (refreshing) return;
      if (window.scrollY > 0) return;
      startY.current = e.touches[0].clientY;
      tracking.current = true;
      triggeredHaptic.current = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!tracking.current || startY.current == null || refreshing) return;
      const delta = e.touches[0].clientY - startY.current;
      if (delta <= 0) {
        setPull(0);
        return;
      }
      // rubber-band
      const distance = Math.min(delta * 0.5, MAX_PULL);
      setPull(distance);

      if (distance > 10 && e.cancelable) {
        e.preventDefault();
      }

      if (distance >= THRESHOLD && !triggeredHaptic.current) {
        triggeredHaptic.current = true;
        haptic.trigger("medium");
      }
    };

    const onTouchEnd = () => {
      if (!tracking.current) return;
      tracking.current = false;
      startY.current = null;

      if (pull >= THRESHOLD && !refreshing) {
        setRefreshing(true);
        setPull(60);
        (async () => {
          try {
            await queryClient.refetchQueries({ type: "active" });
          } catch {
            // ignore — still hide indicator
          } finally {
            haptic.trigger("light");
            setRefreshing(false);
            setPull(0);
            triggeredHaptic.current = false;
          }
        })();
      } else {
        setPull(0);
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [isMobile, pull, refreshing, haptic, queryClient]);

  if (!isMobile) return <>{children}</>;

  const progress = Math.min(pull / THRESHOLD, 1);
  const visible = pull > 0 || refreshing;

  return (
    <>
      <div
        aria-hidden={!visible}
        className={cn(
          "fixed left-1/2 -translate-x-1/2 z-[60] pointer-events-none",
          "flex items-center justify-center",
          "h-10 w-10 rounded-full bg-background border border-border shadow-lg",
          "transition-opacity",
          visible ? "opacity-100" : "opacity-0"
        )}
        style={{
          top: `${Math.max(8, pull - 24)}px`,
          transform: `translateX(-50%) scale(${0.6 + progress * 0.4})`,
          transition: tracking.current ? "none" : "top 250ms ease, transform 250ms ease, opacity 200ms ease",
        }}
      >
        <Loader2
          className={cn(
            "h-5 w-5 text-primary",
            refreshing && "animate-spin"
          )}
          style={
            refreshing
              ? undefined
              : { transform: `rotate(${progress * 270}deg)`, transition: tracking.current ? "none" : "transform 200ms ease" }
          }
        />
      </div>
      <div
        style={{
          transform: pull > 0 || refreshing ? `translateY(${pull}px)` : undefined,
          transition: tracking.current ? "none" : "transform 250ms ease",
        }}
      >
        {children}
      </div>
    </>
  );
}
