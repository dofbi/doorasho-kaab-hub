import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { format, subDays, startOfDay, endOfDay } from "date-fns";

interface TrendChartProps {
  incidents: { created_at: string }[];
  days?: number;
}

export function TrendChart({ incidents, days = 30 }: TrendChartProps) {
  // Generate data for the last N days
  const chartData = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(today, i);
    const dayStart = startOfDay(date);
    const dayEnd = endOfDay(date);

    const count = incidents.filter((incident) => {
      const incidentDate = new Date(incident.created_at);
      return incidentDate >= dayStart && incidentDate <= dayEnd;
    }).length;

    chartData.push({
      date: format(date, "MMM dd"),
      fullDate: format(date, "MMMM d, yyyy"),
      count,
    });
  }

  const hasData = chartData.some((item) => item.count > 0);

  if (!hasData) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No incidents in the last {days} days
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={chartData} margin={{ left: 10, right: 20 }}>
        <defs>
          <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis
          dataKey="date"
          stroke="hsl(var(--muted-foreground))"
          tick={{ fontSize: 11 }}
          interval="preserveStartEnd"
        />
        <YAxis stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--background))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
          labelFormatter={(label, payload) => {
            if (payload && payload[0]) {
              return payload[0].payload.fullDate;
            }
            return label;
          }}
          formatter={(value: number) => [value, "Incidents"]}
        />
        <Area
          type="monotone"
          dataKey="count"
          stroke="hsl(var(--primary))"
          strokeWidth={2}
          fill="url(#colorCount)"
          dot={{ fill: "hsl(var(--primary))", strokeWidth: 0, r: 3 }}
          activeDot={{ r: 6, fill: "hsl(var(--primary))", stroke: "hsl(var(--background))", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
