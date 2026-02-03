// Cache bust: react-leaflet v4.2.1 rebuild
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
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

import ForgotPassword from "./pages/admin/ForgotPassword";
import ResetPassword from "./pages/admin/ResetPassword";
import DynamicPage from "./pages/DynamicPage";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <AuthProvider>
            <LanguageProvider>
              <Toaster />
              <Sonner />
              <Routes>
              {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/learn/:courseId" element={<CourseDetail />} />
            <Route path="/voter-guide" element={<VoterGuide />} />
            <Route path="/updates" element={<Updates />} />
            <Route path="/updates/:id" element={<ArticleDetail />} />
            <Route path="/report" element={<Report />} />
            <Route path="/track" element={<Track />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/resources/:id" element={<ResourceDetail />} />
            
            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            
            <Route path="/admin/forgot-password" element={<ForgotPassword />} />
            <Route path="/admin/reset-password" element={<ResetPassword />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/incidents"
              element={
                <ProtectedRoute>
                  <AdminIncidents />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/incidents/:id"
              element={
                <ProtectedRoute>
                  <AdminIncidentDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute>
                  <AdminUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute>
                  <AdminSettings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/content"
              element={
                <ProtectedRoute>
                  <AdminContent />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/content/:type/new"
              element={
                <ProtectedRoute>
                  <AdminContentForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/content/:type/:id"
              element={
                <ProtectedRoute>
                  <AdminContentForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/polling-stations"
              element={
                <ProtectedRoute>
                  <AdminPollingStations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <ProtectedRoute>
                  <AdminCategories />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tags"
              element={
                <ProtectedRoute>
                  <AdminTags />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pages"
              element={
                <ProtectedRoute>
                  <AdminPages />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pages/:id"
              element={
                <ProtectedRoute>
                  <AdminPageBuilder />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/widgets"
              element={
                <ProtectedRoute>
                  <AdminWidgets />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/site-settings"
              element={
                <ProtectedRoute>
                  <AdminSiteSettings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/form-builder"
              element={
                <ProtectedRoute>
                  <AdminFormBuilder />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/notifications"
              element={
                <ProtectedRoute>
                  <AdminNotifications />
                </ProtectedRoute>
              }
            />
            
            {/* Dynamic Custom Pages */}
            <Route path="/page/:slug" element={<DynamicPage />} />
            
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </LanguageProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
