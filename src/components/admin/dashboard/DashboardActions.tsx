import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  UserX,
  ClipboardList,
  RefreshCw,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

type AutoRefreshInterval = "off" | "30s" | "1m" | "5m";

interface DashboardActionsProps {
  lastUpdated: Date | null;
  isRefreshing: boolean;
  autoRefreshInterval: AutoRefreshInterval;
  onRefresh: () => void;
  onAutoRefreshChange: (interval: AutoRefreshInterval) => void;
}

export function DashboardActions({
  lastUpdated,
  isRefreshing,
  autoRefreshInterval,
  onRefresh,
  onAutoRefreshChange,
}: DashboardActionsProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const quickActions = [
    {
      label: "Critical Incidents",
      href: "/admin/incidents?priority=critical",
      icon: AlertTriangle,
      color: "text-red-600",
    },
    {
      label: "Unassigned Cases",
      href: "/admin/incidents?assigned=false",
      icon: UserX,
      color: "text-amber-600",
    },
    {
      label: "All Incidents",
      href: "/admin/incidents",
      icon: ClipboardList,
      color: "text-primary",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      {/* Refresh Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          {lastUpdated ? (
            <span>
              Last updated: {formatDistanceToNow(lastUpdated, { addSuffix: true })}
            </span>
          ) : (
            <span>Loading...</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={autoRefreshInterval}
            onValueChange={(value) => onAutoRefreshChange(value as AutoRefreshInterval)}
          >
            <SelectTrigger className="w-[130px] h-9">
              <SelectValue placeholder="Auto-refresh" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="off">Off</SelectItem>
              <SelectItem value="30s">Every 30s</SelectItem>
              <SelectItem value="1m">Every 1m</SelectItem>
              <SelectItem value="5m">Every 5m</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="gap-2"
          >
            <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Quick Actions Toggle */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full justify-between text-muted-foreground hover:text-foreground"
      >
        <span className="flex items-center gap-2">
          Quick Actions
        </span>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )}
      </Button>

      {/* Quick Actions Panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-2 pt-2">
              {quickActions.map((action) => (
                <Button
                  key={action.href}
                  variant="outline"
                  size="sm"
                  asChild
                  className="gap-2"
                >
                  <Link to={action.href}>
                    <action.icon className={cn("h-4 w-4", action.color)} />
                    {action.label}
                  </Link>
                </Button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export type { AutoRefreshInterval };
