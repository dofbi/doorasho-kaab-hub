import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, Sector } from "recharts";
import type { Database } from "@/integrations/supabase/types";
import { useState, forwardRef } from "react";

type IncidentStatus = Database["public"]["Enums"]["incident_status"];

interface StatusChartProps {
  data: { status: IncidentStatus; count: number }[];
  selectedStatus?: IncidentStatus | null;
  onStatusClick?: (status: IncidentStatus | null) => void;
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

export const StatusChart = forwardRef<HTMLDivElement, StatusChartProps>(
  function StatusChart({ data, selectedStatus, onStatusClick }, ref) {
    const [activeIndex, setActiveIndex] = useState<number | undefined>();

    const chartData = data.map((item) => ({
      name: STATUS_LABELS[item.status],
      value: item.count,
      color: STATUS_COLORS[item.status],
      status: item.status,
    }));

    if (chartData.every((item) => item.value === 0)) {
      return (
        <div ref={ref} className="h-[300px] flex items-center justify-center text-muted-foreground">
          No data available
        </div>
      );
    }

    const handleClick = (data: any) => {
      if (onStatusClick) {
        if (selectedStatus === data.status) {
          onStatusClick(null);
        } else {
          onStatusClick(data.status);
        }
      }
    };

    const selectedIndex = selectedStatus
      ? chartData.findIndex((d) => d.status === selectedStatus)
      : undefined;

    const renderInsideLabel = (props: any) => {
      const { cx, cy, midAngle, innerRadius, outerRadius, percent } = props;
      if (!percent || percent < 0.05) return null;
      const RADIAN = Math.PI / 180;
      const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
      const x = cx + radius * Math.cos(-midAngle * RADIAN);
      const y = cy + radius * Math.sin(-midAngle * RADIAN);
      return (
        <text
          x={x}
          y={y}
          fill="#fff"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={12}
          fontWeight={600}
          style={{ pointerEvents: "none" }}
        >
          {`${(percent * 100).toFixed(0)}%`}
        </text>
      );
    };

    return (
      <div ref={ref}>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              label={renderInsideLabel}
              labelLine={false}
              activeIndex={selectedIndex ?? activeIndex}
              activeShape={renderActiveShape}
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(undefined)}
              onClick={handleClick}
              style={{ cursor: onStatusClick ? "pointer" : "default" }}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  opacity={selectedStatus && entry.status !== selectedStatus ? 0.4 : 1}
                />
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
      </div>
    );
  }
);
