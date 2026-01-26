import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, Sector } from "recharts";
import { useState } from "react";

interface PriorityChartProps {
  data: { priority: string; count: number }[];
  selectedPriority?: string | null;
  onPriorityClick?: (priority: string | null) => void;
}

const priorityConfig: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "#64748b" },
  medium: { label: "Medium", color: "#3b82f6" },
  high: { label: "High", color: "#f59e0b" },
  critical: { label: "Critical", color: "#ef4444" },
};

const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 4}
        outerRadius={outerRadius + 8}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{ filter: "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))" }}
      />
    </g>
  );
};

export function PriorityChart({ data, selectedPriority, onPriorityClick }: PriorityChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | undefined>();

  const chartData = data
    .filter((item) => item.count > 0)
    .map((item) => ({
      name: priorityConfig[item.priority]?.label || item.priority,
      value: item.count,
      color: priorityConfig[item.priority]?.color || "#94a3b8",
      priority: item.priority,
    }));

  if (chartData.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No priority data available
      </div>
    );
  }

  const handleClick = (data: any) => {
    if (onPriorityClick) {
      if (selectedPriority === data.priority) {
        onPriorityClick(null);
      } else {
        onPriorityClick(data.priority);
      }
    }
  };

  const selectedIndex = selectedPriority
    ? chartData.findIndex((d) => d.priority === selectedPriority)
    : undefined;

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
          activeIndex={selectedIndex ?? activeIndex}
          activeShape={renderActiveShape}
          onMouseEnter={(_, index) => setActiveIndex(index)}
          onMouseLeave={() => setActiveIndex(undefined)}
          onClick={handleClick}
          style={{ cursor: onPriorityClick ? "pointer" : "default" }}
        >
          {chartData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.color}
              opacity={selectedPriority && entry.priority !== selectedPriority ? 0.4 : 1}
            />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--background))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
          formatter={(value: number) => [value, "Incidents"]}
        />
        <Legend
          verticalAlign="bottom"
          height={36}
          formatter={(value) => <span className="text-sm text-foreground">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
