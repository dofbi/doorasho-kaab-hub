// Cache bust: react-leaflet v4.2.1 rebuild
import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
// Eager-load homepage to preserve LCP
import Index from "./pages/Index";

// Lazy-load all other routes to reduce initial JS bundle
const Learn = lazy(() => import("./pages/Learn"));
const CourseDetail = lazy(() => import("./pages/CourseDetail"));
const VoterGuide = lazy(() => import("./pages/VoterGuide"));
const Updates = lazy(() => import("./pages/Updates"));
const ArticleDetail = lazy(() => import("./pages/ArticleDetail"));
const Report = lazy(() => import("./pages/Report"));
const Track = lazy(() => import("./pages/Track"));
const Resources = lazy(() => import("./pages/Resources"));
const ResourceDetail = lazy(() => import("./pages/ResourceDetail"));
const Ambassadors = lazy(() => import("./pages/Ambassadors"));
const AmbassadorApplication = lazy(() => import("./pages/AmbassadorApplication"));
const AmbassadorsArchive = lazy(() => import("./pages/AmbassadorsArchive"));
const NotFound = lazy(() => import("./pages/NotFound"));
const DynamicPage = lazy(() => import("./pages/DynamicPage"));
const LiveDashboard = lazy(() => import("./pages/LiveDashboard"));

// Admin routes - lazy-loaded (heavy, not needed for public visitors)
const AdminLogin = lazy(() => import("./pages/admin/Login"));
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminIncidents = lazy(() => import("./pages/admin/Incidents"));
const AdminIncidentDetail = lazy(() => import("./pages/admin/IncidentDetail"));
const AdminUsers = lazy(() => import("./pages/admin/Users"));
const AdminSettings = lazy(() => import("./pages/admin/Settings"));
const AdminContent = lazy(() => import("./pages/admin/Content"));
const AdminContentForm = lazy(() => import("./pages/admin/ContentForm"));
const AdminPollingStations = lazy(() => import("./pages/admin/PollingStations"));
const AdminCategories = lazy(() => import("./pages/admin/Categories"));
const AdminTags = lazy(() => import("./pages/admin/Tags"));
const AdminPages = lazy(() => import("./pages/admin/Pages"));
const AdminPageBuilder = lazy(() => import("./pages/admin/PageBuilder"));
const AdminWidgets = lazy(() => import("./pages/admin/Widgets"));
const AdminSiteSettings = lazy(() => import("./pages/admin/SiteSettings"));
const AdminFormBuilder = lazy(() => import("./pages/admin/IncidentFormBuilder"));
const AdminNotifications = lazy(() => import("./pages/admin/Notifications"));
const AdminContactSubmissions = lazy(() => import("./pages/admin/ContactSubmissions"));
const AdminAmbassadorApplications = lazy(() => import("./pages/admin/AmbassadorApplications"));
const ForgotPassword = lazy(() => import("./pages/admin/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/admin/ResetPassword"));

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
      <TooltipProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AuthProvider>
            <LanguageProvider>
              <Toaster />
              <Sonner />
              <Suspense fallback={null}>
              <Routes>
              {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/learn/:slug" element={<CourseDetail />} />
            <Route path="/voter-guide" element={<VoterGuide />} />
            <Route path="/updates" element={<Updates />} />
            <Route path="/updates/:slug" element={<ArticleDetail />} />
            <Route path="/report" element={<Report />} />
            <Route path="/track" element={<Track />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/resources/:slug" element={<ResourceDetail />} />
            <Route path="/ambassadors" element={<Ambassadors />} />
            <Route path="/ambassador-application" element={<AmbassadorApplication />} />
            <Route path="/ambassadors/archive" element={<AmbassadorsArchive />} />
            <Route path="/live-dashboard" element={<LiveDashboard />} />
            
            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            
            <Route path="/admin/forgot-password" element={<ForgotPassword />} />
            <Route path="/admin/reset-password" element={<ResetPassword />} />
            {/* Admin-only routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            
            {/* Incident routes - all roles */}
            <Route
              path="/admin/incidents"
              element={
                <ProtectedRoute allowedRoles={["admin", "moderator", "viewer", "supervision"]}>
                  <AdminIncidents />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/incidents/:id"
              element={
                <ProtectedRoute allowedRoles={["admin", "moderator", "viewer", "supervision"]}>
                  <AdminIncidentDetail />
                </ProtectedRoute>
              }
            />
            
            {/* Team management - admin and moderator */}
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={["admin", "moderator"]}>
                  <AdminUsers />
                </ProtectedRoute>
              }
            />
            
            {/* Settings - all roles for profile management */}
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute allowedRoles={["admin", "moderator", "viewer", "supervision"]}>
                  <AdminSettings />
                </ProtectedRoute>
              }
            />
            
            {/* Admin-only content routes */}
            <Route
              path="/admin/content"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminContent />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/content/:type/new"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminContentForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/content/:type/:id"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminContentForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/polling-stations"
              element={
                <ProtectedRoute allowedRoles={["admin", "moderator"]}>
                  <AdminPollingStations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminCategories />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tags"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminTags />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pages"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminPages />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pages/:id"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminPageBuilder />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/widgets"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminWidgets />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/site-settings"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminSiteSettings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/form-builder"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminFormBuilder />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/contact-submissions"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminContactSubmissions />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/ambassador-applications"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminAmbassadorApplications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/notifications"
              element={
                <ProtectedRoute allowedRoles={["admin", "moderator", "viewer", "supervision"]}>
                  <AdminNotifications />
                </ProtectedRoute>
              }
            />
            
            {/* Dynamic Custom Pages - top-level permalink (post name) */}
            <Route path="/:slug" element={<DynamicPage />} />
            
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </LanguageProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
  );
};

export default App;
