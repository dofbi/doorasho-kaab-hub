// Cache bust: react-leaflet v4.2.1 rebuild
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
import Index from "./pages/Index";
import Learn from "./pages/Learn";
import CourseDetail from "./pages/CourseDetail";
import VoterGuide from "./pages/VoterGuide";
import Updates from "./pages/Updates";
import ArticleDetail from "./pages/ArticleDetail";
import Report from "./pages/Report";
import Track from "./pages/Track";
import Resources from "./pages/Resources";
import ResourceDetail from "./pages/ResourceDetail";
import Ambassadors from "./pages/Ambassadors";
import AmbassadorsArchive from "./pages/AmbassadorsArchive";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminIncidents from "./pages/admin/Incidents";
import AdminIncidentDetail from "./pages/admin/IncidentDetail";
import AdminUsers from "./pages/admin/Users";
import AdminSettings from "./pages/admin/Settings";
import AdminContent from "./pages/admin/Content";
import AdminContentForm from "./pages/admin/ContentForm";
import AdminPollingStations from "./pages/admin/PollingStations";
import AdminCategories from "./pages/admin/Categories";
import AdminTags from "./pages/admin/Tags";
import AdminPages from "./pages/admin/Pages";
import AdminPageBuilder from "./pages/admin/PageBuilder";
import AdminWidgets from "./pages/admin/Widgets";
import AdminSiteSettings from "./pages/admin/SiteSettings";
import AdminFormBuilder from "./pages/admin/IncidentFormBuilder";
import AdminNotifications from "./pages/admin/Notifications";
import AdminContactSubmissions from "./pages/admin/ContactSubmissions";
import AdminAmbassadorApplications from "./pages/admin/AmbassadorApplications";

import ForgotPassword from "./pages/admin/ForgotPassword";
import ResetPassword from "./pages/admin/ResetPassword";
import DynamicPage from "./pages/DynamicPage";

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
            <Route path="/ambassadors/archive" element={<AmbassadorsArchive />} />
            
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
                <ProtectedRoute allowedRoles={["admin"]}>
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
          </LanguageProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
  );
};

export default App;
