"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BarChartCVEs, SeverityDonut } from "@/components/stats/StatsChart";
import { Loader2 } from "lucide-react";

export default function StatsPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    async function fetchStats() {
      const res = await fetch("/api/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="py-32 flex items-center justify-center gap-3">
          <Loader2 className="animate-spin text-accent-cyan" size={32} />
          <span className="text-text-secondary text-lg">Cargando estadísticas...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      <header className="mb-12">
        <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
          Dashboard de Inteligencia
        </h1>
        <p className="text-text-secondary text-lg max-w-3xl">
          Visualización de tendencias, severidad y estadísticas de las
          vulnerabilidades procesadas. Datos en tiempo real desde Supabase.
        </p>
      </header>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="glass-card rounded-xl p-6 text-center border-t-2 border-t-accent-cyan">
          <span className="font-mono text-4xl font-bold text-accent-cyan">{stats?.totalCVEs || 0}</span>
          <p className="text-text-secondary text-sm mt-1 uppercase tracking-wider font-bold">Total CVEs</p>
        </div>
        <div className="glass-card rounded-xl p-6 text-center border-t-2 border-t-severity-critical">
          <span className="font-mono text-4xl font-bold text-severity-critical">{stats?.criticalThisWeek || 0}</span>
          <p className="text-text-secondary text-sm mt-1 uppercase tracking-wider font-bold">Críticos esta semana</p>
        </div>
        <div className="glass-card rounded-xl p-6 text-center border-t-2 border-t-[#ff9500]">
          <span className="font-mono text-4xl font-bold text-[#ff9500]">{stats?.withExploit || 0}</span>
          <p className="text-text-secondary text-sm mt-1 uppercase tracking-wider font-bold">Con Exploit</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="glass-card rounded-xl p-6">
          <h3 className="font-display font-bold text-xl mb-6">
            CVEs por Día
          </h3>
          <BarChartCVEs data={stats?.barData || []} />
        </div>

        <div className="glass-card rounded-xl p-6">
          <h3 className="font-display font-bold text-xl mb-6">
            Distribución por Severidad
          </h3>
          <SeverityDonut data={stats?.pieData || []} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card rounded-xl p-6 md:col-span-2">
          <h3 className="font-display font-bold text-xl mb-6 border-b border-border pb-4">
            Top Vendors Afectados
          </h3>
          <div className="space-y-4">
            {(stats?.topVendors || []).map((vendor: any, i: number) => (
              <div
                key={vendor.name}
                className="flex justify-between items-center bg-bg-secondary p-3 rounded"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-text-secondary w-6">
                    #{i + 1}
                  </span>
                  <span className="font-bold">{vendor.name}</span>
                </div>
                <span className="font-mono text-accent-cyan bg-accent-cyan/10 px-2 py-1 rounded text-xs">
                  {vendor.count} CVEs
                </span>
              </div>
            ))}
            {(!stats?.topVendors || stats.topVendors.length === 0) && (
              <p className="text-text-secondary text-sm text-center py-4">
                No hay datos de vendors todavía.
              </p>
            )}
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 bg-accent-purple/5 border-t-2 border-t-accent-purple">
          <h3 className="font-display font-bold text-xl mb-4">
            Insight Automático
          </h3>
          <p className="text-text-secondary text-sm leading-relaxed mb-6">
            {stats && stats.criticalThisWeek > 3
              ? `⚠️ Semana de alto riesgo: ${stats.criticalThisWeek} vulnerabilidades críticas detectadas. Se recomienda priorizar la revisión de parches en infraestructura perimetral (VPNs, Firewalls, Gateways).`
              : stats && stats.withExploit > 0
              ? `${stats.withExploit} vulnerabilidades con exploit público activo. Revisa la sección de Exploits para priorizar mitigación.`
              : "Los sistemas están relativamente estables esta semana. Mantén la vigilancia activa."}
          </p>
          <a
            href="/exploits"
            className="w-full text-center py-2 bg-accent-purple hover:bg-accent-purple/80 text-white font-bold rounded-lg transition-colors text-sm shadow-[0_0_15px_rgba(124,58,237,0.3)] block"
          >
            Ver Exploits Activos
          </a>
        </div>
      </div>
    </div>
  );
}
