import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, LogIn, LogOut, LayoutDashboard, ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { NotificationBell } from "@/components/admin/NotificationBell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { SearchDialog } from "./SearchDialog";
import { useHeaderSettings, type NavLink } from "@/hooks/useSiteSettings";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

// Fallback navigation for when settings haven't loaded
const defaultNavLinks: NavLink[] = [
  { key: "nav.home", label: "Home", label_so: "Bogga Hore", href: "/", visible: true, sort_order: 0 },
  { key: "nav.learn", label: "Learn", label_so: "Baro", href: "/learn", visible: true, sort_order: 1 },
  { key: "nav.voterGuide", label: "Voter Guide", label_so: "Hagaha Codkaaga", href: "/voter-guide", visible: true, sort_order: 2 },
  { key: "nav.updates", label: "Updates", label_so: "Wararka", href: "/updates", visible: true, sort_order: 3 },
  { key: "nav.report", label: "Report", label_so: "Warbixin", href: "/report", visible: true, sort_order: 4 },
  { key: "nav.trackCase", label: "Track Case", label_so: "Raadi Kiiska", href: "/track", visible: true, sort_order: 5 },
  { key: "nav.resources", label: "Resources", label_so: "Ilaha", href: "/resources", visible: true, sort_order: 6 },
];

export function Header() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const THRESHOLD = 8;
    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;
      if (currentY < 80) setHidden(false);
      else if (delta > THRESHOLD) setHidden(true);
      else if (delta < -THRESHOLD) setHidden(false);
      lastY = currentY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userRole, signOut } = useAuth();
  const { t, language } = useLanguage();
  const { data: headerSettings } = useHeaderSettings();

  // Get navigation links from settings or use defaults
  const navLinks = headerSettings?.nav_links?.filter(link => link.visible)?.sort((a, b) => a.sort_order - b.sort_order) || defaultNavLinks;
  const showSearch = headerSettings?.show_search ?? true;
  const showNotifications = headerSettings?.show_notifications ?? true;
  const showLanguageSwitcher = headerSettings?.show_language_switcher ?? true;
  const logoText = headerSettings?.logo_text || "Doorasho Kaab";

  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Get localized label for nav link
  const getNavLabel = (link: NavLink) => {
    if (language === "so") {
      return link.label_so || link.label;
    }
    return link.label;
  };

  // Keyboard shortcut for search (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const getUserInitials = () => {
    if (user?.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  return (
    <header className={cn("sticky top-0 z-[1000] w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-transform duration-300", hidden ? "-translate-y-full" : "translate-y-0")}>
      <nav className="container-app flex h-14 max-w-[1400px] items-center justify-between gap-2 sm:h-16 sm:gap-3 lg:gap-4 xl:max-w-[1500px]" aria-label="Global">
        {/* Logo */}
        <div className="min-w-0 shrink items-center gap-2">
          <Link to="/" className="flex min-w-0 items-center gap-2">
            {headerSettings?.logo_url && (
              <img
                src={headerSettings.logo_url}
                alt={logoText}
                width={200}
                height={40}
                className="h-8 w-auto max-w-[132px] object-contain dark:invert dark:brightness-0 dark:contrast-200 sm:h-9 sm:max-w-[160px] md:max-w-[180px] lg:max-w-[200px]"
              />
            )}
            {!headerSettings?.logo_url && (
              <span className="truncate text-sm font-semibold text-foreground sm:text-base">
                {logoText}
              </span>
            )}
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden min-w-0 flex-1 items-center justify-center xl:flex xl:gap-0.5 2xl:gap-1">
          {navLinks.map((link) => {
            const visibleChildren = (link.children || []).filter((c) => c.visible);
            const hasChildren = visibleChildren.length > 0;
            const isActive =
              location.pathname === link.href ||
              visibleChildren.some((c) => location.pathname === c.href);
            const triggerClass = cn(
              "inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[0.925rem] font-medium transition-colors xl:px-3",
              isActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            );

            if (hasChildren) {
              return (
                <DropdownMenu key={link.key}>
                  <DropdownMenuTrigger className={triggerClass}>
                    {getNavLabel(link)}
                    <ChevronDown className="h-3.5 w-3.5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-48">
                    {link.href && link.href !== "#" && (
                      <DropdownMenuItem asChild className="focus:bg-secondary focus:text-secondary-foreground">
                        <Link to={link.href} className="cursor-pointer hover:bg-secondary hover:text-secondary-foreground">{getNavLabel(link)}</Link>
                      </DropdownMenuItem>
                    )}
                    {visibleChildren.map((child) => (
                      <DropdownMenuItem key={child.key} asChild className="focus:bg-secondary focus:text-secondary-foreground">
                        <Link to={child.href} className="cursor-pointer hover:bg-secondary hover:text-secondary-foreground">{getNavLabel(child)}</Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              );
            }

            return (
              <Link key={link.key} to={link.href} className={triggerClass}>
                {getNavLabel(link)}
              </Link>
            );
          })}
        </div>

        {/* Desktop Actions */}
        <div className="hidden shrink-0 xl:flex xl:items-center xl:gap-2">
          {showSearch && (
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </Button>
          )}
          {showNotifications && user && <NotificationBell />}
          <ThemeToggle />
          {showLanguageSwitcher && <LanguageSwitcher />}

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.email}</p>
                    {userRole && (
                      <p className="text-xs leading-none text-muted-foreground capitalize">
                        {userRole}
                      </p>
                    )}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {userRole && (
                  <DropdownMenuItem asChild className="focus:bg-secondary focus:text-secondary-foreground">
                    <Link to="/admin" className="flex items-center cursor-pointer hover:bg-secondary hover:text-secondary-foreground">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      {t("nav.dashboard")}
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer hover:bg-secondary hover:text-secondary-foreground focus:bg-secondary focus:text-secondary-foreground">
                  <LogOut className="mr-2 h-4 w-4" />
                  {t("nav.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link to="/admin/login">
                <LogIn className="mr-2 h-4 w-4" />
                {t("nav.login")}
              </Link>
            </Button>
          )}
        </div>

        {/* Mobile / Tablet Actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 xl:hidden">
          {showSearch && (
            <Button
              variant="ghost"
              size="icon"
              className="hidden text-muted-foreground sm:inline-flex"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </Button>
          )}
          {showLanguageSwitcher && <div className="hidden md:block"><LanguageSwitcher /></div>}
          {showNotifications && user && <NotificationBell />}
          <ThemeToggle />

          {/* Mobile / Tablet Sidebar Sheet */}
          <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open navigation menu">
                <span className="sr-only">Open menu</span>
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-[min(22rem,calc(100vw-1rem))] max-w-none flex-col p-0 sm:w-80">
              {/* Sidebar Header */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
                {headerSettings?.logo_url ? (
                  <img
                    src={headerSettings.logo_url}
                    alt={logoText}
                    width={140}
                    height={32}
                    className="h-8 max-w-[140px] object-contain dark:invert dark:brightness-0 dark:contrast-200"
                  />
                ) : (
                  <span className="text-base font-bold text-foreground">{logoText}</span>
                )}
              </div>

              {/* Nav Links */}
              <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {navLinks.map((link) => {
                  const visibleChildren = (link.children || []).filter((c) => c.visible);
                  const hasChildren = visibleChildren.length > 0;
                  const isActive =
                    location.pathname === link.href ||
                    visibleChildren.some((c) => location.pathname === c.href);
                  const baseClass = cn(
                    "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  );

                  if (hasChildren) {
                    return (
                      <Collapsible key={link.key} defaultOpen={isActive}>
                        <CollapsibleTrigger className={cn(baseClass, "w-full justify-between")}>
                          {getNavLabel(link)}
                          <ChevronDown className="h-4 w-4 transition-transform data-[state=open]:rotate-180" />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="pl-4 space-y-1 mt-1">
                          {link.href && link.href !== "#" && (
                            <Link to={link.href} className={baseClass}>
                              {getNavLabel(link)}
                            </Link>
                          )}
                          {visibleChildren.map((child) => (
                            <Link
                              key={child.key}
                              to={child.href}
                              className={cn(
                                "flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                                location.pathname === child.href
                                  ? "bg-primary/10 text-primary"
                                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
                              )}
                            >
                              {getNavLabel(child)}
                            </Link>
                          ))}
                        </CollapsibleContent>
                      </Collapsible>
                    );
                  }

                  return (
                    <Link key={link.key} to={link.href} className={baseClass}>
                      {getNavLabel(link)}
                    </Link>
                  );
                })}
              </nav>

              {/* Sidebar Footer */}
              <div className="px-3 py-4 border-t border-border space-y-3">
                {/* Language + Search row */}
                <div className="flex items-center gap-2 px-1 md:hidden">
                  {showSearch && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground"
                      onClick={() => {
                        setSidebarOpen(false);
                        setSearchOpen(true);
                      }}
                    >
                      <Search className="h-5 w-5" />
                    </Button>
                  )}
                  {showLanguageSwitcher && <LanguageSwitcher variant="mobile" />}
                </div>

                {/* Auth Section */}
                {user ? (
                  <div className="space-y-1">
                    <div className="px-4 py-2 rounded-lg bg-muted/50">
                      <p className="text-sm font-medium text-foreground truncate">{user.email}</p>
                      {userRole && (
                        <p className="text-xs text-muted-foreground capitalize">{userRole}</p>
                      )}
                    </div>
                    {userRole && (
                      <Link
                        to="/admin"
                        className="flex items-center px-4 py-3 text-sm font-medium rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                      >
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        {t("nav.dashboard")}
                      </Link>
                    )}
                    <button
                      onClick={handleSignOut}
                      className="flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      {t("nav.signOut")}
                    </button>
                  </div>
                ) : (
                  <Link
                    to="/admin/login"
                    className="flex items-center px-4 py-3 text-sm font-medium rounded-lg text-primary hover:bg-primary/10"
                  >
                    <LogIn className="mr-2 h-4 w-4" />
                    {t("nav.login")}
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>

      {/* Search Dialog */}
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
