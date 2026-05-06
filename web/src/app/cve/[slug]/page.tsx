import { supabase } from "@/lib/supabase";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { ShieldAlert, ShieldCheck, Zap, Server, ChevronRight } from "lucide-react";
import SeverityBadge, { severityConfig } from "@/components/cve/SeverityBadge";
import CVSSScore from "@/components/cve/CVSSScore";
import Link from "next/link";
import { notFound } from "next/navigation";

export const revalidate = 60; // Revalidate every 60 seconds

export default async function CVEDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Fetch from Supabase
  const { data: cve, error } = await supabase
    .from("cves")
    .select("*")
    .eq("slug", slug)
    .eq("publicado", true)
    .single();

  if (error || !cve) {
    notFound();
  }

  // Increment views (fire and forget)
  supabase.rpc("increment_views", { target_slug: slug }).then(() => {});

  const config = severityConfig[cve.severidad as keyof typeof severityConfig] || severityConfig.MEDIO;
  const affectedProducts = Array.isArray(cve.productos_afectados) ? cve.productos_afectados : [];

  return (
    <div className="container mx-auto px-4 md:px-6 pb-20">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-text-secondary mb-8 pt-8 font-mono">
        <Link href="/" className="hover:text-accent-cyan transition-colors">Inicio</Link>
        <ChevronRight size={14} />
        <Link href="/cve" className="hover:text-accent-cyan transition-colors">CVEs</Link>
        <ChevronRight size={14} />
        <span className="text-text-primary">{cve.cve_id}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-10">
          {/* Header */}
          <header className="space-y-5">
            <div className="flex items-center gap-4 flex-wrap">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-mono font-bold text-accent-cyan leading-tight" style={{ textShadow: `0 0 20px ${config.hex}50` }}>
                {cve.cve_id}
              </h1>
              <SeverityBadge severity={cve.severidad} className="text-sm px-3 py-1" />
            </div>

            <h2 className="text-xl md:text-2xl font-display font-bold leading-snug">
              {cve.titulo_es}
            </h2>

            <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary pb-6 border-b border-border">
              <span>Publicado {formatDistanceToNow(new Date(cve.fecha_publicacion), { locale: es, addSuffix: true })}</span>
              <span className="hidden sm:inline">•</span>
              <span className="flex items-center gap-1"><Server size={14} /> {cve.vistas} visualizaciones</span>
            </div>
          </header>

          {/* Resumen Ejecutivo */}
          <section className="glass-card rounded-xl p-6 md:p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-purple/10 rounded-full blur-[50px] -mt-10 -mr-10"></div>
            <h3 className="font-display font-bold text-lg md:text-xl mb-4 flex items-center gap-2">
              <div className="w-1 h-6 bg-accent-purple rounded" />
              Resumen Ejecutivo
            </h3>
            <p className="text-text-secondary leading-relaxed text-base md:text-lg">
              {cve.resumen_ejecutivo}
            </p>
          </section>

          {/* Análisis Técnico */}
          <section>
            <h3 className="font-display font-bold text-lg md:text-xl mb-6 flex items-center gap-2">
              <div className="w-1 h-6 bg-accent-cyan rounded" />
              Análisis Técnico
            </h3>
            <div className="text-text-secondary leading-relaxed space-y-4">
              {cve.analisis_tecnico.split("\n\n").map((paragraph: string, i: number) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* Recomendaciones */}
          <section className="glass-card rounded-xl p-6 md:p-8">
            <h3 className="font-display font-bold text-lg md:text-xl mb-6 flex items-center gap-2">
              <div className="w-1 h-6 bg-severity-low rounded" />
              Recomendaciones de Mitigación
            </h3>
            <ul className="space-y-3">
              {(cve.recomendaciones || []).map((rec: string, i: number) => (
                <li key={i} className="flex gap-4 p-4 rounded-lg bg-bg-secondary border border-border">
                  <div className="shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-bg-primary font-mono text-sm border border-border text-accent-cyan font-bold">
                    {i + 1}
                  </div>
                  <p className="text-text-secondary text-sm leading-relaxed pt-1">{rec}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Status Panel */}
          <div className="glass-card rounded-xl p-6 border-t-2" style={{ borderTopColor: config.hex }}>
            <h3 className="font-mono text-xs text-text-secondary tracking-widest uppercase mb-6">Estado de la Amenaza</h3>

            <div className="flex justify-center mb-6">
              <CVSSScore score={cve.cvss_score} className="scale-125 p-3 border-2" />
            </div>

            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between items-center p-3 rounded bg-bg-secondary border border-border">
                <span className="text-text-secondary text-xs">Exploit</span>
                {cve.tiene_exploit ? (
                  <span className="flex items-center gap-1.5 text-[#ff9500] font-bold text-xs"><Zap size={14} /> CONFIRMADO</span>
                ) : (
                  <span className="text-text-secondary text-xs">NO DETECTADO</span>
                )}
              </div>

              <div className="flex justify-between items-center p-3 rounded bg-bg-secondary border border-border">
                <span className="text-text-secondary text-xs">Parche</span>
                {cve.tiene_parche ? (
                  <span className="flex items-center gap-1.5 text-severity-low font-bold text-xs"><ShieldCheck size={14} /> DISPONIBLE</span>
                ) : (
                  <span className="flex items-center gap-1.5 text-severity-critical font-bold text-xs"><ShieldAlert size={14} /> SIN PARCHE</span>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {(cve.tags || []).map((tag: string) => (
                <span key={tag} className="px-2.5 py-1 text-xs font-mono rounded bg-bg-secondary border border-border text-text-primary">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Affected Products */}
          {affectedProducts.length > 0 && (
            <div className="glass-card rounded-xl p-6">
              <h3 className="font-mono text-xs text-text-secondary tracking-widest uppercase mb-4">Productos Afectados</h3>
              <div className="space-y-3">
                {affectedProducts.map((prod: any, i: number) => (
                  <div key={i} className="text-sm p-3 rounded bg-bg-secondary border border-border">
                    <span className="font-bold block text-text-primary">{prod.vendor} — {prod.nombre}</span>
                    <span className="text-text-secondary text-xs block mt-1">Vulnerables: {prod.versiones_vulnerables}</span>
                    {prod.version_parcheada && prod.version_parcheada !== "N/A" && (
                      <span className="text-severity-low text-xs block mt-0.5">Parchado: {prod.version_parcheada}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Referencias */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="font-mono text-xs text-text-secondary tracking-widest uppercase mb-4">Referencias</h3>
            <a href={cve.url_nvd} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded bg-bg-secondary hover:bg-bg-primary transition-colors border border-border text-sm text-text-primary hover:text-accent-cyan">
              <span>NVD (NIST)</span>
              <ChevronRight size={14} className="text-text-secondary" />
            </a>
          </div>

          {/* Back */}
          <Link href="/cve" className="block text-center py-3 rounded-lg glass-card hover:bg-bg-card-hover transition-colors text-sm font-bold text-text-secondary hover:text-text-primary">
            ← Volver al listado
          </Link>
        </aside>
      </div>
    </div>
  );
}
