import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { ShieldAlert, ShieldCheck, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import SeverityBadge, { severityConfig } from "./SeverityBadge";
import CVSSScore from "./CVSSScore";

export interface CVECardProps {
  cveId: string;
  slug: string;
  tituloEs: string;
  resumenEjecutivo: string;
  cvssScore: number;
  severidad: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "CRITICO" | "ALTO" | "MEDIO" | "BAJO";
  tieneParche: boolean;
  tieneExploit: boolean;
  tags: string[];
  fechaPublicacion: Date;
}

export default function CVECard({ 
  cveId, 
  slug, 
  tituloEs, 
  resumenEjecutivo, 
  cvssScore, 
  severidad, 
  tieneParche, 
  tieneExploit, 
  tags, 
  fechaPublicacion 
}: CVECardProps) {
  
  const config = severityConfig[severidad] || severityConfig.MEDIO;

  const getGlowClass = () => {
    switch (severidad) {
      case "CRITICAL":
      case "CRITICO": return "hover:glow-red hover:border-severity-critical/30";
      case "HIGH":
      case "ALTO": return "hover:shadow-[0_0_40px_rgba(249,115,22,0.1)] hover:border-[#f97316]/30";
      case "MEDIUM":
      case "MEDIO": return "hover:shadow-[0_0_40px_rgba(172,191,255,0.1)] hover:border-[#acbfff]/30";
      default: return "";
    }
  };

  return (
    <Link 
      href={`/cve/${slug}`}
      className="block w-full group relative transition-all duration-300 hover:-translate-y-[2px]"
    >
      <div className={`absolute -inset-[1px] bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl blur-sm`} />
      
      <div 
        className={cn(
          "glass-card rounded-xl overflow-hidden h-full flex flex-col relative bg-[#191f31]/90",
          getGlowClass()
        )}
      >
        <div className="p-5 flex flex-col gap-3 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex flex-col items-start gap-2">
              <div className="flex items-center gap-3">
                <SeverityBadge severity={severidad} />
                <span className="font-mono text-text-primary text-xs font-semibold">
                  {cveId}
                </span>
                <span className="text-xs text-text-secondary font-medium">
                  {formatDistanceToNow(new Date(fechaPublicacion), { locale: es, addSuffix: true })}
                </span>
              </div>
              <h3 className="font-semibold text-text-primary text-[16px] leading-snug group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-accent-cyan group-hover:to-accent-brand transition-all duration-300 line-clamp-2">
                {tituloEs}
              </h3>
            </div>
            
            <div className="shrink-0 pt-1">
              <CVSSScore score={cvssScore} />
            </div>
          </div>

          <p className="text-sm text-text-secondary leading-relaxed line-clamp-2 mt-1 font-light">
            {resumenEjecutivo}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 mt-3">
            <div className="flex flex-wrap gap-2">
              {tags.slice(0, 3).map((tag) => (
                <span key={tag} className="px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 border border-white/10 text-white/70">
                  {tag}
                </span>
              ))}
              {tags.length > 3 && (
                <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 border border-white/10 text-white/70">
                  +{tags.length - 3}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {tieneExploit ? (
                <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-[#f97316] bg-[#f97316]/10 px-2 py-1 rounded border border-[#f97316]/20 shadow-[0_0_10px_rgba(249,115,22,0.2)]">
                  <Zap size={10} className="fill-[#f97316]" />
                  <span>EXPLOIT PÚBLICO</span>
                </div>
              ) : null}
              
              {tieneParche ? (
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-severity-low/80">
                  <ShieldCheck size={14} />
                  <span>Parche disponible</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-severity-critical/80">
                  <ShieldAlert size={14} />
                  <span>Sin parche</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
