import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface RegionChartProps {
  data: { region: string; count: number }[];
  selectedRegion?: string | null;
  onRegionClick?: (region: string | null) => void;
}

export function RegionChart({ data, selectedRegion, onRegionClick }: RegionChartProps) {
  const chartData = data
    .filter((item) => item.region && item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  if (chartData.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No regional data available
      </div>
    );
  }

  const handleClick = (data: any) => {
    if (onRegionClick) {
      if (selectedRegion === data.region) {
        onRegionClick(null);
      } else {
        onRegionClick(data.region);
      }
    }
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} margin={{ left: 10, right: 20, bottom: 60 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis
          dataKey="region"
          stroke="hsl(var(--muted-foreground))"
          tick={{ fontSize: 11 }}
          angle={-45}
          textAnchor="end"
          height={80}
        />
        <YAxis stroke="hsl(var(--muted-foreground))" />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--background))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Bar
          dataKey="count"
          radius={[4, 4, 0, 0]}
          onClick={handleClick}
          style={{ cursor: onRegionClick ? "pointer" : "default" }}
        >
          {chartData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill="hsl(var(--primary))"
              opacity={selectedRegion && entry.region !== selectedRegion ? 0.4 : 1}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
