import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type DateRangePreset = "today" | "7days" | "30days" | "90days" | "all" | "custom";

interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

interface DashboardDateFilterProps {
  selectedPreset: DateRangePreset;
  customRange: DateRange;
  onPresetChange: (preset: DateRangePreset) => void;
  onCustomRangeChange: (range: DateRange) => void;
}

const presets: { value: DateRangePreset; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7days", label: "7 Days" },
  { value: "30days", label: "30 Days" },
  { value: "90days", label: "90 Days" },
  { value: "all", label: "All Time" },
];

export function DashboardDateFilter({
  selectedPreset,
  customRange,
  onPresetChange,
  onCustomRangeChange,
}: DashboardDateFilterProps) {
  const [calendarOpen, setCalendarOpen] = useState(false);

  const handlePresetClick = (preset: DateRangePreset) => {
    onPresetChange(preset);
  };

  const handleCustomRangeSelect = (range: DateRange | undefined) => {
    if (range) {
      onCustomRangeChange(range);
      onPresetChange("custom");
      if (range.from && range.to) {
        setCalendarOpen(false);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-wrap items-center gap-2 p-1 bg-muted/50 rounded-lg"
    >
      {presets.map((preset) => (
        <Button
          key={preset.value}
          variant={selectedPreset === preset.value ? "default" : "ghost"}
          size="sm"
          onClick={() => handlePresetClick(preset.value)}
          className={cn(
            "transition-all duration-200",
            selectedPreset === preset.value && "shadow-sm"
          )}
        >
          {preset.label}
        </Button>
      ))}

      <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
        <PopoverTrigger asChild>
          <Button
            variant={selectedPreset === "custom" ? "default" : "ghost"}
            size="sm"
            className={cn(
              "transition-all duration-200",
              selectedPreset === "custom" && "shadow-sm"
            )}
          >
            <CalendarIcon className="h-4 w-4 mr-2" />
            {selectedPreset === "custom" && customRange.from && customRange.to
              ? `${format(customRange.from, "MMM d")} - ${format(customRange.to, "MMM d")}`
              : "Custom"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="range"
            selected={customRange}
            onSelect={handleCustomRangeSelect}
            numberOfMonths={2}
            className="pointer-events-auto"
          />
        </PopoverContent>
      </Popover>
    </motion.div>
  );
}
