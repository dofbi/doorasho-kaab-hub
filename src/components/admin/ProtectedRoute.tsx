import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";


interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ("admin" | "moderator" | "viewer" | "supervision")[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, userRole, isLoading } = useAuth();
  const location = useLocation();
  

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (!userRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8">
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Access Denied
          </h2>
          <p className="text-muted-foreground">
            You do not have permission to access the admin dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // Redirect users who don't have access to this specific page
    // to a page their role can use, instead of showing a dead-end screen.
    if (location.pathname === "/admin") {
      return <Navigate to="/admin/incidents" replace />;
    }
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8">
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Insufficient Permissions
          </h2>
          <p className="text-muted-foreground">
            You do not have the required role to access this page.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
