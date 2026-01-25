import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { Database } from "@/integrations/supabase/types";

type IncidentType = Database["public"]["Enums"]["incident_type"];

interface TypeChartProps {
  data: { type: IncidentType; count: number }[];
}

const TYPE_LABELS: Record<IncidentType, string> = {
  voter_intimidation: "Voter Intimidation",
  ballot_tampering: "Ballot Tampering",
  polling_station_issues: "Polling Issues",
  registration_problems: "Registration",
  campaign_violations: "Campaign Violations",
  accessibility_issues: "Accessibility",
  other: "Other",
};

const TYPE_COLORS: Record<IncidentType, string> = {
  voter_intimidation: "hsl(0, 84%, 60%)",
  ballot_tampering: "hsl(25, 95%, 53%)",
  polling_station_issues: "hsl(38, 92%, 50%)",
  registration_problems: "hsl(271, 91%, 65%)",
  campaign_violations: "hsl(217, 91%, 60%)",
  accessibility_issues: "hsl(142, 71%, 45%)",
  other: "hsl(215, 14%, 50%)",
};

export function TypeChart({ data }: TypeChartProps) {
  const chartData = data
    .map((item) => ({
      name: TYPE_LABELS[item.type],
      shortName: TYPE_LABELS[item.type].split(" ")[0],
      value: item.count,
      color: TYPE_COLORS[item.type],
    }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);

  if (chartData.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
        <YAxis
          dataKey="shortName"
          type="category"
          width={100}
          stroke="hsl(var(--muted-foreground))"
          tick={{ fontSize: 12 }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--background))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
          formatter={(value, name, props) => [value, props.payload.name]}
        />
        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
