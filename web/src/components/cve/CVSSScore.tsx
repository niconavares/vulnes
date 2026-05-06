import { cn } from "@/lib/utils";

export default function CVSSScore({ score, className }: { score: number, className?: string }) {
  // Determine color based on score
  let colorClass = "text-text-primary";
  let bgClass = "bg-bg-secondary";
  
  if (score >= 9.0) {
    colorClass = "text-severity-critical";
    bgClass = "bg-severity-critical/10 border-severity-critical/20";
  } else if (score >= 7.0) {
    colorClass = "text-severity-high";
    bgClass = "bg-severity-high/10 border-severity-high/20";
  } else if (score >= 4.0) {
    colorClass = "text-severity-medium";
    bgClass = "bg-severity-medium/10 border-severity-medium/20";
  } else if (score > 0) {
    colorClass = "text-severity-low";
    bgClass = "bg-severity-low/10 border-severity-low/20";
  }

  return (
    <div className={cn("flex flex-col items-center justify-center rounded border p-2 min-w-[60px]", bgClass, className)}>
      <span className={cn("font-mono font-bold text-lg leading-none", colorClass)}>
        {score?.toFixed(1) ?? "N/A"}
      </span>
      <span className="text-[9px] uppercase tracking-widest text-text-secondary mt-1">CVSS</span>
    </div>
  );
}
