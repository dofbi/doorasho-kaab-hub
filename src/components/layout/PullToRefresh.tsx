import { ReactNode, useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { triggerHaptic } from "@/hooks/useHaptic";

interface PullToRefreshProps {
  children: ReactNode;
  onRefresh?: () => void | Promise<void>;
  threshold?: number;
}

export function PullToRefresh({
  children,
  onRefresh,
  threshold = 70,
}: PullToRefreshProps) {
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef<number | null>(null);
  const tracking = useRef(false);

  useEffect(() => {
    const isMobile = () => window.matchMedia("(max-width: 1023px)").matches;

    const onTouchStart = (e: TouchEvent) => {
      if (!isMobile() || refreshing) return;
      if (window.scrollY > 0) return;
      startY.current = e.touches[0].clientY;
      tracking.current = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!tracking.current || startY.current === null || refreshing) return;
      if (window.scrollY > 0) {
        tracking.current = false;
        setPullDistance(0);
        return;
      }
      const delta = e.touches[0].clientY - startY.current;
      if (delta > 0) {
        // Rubber-band easing
        const eased = delta * 0.5;
        setPullDistance(eased);
        if (e.cancelable) e.preventDefault();
      } else {
        setPullDistance(0);
      }
    };

    const onTouchEnd = async () => {
      if (!tracking.current) return;
      tracking.current = false;
      startY.current = null;

      if (pullDistance >= threshold && !refreshing) {
        setRefreshing(true);
        triggerHaptic("success");
        try {
          if (onRefresh) {
            await onRefresh();
            setRefreshing(false);
            setPullDistance(0);
          } else {
            // Brief delay so spinner is visible before reload
            setTimeout(() => window.location.reload(), 250);
          }
        } catch {
          setRefreshing(false);
          setPullDistance(0);
        }
      } else {
        setPullDistance(0);
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [pullDistance, refreshing, onRefresh, threshold]);

  const visible = pullDistance > 4 || refreshing;
  const progress = Math.min(pullDistance / threshold, 1);
  const translateY = refreshing ? 60 : Math.min(pullDistance, 80);
  const rotation = refreshing ? 0 : pullDistance * 4;
  const opacity = refreshing ? 1 : progress;
  const scale = refreshing ? 1 : 0.6 + progress * 0.4;

  return (
    <>
      <div
        aria-hidden={!visible}
        className={cn(
          "lg:hidden pointer-events-none fixed left-1/2 top-0 z-[60] -translate-x-1/2",
          "flex items-center justify-center"
        )}
        style={{
          transform: `translate(-50%, ${translateY - 40}px)`,
          opacity,
          transition: tracking.current
            ? "none"
            : "transform 250ms ease-out, opacity 200ms ease-out",
        }}
      >
        <div
          className="h-10 w-10 rounded-full bg-card shadow-lg border border-border flex items-center justify-center"
          style={{ transform: `scale(${scale})` }}
        >
          <RefreshCw
            className={cn(
              "h-5 w-5 text-primary",
              refreshing && "animate-spin"
            )}
            style={{
              transform: refreshing ? undefined : `rotate(${rotation}deg)`,
            }}
          />
        </div>
      </div>
      {children}
    </>
  );
}
