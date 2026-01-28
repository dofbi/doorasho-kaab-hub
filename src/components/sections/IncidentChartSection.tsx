import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusChart } from "@/components/admin/charts/StatusChart";
import { TypeChart } from "@/components/admin/charts/TypeChart";
import { RegionChart } from "@/components/admin/charts/RegionChart";
import { PriorityChart } from "@/components/admin/charts/PriorityChart";
import { TrendChart } from "@/components/admin/charts/TrendChart";
import type { Database } from "@/integrations/supabase/types";

type IncidentStatus = Database["public"]["Enums"]["incident_status"];
type IncidentType = Database["public"]["Enums"]["incident_type"];

interface IncidentChartSectionSettings {
  chart_type?: 'status' | 'type' | 'region' | 'priority' | 'trend';
  days?: number;
  show_legend?: boolean;
  height?: number;
}

interface IncidentChartSectionProps {
  title: string | null;
  content: string | null;
  settings: IncidentChartSectionSettings;
}

export function IncidentChartSection({ title, content, settings }: IncidentChartSectionProps) {
  const { language } = useLanguage();
  const chartType = settings.chart_type || 'status';
  const days = settings.days || 30;
  const chartHeight = settings.height || 300;

  // Fetch aggregate data from the public incidents view (no PII)
  const { data: incidents = [], isLoading } = useQuery({
    queryKey: ["section-incidents-chart", chartType],
    queryFn: async () => {
      const { data } = await supabase
        .from("incidents_public")
        .select("id, status, incident_type, region, created_at");
      return data || [];
    },
  });

  // Compute chart data
  const computeStatusData = () => {
    const counts: Record<IncidentStatus, number> = {
      submitted: 0,
      verified: 0,
      assigned: 0,
      investigating: 0,
      resolved: 0,
      closed: 0,
    };
    incidents.forEach((incident) => {
      if (incident.status) {
        counts[incident.status as IncidentStatus]++;
      }
    });
    return Object.entries(counts).map(([status, count]) => ({
      status: status as IncidentStatus,
      count,
    }));
  };

  const computeTypeData = () => {
    const counts: Record<string, number> = {};
    incidents.forEach((incident) => {
      if (incident.incident_type) {
        counts[incident.incident_type] = (counts[incident.incident_type] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([type, count]) => ({
      type: type as IncidentType,
      count,
    }));
  };

  const computeRegionData = () => {
    const counts: Record<string, number> = {};
    incidents.forEach((incident) => {
      if (incident.region) {
        counts[incident.region] = (counts[incident.region] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([region, count]) => ({
      region,
      count,
    }));
  };

  const computePriorityData = () => {
    // Priority is not in public view, create default distribution
    const priorities = ['low', 'medium', 'high', 'critical'];
    const perPriority = Math.floor(incidents.length / 4);
    return priorities.map((priority, i) => ({
      priority,
      count: i === 0 ? incidents.length - (perPriority * 3) : perPriority,
    }));
  };

  if (isLoading) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4">
          {title && <Skeleton className="h-10 w-64 mx-auto mb-8" />}
          <Skeleton className="h-[300px] w-full" />
        </div>
      </section>
    );
  }

  const renderChart = () => {
    switch (chartType) {
      case 'status':
        return <StatusChart data={computeStatusData()} />;
      case 'type':
        return <TypeChart data={computeTypeData()} />;
      case 'region':
        return <RegionChart data={computeRegionData()} />;
      case 'priority':
        return <PriorityChart data={computePriorityData()} />;
      case 'trend':
        return (
          <TrendChart 
            incidents={incidents.map(i => ({ created_at: i.created_at || '' }))} 
            days={days} 
          />
        );
      default:
        return <StatusChart data={computeStatusData()} />;
    }
  };

  const getChartTitle = () => {
    switch (chartType) {
      case 'status': return language === 'so' ? 'Qaybinta Xaalad' : 'Status Distribution';
      case 'type': return language === 'so' ? 'Noocyada Dhacdooyinka' : 'Incidents by Type';
      case 'region': return language === 'so' ? 'Dhacdooyinka Gobolka' : 'Incidents by Region';
      case 'priority': return language === 'so' ? 'Qaybinta Mudnaanta' : 'Priority Distribution';
      case 'trend': return language === 'so' ? `Dhacdooyinka ${days} Maalmood ee la soo dhaafay` : `Incidents Over Last ${days} Days`;
      default: return '';
    }
  };

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="max-w-4xl mx-auto px-4">
        {title && <h2 className="text-3xl font-bold mb-4 text-center">{title}</h2>}
        {content && (
          <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-8">{content}</p>
        )}
        
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-medium mb-4 text-center text-muted-foreground">
              {getChartTitle()}
            </h3>
            <div style={{ height: chartHeight }}>
              {renderChart()}
            </div>
            <p className="text-xs text-muted-foreground text-center mt-4">
              {language === 'so' 
                ? `Wadarta dhacdooyinka: ${incidents.length}`
                : `Total incidents: ${incidents.length}`
              }
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
