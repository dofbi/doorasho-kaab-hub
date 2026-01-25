import { useState } from "react";
import { 
  Search, 
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  Calendar,
  FileText,
  MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Layout } from "@/components/layout/Layout";
import { cn } from "@/lib/utils";

interface CaseData {
  trackingCode: string;
  status: "submitted" | "verified" | "assigned" | "investigating" | "resolved" | "closed";
  incidentType: string;
  location: string;
  submittedDate: string;
  lastUpdate: string;
  assignedOfficer: string;
  resolution?: string;
  timeline: {
    status: string;
    date: string;
    description: string;
  }[];
}

const statusConfig = {
  submitted: { label: "Submitted", color: "status-submitted", icon: FileText },
  verified: { label: "Verified", color: "status-verified", icon: CheckCircle2 },
  assigned: { label: "Assigned", color: "status-verified", icon: User },
  investigating: { label: "Investigating", color: "status-investigating", icon: Search },
  resolved: { label: "Resolved", color: "status-resolved", icon: CheckCircle2 },
  closed: { label: "Closed", color: "status-closed", icon: CheckCircle2 },
};

// Mock data for demo
const mockCase: CaseData = {
  trackingCode: "DK-LX7F8K-9B2C",
  status: "investigating",
  incidentType: "Voter Intimidation",
  location: "Central Community Center, District 1",
  submittedDate: "January 20, 2026",
  lastUpdate: "January 23, 2026",
  assignedOfficer: "Officer Ahmed Mohamed",
  timeline: [
    {
      status: "submitted",
      date: "January 20, 2026 - 10:30 AM",
      description: "Report submitted successfully. Tracking code generated.",
    },
    {
      status: "verified",
      date: "January 20, 2026 - 2:45 PM",
      description: "Report verified by intake team. Evidence reviewed.",
    },
    {
      status: "assigned",
      date: "January 21, 2026 - 9:00 AM",
      description: "Case assigned to Officer Ahmed Mohamed for investigation.",
    },
    {
      status: "investigating",
      date: "January 23, 2026 - 11:15 AM",
      description: "Investigation in progress. Witness interviews being conducted.",
    },
  ],
};

export default function Track() {
  const [trackingCode, setTrackingCode] = useState("");
  const [caseData, setCaseData] = useState<CaseData | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!trackingCode.trim()) {
      setError("Please enter a tracking code");
      return;
    }

    setIsSearching(true);
    setError(null);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // For demo, accept any code that starts with "DK-"
    if (trackingCode.toUpperCase().startsWith("DK-")) {
      setCaseData({ ...mockCase, trackingCode: trackingCode.toUpperCase() });
    } else {
      setError("No case found with this tracking code. Please check and try again.");
      setCaseData(null);
    }

    setIsSearching(false);
  };

  const StatusIcon = caseData ? statusConfig[caseData.status].icon : null;

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero text-primary-foreground py-12 lg:py-16">
        <div className="container-app">
          <h1 className="text-3xl lg:text-4xl font-bold">Track Your Case</h1>
          <p className="mt-2 text-primary-foreground/80 max-w-2xl">
            Enter your tracking code to view the status and updates on your submitted report.
          </p>
        </div>
      </section>

      {/* Search */}
      <section className="container-app py-8 lg:py-12">
        <div className="max-w-xl mx-auto">
          <div className="card-elevated p-6">
            <label className="block text-sm font-medium text-foreground mb-2">
              Tracking Code
            </label>
            <div className="flex gap-3">
              <Input
                type="text"
                placeholder="e.g., DK-LX7F8K-9B2C"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
                className="font-mono uppercase"
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <Button onClick={handleSearch} disabled={isSearching}>
                {isSearching ? (
                  <span className="animate-spin">⏳</span>
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </div>
            {error && (
              <p className="mt-3 text-sm text-destructive flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {error}
              </p>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Tip: Try entering "DK-TEST-1234" to see a demo case
            </p>
          </div>
        </div>

        {/* Case Details */}
        {caseData && (
          <div className="max-w-3xl mx-auto mt-8 animate-fade-in">
            {/* Status Header */}
            <div className="card-elevated p-6 mb-6">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Tracking Code</p>
                  <p className="text-xl font-mono font-bold text-foreground">{caseData.trackingCode}</p>
                </div>
                <div className={cn("status-chip text-base px-4 py-2", statusConfig[caseData.status].color)}>
                  {StatusIcon && <StatusIcon className="h-4 w-4" />}
                  {statusConfig[caseData.status].label}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Incident Type</p>
                  <p className="text-sm font-medium text-foreground mt-1">{caseData.incidentType}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="text-sm font-medium text-foreground mt-1">{caseData.location}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Submitted</p>
                  <p className="text-sm font-medium text-foreground mt-1">{caseData.submittedDate}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Assigned Officer</p>
                  <p className="text-sm font-medium text-foreground mt-1">{caseData.assignedOfficer}</p>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="card-elevated p-6">
              <h3 className="font-semibold text-foreground mb-6 flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Case Timeline
              </h3>
              <div className="space-y-0">
                {caseData.timeline.map((event, index) => {
                  const EventIcon = statusConfig[event.status as keyof typeof statusConfig]?.icon || FileText;
                  const isLast = index === caseData.timeline.length - 1;
                  
                  return (
                    <div key={index} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={cn(
                          "h-10 w-10 rounded-full flex items-center justify-center shrink-0",
                          isLast ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        )}>
                          <EventIcon className="h-5 w-5" />
                        </div>
                        {!isLast && (
                          <div className="w-0.5 h-full bg-border my-2" />
                        )}
                      </div>
                      <div className={cn("pb-6", isLast && "pb-0")}>
                        <p className="text-xs text-muted-foreground">{event.date}</p>
                        <p className="font-medium text-foreground mt-1">{statusConfig[event.status as keyof typeof statusConfig]?.label}</p>
                        <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap gap-4">
              <Button variant="outline">
                <MessageSquare className="h-4 w-4 mr-2" />
                Add Comment
              </Button>
              <Button variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                Download Report
              </Button>
            </div>
          </div>
        )}
      </section>
    </Layout>
  );
}
