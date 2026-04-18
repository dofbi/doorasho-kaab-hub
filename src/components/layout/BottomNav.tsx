import { Link, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Home, GraduationCap, Vote, Newspaper, AlertTriangle, Search, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { useHeaderSettings, type NavLink } from "@/hooks/useSiteSettings";
import { useHaptic } from "@/hooks/useHaptic";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  "/": Home,
  "/learn": GraduationCap,
  "/voter-guide": Vote,
  "/updates": Newspaper,
  "/report": AlertTriangle,
  "/track": Search,
  "/resources": FileText,
};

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
  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollY.current;
      if (y < 80) {
        setHidden(false);
      } else if (delta > 6) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }
      lastScrollY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const allNavLinks = headerSettings?.nav_links?.filter(link => link.visible)?.sort((a, b) => a.sort_order - b.sort_order) || defaultNavLinks;
  const navLinks = allNavLinks.slice(0, 5);

  const getNavLabel = (link: NavLink) => {
    if (language === "so") return link.label_so || link.label;
    return link.label;
  };

  return (
    <nav
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      className={cn(
        "fixed bottom-4 left-4 right-4 z-50 lg:hidden bg-card border border-border rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] transition-transform duration-300 ease-out",
        hidden ? "translate-y-[150%]" : "translate-y-0"
      )}
    >
      <div className="flex items-stretch justify-around h-16 px-2 max-w-lg mx-auto">
        {navLinks.map((link) => {
          const Icon = iconMap[link.href] || Home;
          const isActive = location.pathname === link.href;

          return (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => haptic("selection")}
              className={cn(
                "relative flex flex-col items-center justify-center flex-1 gap-1 px-1 transition-colors duration-200 active:scale-95",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div
                className={cn(
                  "flex items-center justify-center rounded-xl transition-all duration-200",
                  isActive ? "bg-primary/10 px-4 py-1" : "px-2 py-1"
                )}
              >
                <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5]")} />
              </div>
              <span
                className={cn(
                  "text-[10px] leading-none truncate max-w-full",
                  isActive ? "font-semibold" : "font-medium"
                )}
              >
                {getNavLabel(link)}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
