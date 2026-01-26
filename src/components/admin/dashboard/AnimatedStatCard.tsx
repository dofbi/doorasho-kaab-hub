import { motion } from "framer-motion";
import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { AnimatedCounter } from "./AnimatedCounter";
import { cn } from "@/lib/utils";

interface AnimatedStatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  iconBgColor: string;
  iconColor: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  onClick?: () => void;
  delay?: number;
}

export function AnimatedStatCard({
  title,
  value,
  icon: Icon,
  iconBgColor,
  iconColor,
  trend,
  onClick,
  delay = 0,
}: AnimatedStatCardProps) {
  const TrendIcon = trend
    ? trend.value === 0
      ? Minus
      : trend.isPositive
      ? TrendingUp
      : TrendingDown
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.1 }}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "card-elevated p-6 cursor-pointer transition-shadow duration-200",
        "hover:shadow-lg"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold text-foreground mt-1">
            <AnimatedCounter value={value} />
          </p>
          {trend && TrendIcon && (
            <div
              className={cn(
                "flex items-center gap-1 mt-2 text-xs font-medium",
                trend.value === 0
                  ? "text-muted-foreground"
                  : trend.isPositive
                  ? "text-green-600"
                  : "text-red-600"
              )}
            >
              <TrendIcon className="h-3 w-3" />
              <span>
                {Math.abs(trend.value)}%{" "}
                <span className="text-muted-foreground font-normal">
                  vs last period
                </span>
              </span>
            </div>
          )}
        </div>
        <motion.div
          className={cn("h-12 w-12 rounded-full flex items-center justify-center", iconBgColor)}
          whileHover={{ rotate: 5 }}
        >
          <Icon className={cn("h-6 w-6", iconColor)} />
        </motion.div>
      </div>
    </motion.div>
  );
}
