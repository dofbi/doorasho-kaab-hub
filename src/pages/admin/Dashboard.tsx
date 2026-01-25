import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import type { Database } from "@/integrations/supabase/types";

type IncidentStatus = Database["public"]["Enums"]["incident_status"];

interface StatusCount {
  status: IncidentStatus;
  count: number;
}

const statusConfig: Record<IncidentStatus, { label: string; color: string; icon: typeof FileText }> = {
  submitted: { label: "Submitted", color: "bg-slate-100 text-slate-700", icon: FileText },
  verified: { label: "Verified", color: "bg-blue-100 text-blue-700", icon: CheckCircle2 },
  assigned: { label: "Assigned", color: "bg-purple-100 text-purple-700", icon: Clock },
  investigating: { label: "Investigating", color: "bg-amber-100 text-amber-700", icon: AlertTriangle },
  resolved: { label: "Resolved", color: "bg-green-100 text-green-700", icon: CheckCircle2 },
  closed: { label: "Closed", color: "bg-gray-100 text-gray-600", icon: CheckCircle2 },
};

export default function AdminDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [totalIncidents, setTotalIncidents] = useState(0);
  const [statusCounts, setStatusCounts] = useState<StatusCount[]>([]);
  const [recentIncidents, setRecentIncidents] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch all incidents
        const { data: incidents, error } = await supabase
          .from("incidents")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (incidents) {
          setTotalIncidents(incidents.length);
          setRecentIncidents(incidents.slice(0, 5));

          // Count by status
          const counts: Record<IncidentStatus, number> = {
            submitted: 0,
            verified: 0,
            assigned: 0,
            investigating: 0,
            resolved: 0,
            closed: 0,
          };

          incidents.forEach((incident) => {
            counts[incident.status]++;
          });

          setStatusCounts(
            Object.entries(counts).map(([status, count]) => ({
              status: status as IncidentStatus,
              count,
            }))
          );
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const activeIncidents = statusCounts
    .filter((s) => !["resolved", "closed"].includes(s.status))
    .reduce((acc, s) => acc + s.count, 0);

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Overview of incident reports and case management
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {isLoading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="card-elevated p-6">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-8 w-16" />
                </div>
              ))}
            </>
          ) : (
            <>
              <div className="card-elevated p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Incidents</p>
                    <p className="text-3xl font-bold text-foreground mt-1">{totalIncidents}</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                </div>
              </div>

              <div className="card-elevated p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Cases</p>
                    <p className="text-3xl font-bold text-foreground mt-1">{activeIncidents}</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-amber-600" />
                  </div>
                </div>
              </div>

              <div className="card-elevated p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Resolved</p>
                    <p className="text-3xl font-bold text-foreground mt-1">
                      {statusCounts.find((s) => s.status === "resolved")?.count || 0}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="card-elevated p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Pending Review</p>
                    <p className="text-3xl font-bold text-foreground mt-1">
                      {statusCounts.find((s) => s.status === "submitted")?.count || 0}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center">
                    <AlertTriangle className="h-6 w-6 text-slate-600" />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Status Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card-elevated p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Status Breakdown
            </h2>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {statusCounts.map(({ status, count }) => {
                  const config = statusConfig[status];
                  const percentage = totalIncidents > 0 ? (count / totalIncidents) * 100 : 0;
                  
                  return (
                    <div key={status} className="flex items-center gap-3">
                      <div className={`px-3 py-1.5 rounded-full text-xs font-medium ${config.color}`}>
                        {config.label}
                      </div>
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-foreground w-8 text-right">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Incidents */}
          <div className="card-elevated p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground">Recent Incidents</h2>
              <Link
                to="/admin/incidents"
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentIncidents.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">
                No incidents reported yet
              </p>
            ) : (
              <div className="space-y-3">
                {recentIncidents.map((incident) => (
                  <Link
                    key={incident.id}
                    to={`/admin/incidents/${incident.id}`}
                    className="block p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {incident.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {incident.tracking_code} • {incident.location}
                        </p>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${statusConfig[incident.status as IncidentStatus].color}`}>
                        {statusConfig[incident.status as IncidentStatus].label}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
