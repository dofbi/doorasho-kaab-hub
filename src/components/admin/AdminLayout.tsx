import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  ChevronDown,
  User,
  Users,
  Settings,
  Newspaper,
  MapPin,
  FolderTree,
  Tag,
  FileText,
  LayoutGrid,
  Palette,
  FormInput,
  MessageSquare,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useHeaderSettings } from "@/hooks/useSiteSettings";
import { useProfile } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NotificationBell } from "@/components/admin/NotificationBell";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";

interface AdminLayoutProps {
  children: React.ReactNode;
}

type AppRole = "admin" | "moderator" | "viewer" | "supervision";

interface NavItem {
  labelKey: string;
  href: string;
  icon: React.ElementType;
  roles: AppRole[];
}

const navItems: NavItem[] = [
  { labelKey: "admin.nav.dashboard", href: "/admin", icon: LayoutDashboard, roles: ["admin"] },
  { labelKey: "admin.nav.incidents", href: "/admin/incidents", icon: FileText, roles: ["admin", "moderator", "viewer", "supervision"] },
  { labelKey: "admin.nav.formBuilder", href: "/admin/form-builder", icon: FormInput, roles: ["admin"] },
  { labelKey: "admin.nav.content", href: "/admin/content", icon: Newspaper, roles: ["admin"] },
  { labelKey: "admin.nav.pages", href: "/admin/pages", icon: FileText, roles: ["admin"] },
  { labelKey: "admin.nav.widgets", href: "/admin/widgets", icon: LayoutGrid, roles: ["admin"] },
  { labelKey: "admin.nav.categories", href: "/admin/categories", icon: FolderTree, roles: ["admin"] },
  { labelKey: "admin.nav.tags", href: "/admin/tags", icon: Tag, roles: ["admin"] },
  { labelKey: "admin.nav.pollingStations", href: "/admin/polling-stations", icon: MapPin, roles: ["admin", "moderator"] },
  { labelKey: "admin.nav.contactSubmissions", href: "/admin/contact-submissions", icon: MessageSquare, roles: ["admin"] },
  { labelKey: "admin.nav.ambassadorApplications", href: "/admin/ambassador-applications", icon: Users, roles: ["admin"] },
  { labelKey: "admin.nav.siteSettings", href: "/admin/site-settings", icon: Palette, roles: ["admin"] },
  { labelKey: "admin.nav.team", href: "/admin/users", icon: Users, roles: ["admin", "moderator"] },
  { labelKey: "admin.nav.settings", href: "/admin/settings", icon: Settings, roles: ["admin", "moderator", "viewer", "supervision"] },
];

export function AdminLayout({ children }: AdminLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem("admin-sidebar-open") !== "false";
  });
  const { user, userRole, signOut } = useAuth();
  const { data: headerSettings } = useHeaderSettings();
  const { data: profile } = useProfile();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const roleLabel = userRole ? t(`admin.common.role.${userRole}`) : "";

  useEffect(() => {
    localStorage.setItem("admin-sidebar-open", String(desktopSidebarOpen));
  }, [desktopSidebarOpen]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/admin/login");
  };

  const getUserInitials = () => {
    if (profile?.full_name) {
      return profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-background border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          {headerSettings?.logo_url && (
            <img 
              src={headerSettings.logo_url} 
              alt="Doorasho Kaab" 
              className="h-8 max-w-[140px] object-contain"
            />
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => window.open('/', '_blank')}
            aria-label={t("admin.common.layout.viewPublicSite")}
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
          <LanguageSwitcher />
          <ThemeToggle />
          <NotificationBell />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2 p-0" aria-label={t("admin.common.layout.profileMenu")}>
                <Avatar className="h-8 w-8">
                  <AvatarImage src={profile?.avatar_url || undefined} alt="Profile" />
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-background z-50">
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                {t("admin.common.layout.signOut")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed lg:sticky top-[57px] lg:top-0 left-0 z-50 lg:z-30 h-[calc(100vh-57px)] lg:h-screen w-64 bg-background border-r border-border transition-transform",
            isSidebarOpen ? "translate-x-0" : "-translate-x-full",
            desktopSidebarOpen ? "lg:translate-x-0" : "lg:hidden"
          )}
        >
          <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="p-6 border-b border-border hidden lg:block">
              {headerSettings?.logo_url && (
                <img 
                  src={headerSettings.logo_url} 
                  alt="Doorasho Kaab" 
                  className="h-10 max-w-[180px] object-contain"
                />
              )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {navItems
                .filter((item) => userRole && item.roles.includes(userRole as AppRole))
                .map((item) => (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    end={item.href === "/admin"}
                    onClick={() => setIsSidebarOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )
                    }
                  >
                    <item.icon className="h-5 w-5" />
                    {t(item.labelKey)}
                  </NavLink>
                ))}
            </nav>

            {/* User Section */}
            <div className="p-4 border-t border-border">
              <div className="flex items-center gap-3 mb-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={profile?.avatar_url || undefined} alt="Profile" />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {profile?.full_name || user?.email}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {roleLabel}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4 mr-2" />
                {t("admin.common.layout.signOut")}
              </Button>
            </div>
          </div>
        </aside>

        {/* Backdrop */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-screen lg:min-h-[calc(100vh)]">
          {/* Desktop Header */}
          <header className="hidden lg:flex sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border px-6 lg:px-8 py-4 items-center justify-between gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDesktopSidebarOpen((v) => !v)}
              aria-label={desktopSidebarOpen ? t("admin.common.layout.hideSidebar") : t("admin.common.layout.showSidebar")}
              className="no-print"
            >
              {desktopSidebarOpen ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeftOpen className="h-5 w-5" />}
            </Button>
            <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open('/', '_blank')}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              {t("admin.common.layout.viewSite")}
            </Button>
            <LanguageSwitcher />
            <ThemeToggle />
            <NotificationBell />
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={profile?.avatar_url || undefined} alt="Profile" />
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-background">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {profile?.full_name || user?.email}
                    </p>
                    {userRole && (
                      <p className="text-xs leading-none text-muted-foreground">
                        {roleLabel}
                      </p>
                    )}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <NavLink to="/admin/settings" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    {t("admin.nav.settings")}
                  </NavLink>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                  <LogOut className="h-4 w-4 mr-2" />
                  {t("admin.common.layout.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            </div>
          </header>

          {children}
        </main>
      </div>
    </div>
  );
}
