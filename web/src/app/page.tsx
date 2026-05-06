"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import CVECard, { CVECardProps } from "@/components/cve/CVECard";
import { Loader2, Activity, ShieldAlert, Crosshair, Radar, TerminalSquare } from "lucide-react";

export default function Home() {
  const [cves, setCves] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, exploits: 0 });
  const [loading, setLoading] = useState(true);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "[SYS] Iniciando Centro de Inteligencia Global...",
    "[CORE] Conexión DDBB establecida (PostgreSQL).",
    "[SCAN] Sincronizando firmas de CISA KEV..."
  ]);

  useEffect(() => {
    async function fetchData() {
      const [cveRes, totalRes, criticalRes, exploitsRes] = await Promise.all([
        supabase
          .from("cves")
          .select("*")
          .eq("publicado", true)
          .order("fecha_publicacion", { ascending: false })
          .limit(6),
        supabase
          .from("cves")
          .select("*", { count: "exact", head: true })
          .eq("publicado", true),
        supabase
          .from("cves")
          .select("*", { count: "exact", head: true })
          .eq("publicado", true)
          .eq("severidad", "CRITICO"),
        supabase
          .from("cves")
          .select("*", { count: "exact", head: true })
          .eq("tiene_exploit", true),
      ]);

      if (cveRes.data) setCves(cveRes.data);

      setStats({
        total: totalRes.count || 0,
        critical: criticalRes.count || 0,
        exploits: exploitsRes.count || 0,
      });

      setLoading(false);
    }

    fetchData();

    // Fake realistic terminal updates for God Mode
    const logInterval = setInterval(() => {
      const fakeLogs = [
        "[INTEL] Escaneo de IPs vulnerables completado.",
        "[NVD] Actualizando métricas CVSS 3.1...",
        "[SYS] Optimizando clusters de búsqueda local.",
        "[AI] Traducciones neuronales activas.",
        "[TRAFFIC] Inspección profunda de paquetes activa.",
        "[CORE] Esperando confirmación de día cero..."
      ];
      setTerminalLogs(prev => {
        const nextLog = fakeLogs[Math.floor(Math.random() * fakeLogs.length)];
        const newLogs = [...prev, `[${new Date().toLocaleTimeString('es-ES', {hour12:false})}] ${nextLog}`];
        return newLogs.slice(-7); // Keep last 7 logs
      });
    }, 3500);

    const channel = supabase
      .channel("cves-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "cves" },
        (payload) => {
          const c = payload.new as any;
          setCves((prev) => [c, ...prev].slice(0, 6));
          setStats((prev) => ({
            ...prev,
            total: prev.total + 1,
            critical: c.severidad === "CRITICO" ? prev.critical + 1 : prev.critical,
          }));
          setTerminalLogs(prev => {
            const nextLogs = [...prev, `[ALERTA] Nuevo CVE Detectado: ${c.cve_id}`];
            return nextLogs.slice(-7);
          });
        }
      )
      .subscribe();

    return () => {
      clearInterval(logInterval);
      supabase.removeChannel(channel);
    };
  }, []);

  const terminalContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalContainerRef.current) {
      terminalContainerRef.current.scrollTop = terminalContainerRef.current.scrollHeight;
    }
  }, [terminalLogs]);


  const mapCveToCard = (cve: any): CVECardProps => ({
    cveId: cve.cve_id,
    slug: cve.slug,
    tituloEs: cve.titulo_es,
    resumenEjecutivo: cve.resumen_ejecutivo,
    cvssScore: cve.cvss_score,
    severidad: cve.severidad,
    tieneParche: cve.tiene_parche,
    tieneExploit: cve.tiene_exploit,
    tags: cve.tags || [],
    fechaPublicacion: new Date(cve.fecha_publicacion),
  });

  return (
    <div className="relative w-full min-h-screen overflow-hidden">
      {/* Background Animated Premium Grid with Radar effect */}
      <div className="absolute inset-0 z-0 bg-premium-grid animate-[grid-move_30s_linear_infinite] opacity-30 [mask-image:linear-gradient(to_bottom,white_10%,transparent_80%)]" />
      <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-accent-purple/10 blur-[150px] rounded-full pointer-events-none" />
      
      {/* Sonar / Radar rings (God Mode) */}
      <div className="absolute top-[8%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] border border-accent-cyan/10 rounded-full animate-[spin_10s_linear_infinite] [mask-image:radial-gradient(ellipse_at_center,transparent_40%,black_100%)] pointer-events-none" />
      <div className="absolute top-[13%] left-1/2 -translate-x-1/2 w-[400px] h-[400px] border border-accent-brand/20 rounded-full animate-[spin_15s_linear_infinite_reverse] [mask-image:radial-gradient(ellipse_at_center,transparent_40%,black_100%)] pointer-events-none" />

      <div className="relative z-10 container mx-auto px-4 md:px-6 pt-24 pb-20">
        
        {/* Elite Hero */}
        <section className="text-center max-w-4xl mx-auto mb-20 relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full glass-card border-accent-brand/30 text-accent-cyan text-xs font-mono font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(34,211,238,0.2)] hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] transition-shadow cursor-default">
            <Radar size={14} className="animate-pulse" />
            Monitoreo Activo de Amenazas
          </div>

          <h1 className="font-display font-bold text-5xl md:text-7xl leading-tight tracking-tight mb-6 text-text-primary">
            Centro de Inteligencia <br />
            <span className="text-gradient drop-shadow-[0_0_30px_rgba(34,211,238,0.3)]">Global en Español</span>
          </h1>

          <p className="text-lg text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            Vulnerabilidades de Día Cero analizadas, evaluadas y traducidas en tiempo real. 
            El escudo definitivo para red teams, analistas y Centros de Operaciones (SOC).
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-16">
            <div className="glass-card rounded-2xl p-6 relative overflow-hidden group hover:-translate-y-1 transition-transform">
              <div className="absolute inset-0 bg-accent-cyan/5 group-hover:bg-accent-cyan/10 transition-colors" />
              <div className="relative z-10 hidden md:flex w-12 h-12 bg-accent-cyan/10 rounded-full items-center justify-center mb-4 mx-auto border border-accent-cyan/20">
                <Activity className="text-accent-cyan" size={24} />
              </div>
              <div className="font-mono text-4xl font-bold text-text-primary mb-1">
                {loading ? "—" : stats.total.toLocaleString()}
              </div>
              <div className="text-xs text-text-secondary uppercase tracking-widest font-bold">CVEs Monitorizados</div>
            </div>
            
            <div className="glass-card rounded-2xl p-6 relative overflow-hidden group border border-severity-critical/20 glow-red hover:-translate-y-1 transition-transform">
              <div className="absolute inset-0 bg-severity-critical/5 group-hover:bg-severity-critical/10 transition-colors" />
              <div className="relative z-10 hidden md:flex w-12 h-12 bg-severity-critical/10 rounded-full items-center justify-center mb-4 mx-auto border border-severity-critical/20 shadow-[0_0_15px_rgba(255,180,171,0.2)]">
                <ShieldAlert className="text-severity-critical" size={24} />
              </div>
              <div className="font-mono text-4xl font-bold text-text-primary mb-1 drop-shadow-[0_0_10px_rgba(255,180,171,0.5)]">
                {loading ? "—" : stats.critical.toLocaleString()}
              </div>
              <div className="text-xs text-severity-critical/80 uppercase tracking-widest font-bold">Nivel Crítico</div>
            </div>
            
            <div className="glass-card rounded-2xl p-6 relative overflow-hidden group border border-[#f97316]/20 hover:-translate-y-1 transition-transform">
              <div className="absolute inset-0 bg-[#f97316]/5 group-hover:bg-[#f97316]/10 transition-colors" />
              <div className="relative z-10 hidden md:flex w-12 h-12 bg-[#f97316]/10 rounded-full items-center justify-center mb-4 mx-auto border border-[#f97316]/20">
                <Crosshair className="text-[#f97316]" size={24} />
              </div>
              <div className="font-mono text-4xl font-bold text-text-primary mb-1">
                {loading ? "—" : stats.exploits.toLocaleString()}
              </div>
              <div className="text-xs text-[#f97316]/80 uppercase tracking-widest font-bold">Exploits Activos</div>
            </div>
          </div>
        </section>

        {/* Dashboard Feed Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display font-semibold text-2xl text-text-primary flex items-center gap-2">
                Últimas Alertas Críticas
              </h2>
              <Link
                href="/cve"
                className="text-sm px-4 py-2 border border-border/50 rounded-lg glass-card hover:border-accent-cyan/40 hover:text-accent-cyan transition-colors"
              >
                Ver matriz completa
              </Link>
            </div>

            <div className="flex flex-col gap-4">
              {loading ? (
                <div className="py-24 flex items-center justify-center gap-3 glass-card rounded-xl">
                  <Loader2 className="animate-spin text-accent-cyan" size={28} />
                  <span className="text-text-secondary text-lg">Inicializando enlace de datos...</span>
                </div>
              ) : cves.length === 0 ? (
                <div className="py-24 text-center glass-card rounded-xl">
                  <p className="text-text-secondary">Sistemas seguros. No se detectan anomalías.</p>
                </div>
              ) : (
                cves.map((cve) => (
                  <CVECard key={cve.cve_id} {...mapCveToCard(cve)} />
                ))
              )}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            
            {/* Live Terminal (God Mode) */}
            <div className="glass-card rounded-xl p-0 overflow-hidden border border-border/50 bg-[#040814]">
              <div className="bg-bg-secondary px-4 py-2 border-b border-border/50 flex items-center gap-2">
                <TerminalSquare size={14} className="text-text-secondary" />
                <span className="text-xs font-mono text-text-secondary tracking-widest uppercase">Console / Live Feed</span>
              </div>
              <div ref={terminalContainerRef} className="p-4 h-48 overflow-y-auto font-mono text-xs flex flex-col gap-2 scroll-smooth">
                {terminalLogs.map((log, i) => (
                  <div key={i} className={`opacity-0 animate-[fade-in_0.5s_forwards] ${log.includes('[ALERTA]') ? 'text-severity-critical font-bold drop-shadow-[0_0_5px_rgba(255,180,171,0.8)]' : log.includes('SYS') ? 'text-accent-cyan' : 'text-text-secondary'}`}>
                    <span className="text-border mr-1">❯</span> {log}
                  </div>
                ))}
              </div>
            </div>



            <div className="glass-card rounded-xl p-6 border border-border/50 bg-bg-secondary/40">
              <h3 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-cyan opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-cyan"></span>
                </span>
                Estado de Telemetría
              </h3>
              <div className="flex flex-col gap-3 text-sm font-mono tracking-tight">
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-text-secondary">Red Neuronal</span>
                  <span className="text-accent-cyan drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] font-bold">ACTIVA</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-text-secondary">Daemon Scraper</span>
                  <span className="text-accent-cyan">SINCRONIZADO</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-text-secondary">Protocolo DB</span>
                  <span className="text-accent-cyan">ENCRIPTADO</span>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
