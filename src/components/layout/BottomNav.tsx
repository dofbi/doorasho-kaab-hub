import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { Home, GraduationCap, Vote, Newspaper, AlertTriangle, Search, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { useHeaderSettings, type NavLink } from "@/hooks/useSiteSettings";
import { useHaptic } from "@/hooks/useHaptic";

// Icon mapping for navigation items
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  "/": Home,
  "/learn": GraduationCap,
  "/voter-guide": Vote,
  "/updates": Newspaper,
  "/report": AlertTriangle,
  "/track": Search,
  "/resources": FileText,
};

// Default navigation for fallback
const defaultNavLinks: NavLink[] = [
  { key: "nav.home", label: "Home", label_so: "Bogga Hore", href: "/", visible: true, sort_order: 0 },
  { key: "nav.learn", label: "Learn", label_so: "Baro", href: "/learn", visible: true, sort_order: 1 },
  { key: "nav.voterGuide", label: "Voter Guide", label_so: "Hagaha", href: "/voter-guide", visible: true, sort_order: 2 },
  { key: "nav.updates", label: "Updates", label_so: "Wararka", href: "/updates", visible: true, sort_order: 3 },
  { key: "nav.report", label: "Report", label_so: "Warbixin", href: "/report", visible: true, sort_order: 4 },
];

export function BottomNav() {
  const location = useLocation();
  const { language } = useLanguage();
  const { data: headerSettings } = useHeaderSettings();
  const { trigger: haptic } = useHaptic();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const THRESHOLD = 8;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const delta = currentY - lastY;
        if (currentY < 80) {
          setHidden(false);
        } else if (delta > THRESHOLD) {
          setHidden(true);
        } else if (delta < -THRESHOLD) {
          setHidden(false);
        }
        lastY = currentY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Get navigation links - limit to 5 for bottom nav
  const allNavLinks = headerSettings?.nav_links?.filter(link => link.visible)?.sort((a, b) => a.sort_order - b.sort_order) || defaultNavLinks;
  const navLinks = allNavLinks.slice(0, 5);

  const getNavLabel = (link: NavLink) => {
    if (language === "so") {
      return link.label_so || link.label;
    }
    return link.label;
  };

  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 lg:hidden px-4 pb-4 safe-area-pb transition-transform duration-300 ease-out",
        hidden ? "translate-y-[calc(100%+1rem)]" : "translate-y-0"
      )}
    >
      <div className="mx-auto max-w-md rounded-2xl bg-background border border-border shadow-lg flex items-center justify-around h-16 px-3">
        {navLinks.map((link) => {
          const Icon = iconMap[link.href] || Home;
          const isActive = location.pathname === link.href;

          return (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => haptic("selection")}
              className={cn(
                "transition-all duration-200 active:scale-95",
                isActive
                  ? "flex items-center gap-2 px-3 py-2 rounded-xl bg-secondary"
                  : "flex items-center justify-center p-2 text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className={cn("h-5 w-5 shrink-0", isActive && "text-primary")} />
              {isActive && (
                <span className="text-xs font-semibold text-foreground truncate">
                  {getNavLabel(link)}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
