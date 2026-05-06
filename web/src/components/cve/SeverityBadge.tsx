import { cn } from "@/lib/utils";

type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "CRITICO" | "ALTO" | "MEDIO" | "BAJO";

interface SeverityBadgeProps {
  severity: Severity;
  className?: string;
}

export const severityConfig = {
  CRITICO: {
    label: "CRÍTICO",
    color: "text-severity-critical",
    bg: "bg-severity-critical/10",
    border: "border-severity-critical/20",
    hex: "#ef4444"
  },
  CRITICAL: {
    label: "CRÍTICO",
    color: "text-severity-critical",
    bg: "bg-severity-critical/10",
    border: "border-severity-critical/20",
    hex: "#ef4444"
  },
  ALTO: {
    label: "ALTO",
    color: "text-severity-high",
    bg: "bg-severity-high/10",
    border: "border-severity-high/20",
    hex: "#f97316"
  },
  HIGH: {
    label: "ALTO",
    color: "text-severity-high",
    bg: "bg-severity-high/10",
    border: "border-severity-high/20",
    hex: "#f97316"
  },
  MEDIO: {
    label: "MEDIO",
    color: "text-severity-medium",
    bg: "bg-severity-medium/10",
    border: "border-severity-medium/20",
    hex: "#eab308"
  },
  MEDIUM: {
    label: "MEDIO",
    color: "text-severity-medium",
    bg: "bg-severity-medium/10",
    border: "border-severity-medium/20",
    hex: "#eab308"
  },
  BAJO: {
    label: "BAJO",
    color: "text-severity-low",
    bg: "bg-severity-low/10",
    border: "border-severity-low/20",
    hex: "#71717a"
  },
  LOW: {
    label: "BAJO",
    color: "text-severity-low",
    bg: "bg-severity-low/10",
    border: "border-severity-low/20",
    hex: "#71717a"
  }
};

export default function SeverityBadge({ severity, className }: SeverityBadgeProps) {
  const config = severityConfig[severity] || severityConfig.MEDIO;

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-widest border",
        config.bg,
        config.color,
        config.border,
        className
      )}
    >
      {config.label}
    </span>
  );
}
