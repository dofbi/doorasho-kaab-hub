import { Link, useLocation } from "react-router-dom";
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
    <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden px-4 pb-4 safe-area-pb pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-md bg-card rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-border/40 px-2 py-2 flex items-center justify-around gap-1">
        {navLinks.map((link) => {
          const Icon = iconMap[link.href] || Home;
          const isActive = location.pathname === link.href;

          return (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => haptic("selection")}
              className={cn(
                "flex flex-col items-center justify-center flex-1 rounded-2xl px-2 py-2 transition-all duration-200 active:scale-95",
                isActive
                  ? "bg-secondary text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5 mb-1" strokeWidth={2} />
              <span className={cn(
                "text-[10px] truncate max-w-full",
                isActive ? "font-semibold" : "font-medium"
              )}>
                {getNavLabel(link)}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
