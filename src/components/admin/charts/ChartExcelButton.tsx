import { FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChartExcelButtonProps {
  onClick: () => void;
  label?: string;
}

export function ChartExcelButton({ onClick, label = "Excel" }: ChartExcelButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      className="h-7 px-2 text-xs gap-1 no-print"
      aria-label="Download chart as Excel"
    >
      <FileSpreadsheet className="h-3.5 w-3.5" />
      {label}
    </Button>
  );
}
