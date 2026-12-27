import { createClient } from "@supabase/supabase-js";
import ejemplo from "../../ejemplo/fichas.json" with { type: "json" };
import { limpia } from "./texto.ts";

export type Explotacion = "activa" | "poc" | "ninguna" | "sin-datos";
export type Gravedad = "CRITICA" | "ALTA" | "MEDIA" | "BAJA";

export interface Ficha {
  cve_id: string;
  publicado: string;
  modificado: string;
  nota: number | null;
  version_cvss: string | null;
  vector: string | null;
  gravedad: Gravedad | null;
  explotacion: Explotacion;
  kev_desde: string | null;
  kev_limite: string | null;
  productos: { marca: string; nombre: string; arreglado: string[] }[];
  original: string;
  titulo: string | null;
  resumen: string | null;
  que_hacer: string[];
  modelo: string | null;
}

export type Punto = Pick<Ficha, "cve_id" | "nota" | "explotacion">;
export type Ver = "todos" | "usandose" | "prueba" | "criticos";
export interface Pregunta { buscar?: string; ver?: Ver; desde?: string; pagina?: number; cuantos?: number }

// Columnas que puede escribir el recogedor. Las demás las calcula la base de datos.
const COLUMNAS = [
  "cve_id", "publicado", "modificado", "nota", "version_cvss", "vector", "gravedad", "explotacion",
  "kev_desde", "kev_limite", "productos", "original", "titulo", "resumen", "que_hacer", "modelo",
] as const;

const DOS_DIAS = 2 * 24 * 60 * 60 * 1000;
const { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY } = process.env;

/** Sin claves de Supabase la web funciona con los datos de `ejemplo/`. */
export const ES_EJEMPLO = !SUPABASE_URL || !SUPABASE_ANON_KEY;

const conexion = (clave: string) => createClient(SUPABASE_URL!, clave, { auth: { persistSession: false } });

const prioridad = (f: Punto) => (f.explotacion === "activa" ? 3 : f.explotacion === "poc" ? 2 : 1);
const noticia = (f: Ficha) => Math.max(Date.parse(f.publicado), f.kev_desde ? Date.parse(f.kev_desde) : 0);
const EJEMPLO = (ejemplo as Ficha[]).toSorted(
  (a, b) => prioridad(b) - prioridad(a) || (b.nota ?? 0) - (a.nota ?? 0) || Date.parse(b.publicado) - Date.parse(a.publicado),
);

/** Los fallos de los dos últimos días con datos, de más nota a menos. */
export async function ventana(): Promise<{ desde: string; hasta: string; puntos: Punto[] }> {
  const porNota = (a: Punto, b: Punto) => (b.nota ?? 0) - (a.nota ?? 0);
  if (ES_EJEMPLO) {
    const hasta = Math.max(...EJEMPLO.map(noticia)), desde = new Date(hasta - DOS_DIAS).toISOString();
    return { desde, hasta: new Date(hasta).toISOString(), puntos: EJEMPLO.filter((f) => noticia(f) > hasta - DOS_DIAS).toSorted(porNota) };
  }
  const bd = conexion(SUPABASE_ANON_KEY!);
  const { data: ultima, error } = await bd.from("fichas").select("noticia").order("noticia", { ascending: false }).limit(1);
  if (error) throw error;
  const hasta = ultima[0]?.noticia ?? new Date().toISOString();
  const desde = new Date(Date.parse(hasta) - DOS_DIAS).toISOString();
  const puntos: Punto[] = [];
  for (let i = 0; ; i += 1000) {   // Supabase da mil filas como mucho cada vez
    const { data, error } = await bd.from("fichas").select("cve_id,nota,explotacion").gt("noticia", desde).order("cve_id").range(i, i + 999);
    if (error) throw error;
    puntos.push(...data);
    if (data.length < 1000) return { desde, hasta, puntos: puntos.toSorted(porNota) };
  }
}

/** Una página de fallos. Primero lo que ya se está usando; después, por nota. */
export async function lista({ buscar = "", ver = "todos", desde, pagina = 1, cuantos = 20 }: Pregunta) {
  const texto = limpia(buscar), salta = (pagina - 1) * cuantos;
  if (ES_EJEMPLO) {
    const t = texto.toLowerCase();
    const encajan = EJEMPLO.filter((f) =>
      (!desde || noticia(f) > Date.parse(desde)) &&
      (ver === "todos" || (ver === "usandose" && f.explotacion === "activa") || (ver === "prueba" && f.explotacion === "poc") || (ver === "criticos" && f.gravedad === "CRITICA")) &&
      (!t || [f.cve_id, f.titulo ?? "", JSON.stringify(f.productos), f.original].join(" ").toLowerCase().includes(t)));
    return { total: encajan.length, fichas: encajan.slice(salta, salta + cuantos) };
  }
  let pregunta = conexion(SUPABASE_ANON_KEY!).from("fichas").select("*", { count: "exact" });
  if (desde) pregunta = pregunta.gt("noticia", desde);
  if (ver === "usandose") pregunta = pregunta.eq("explotacion", "activa");
  if (ver === "prueba") pregunta = pregunta.eq("explotacion", "poc");
  if (ver === "criticos") pregunta = pregunta.eq("gravedad", "CRITICA");
  if (texto) pregunta = pregunta.ilike("busca", `%${texto}%`);
  const { data, count, error } = await pregunta
    .order("prioridad", { ascending: false }).order("nota", { ascending: false }).order("publicado", { ascending: false })
    .range(salta, salta + cuantos - 1);
  if (error) throw error;
  return { total: count ?? 0, fichas: data as Ficha[] };
}

export async function una(id: string): Promise<Ficha | null> {
  if (!/^CVE-\d{4}-\d{4,}$/.test(id)) return null;
  if (ES_EJEMPLO) return EJEMPLO.find((f) => f.cve_id === id) ?? null;
  const { data, error } = await conexion(SUPABASE_ANON_KEY!).from("fichas").select("*").eq("cve_id", id).maybeSingle();
  if (error) throw error;
  return data;
}

/** Guarda una ficha del recogedor. Lo que no traiga se queda como estaba. */
export async function guarda(cuerpo: Record<string, unknown>) {
  const ficha = Object.fromEntries(COLUMNAS.filter((c) => c in cuerpo).map((c) => [c, cuerpo[c]]));
  const { error } = await conexion(SUPABASE_SERVICE_ROLE_KEY!).from("fichas").upsert({ ...ficha, guardado: new Date().toISOString() }, { onConflict: "cve_id" });
  return error;
}
