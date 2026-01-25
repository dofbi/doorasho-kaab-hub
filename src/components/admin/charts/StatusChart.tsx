import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import type { Database } from "@/integrations/supabase/types";

type IncidentStatus = Database["public"]["Enums"]["incident_status"];

interface StatusChartProps {
  data: { status: IncidentStatus; count: number }[];
}

const STATUS_COLORS: Record<IncidentStatus, string> = {
  submitted: "hsl(215, 14%, 50%)",
  verified: "hsl(217, 91%, 60%)",
  assigned: "hsl(271, 91%, 65%)",
  investigating: "hsl(38, 92%, 50%)",
  resolved: "hsl(142, 71%, 45%)",
  closed: "hsl(215, 14%, 60%)",
};

const STATUS_LABELS: Record<IncidentStatus, string> = {
  submitted: "Submitted",
  verified: "Verified",
  assigned: "Assigned",
  investigating: "Investigating",
  resolved: "Resolved",
  closed: "Closed",
};

export function StatusChart({ data }: StatusChartProps) {
  const chartData = data.map((item) => ({
    name: STATUS_LABELS[item.status],
    value: item.count,
    color: STATUS_COLORS[item.status],
  }));

  if (chartData.every((item) => item.value === 0)) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          dataKey="value"
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          labelLine={false}
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--background))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
