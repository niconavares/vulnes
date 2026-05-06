"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import CVECard, { CVECardProps } from "@/components/cve/CVECard";
import { Search, SlidersHorizontal, Loader2 } from "lucide-react";

const severidadOptions = ["TODOS", "CRITICO", "ALTO", "MEDIO", "BAJO"];

export default function CVEListPage() {
  const [cves, setCves] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterSev, setFilterSev] = useState("TODOS");
  const [page, setPage] = useState(1);
  const limit = 10;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    async function fetchCVEs() {
      setLoading(true);
      const offset = (page - 1) * limit;

      let query = supabase
        .from("cves")
        .select("*", { count: "exact" })
        .eq("publicado", true)
        .order("fecha_publicacion", { ascending: false })
        .range(offset, offset + limit - 1);

      if (filterSev !== "TODOS") {
        query = query.eq("severidad", filterSev);
      }

      if (debouncedSearch) {
        query = query.or(
          `cve_id.ilike.%${debouncedSearch}%,titulo_es.ilike.%${debouncedSearch}%,resumen_ejecutivo.ilike.%${debouncedSearch}%`
        );
      }

      const { data, count, error } = await query;

      if (!error && data) {
        setCves(data);
        setTotal(count || 0);
      }

      setLoading(false);
    }

    fetchCVEs();
  }, [debouncedSearch, filterSev, page]);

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

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      <header className="mb-10">
        <h1 className="text-3xl md:text-5xl font-display font-bold mb-4 leading-tight">
          Base de Datos de Vulnerabilidades
        </h1>
        <p className="text-text-secondary text-base md:text-lg max-w-3xl">
          Explora los CVEs más críticos, con análisis técnico en español y
          detalles de mitigación actualizados por inteligencia artificial.
        </p>
      </header>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
          />
          <input
            type="text"
            placeholder="Buscar por CVE ID, título o descripción..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-3 rounded-lg bg-bg-secondary border border-border text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent-cyan/50 transition-colors text-sm"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <SlidersHorizontal
            size={16}
            className="text-text-secondary hidden sm:block"
          />
          {severidadOptions.map((sev) => (
            <button
              key={sev}
              onClick={() => {
                setFilterSev(sev);
                setPage(1);
              }}
              className={`px-3 py-2 text-xs font-bold rounded-lg border transition-colors ${
                filterSev === sev
                  ? "bg-accent-cyan/10 border-accent-cyan/40 text-accent-cyan"
                  : "bg-bg-secondary border-border text-text-secondary hover:text-text-primary hover:border-border"
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {loading ? (
          <div className="py-20 flex items-center justify-center gap-3 glass-card rounded-xl">
            <Loader2 className="animate-spin text-accent-cyan" size={24} />
            <span className="text-text-secondary">Cargando CVEs...</span>
          </div>
        ) : cves.length === 0 ? (
          <div className="py-20 text-center glass-card rounded-xl">
            <p className="text-text-secondary text-lg">
              No se encontraron vulnerabilidades con esos filtros.
            </p>
            <p className="text-text-secondary/50 text-sm mt-2">
              Intenta con otros términos o cambia la severidad.
            </p>
          </div>
        ) : (
          cves.map((cve) => (
            <CVECard key={cve.cve_id} {...mapCveToCard(cve)} />
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm border border-border rounded-lg glass-card hover:bg-bg-card-hover transition-colors disabled:opacity-30"
          >
            ← Anterior
          </button>
          <span className="text-text-secondary text-sm font-mono px-4">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 text-sm border border-border rounded-lg glass-card hover:bg-bg-card-hover transition-colors disabled:opacity-30"
          >
            Siguiente →
          </button>
        </div>
      )}

      {/* Count */}
      <div className="mt-4 text-center">
        <span className="text-text-secondary text-sm">
          {loading ? "..." : `Mostrando ${cves.length} de ${total} vulnerabilidades`}
        </span>
      </div>
    </div>
  );
}
