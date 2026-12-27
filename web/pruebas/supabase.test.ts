import assert from "node:assert/strict";
import { test } from "node:test";

// Con claves puestas, la web pregunta a Supabase. Aquí contesta una de mentira que apunta lo que le piden.
Object.assign(process.env, { SUPABASE_URL: "http://bd.test", SUPABASE_ANON_KEY: "publica", SUPABASE_SERVICE_ROLE_KEY: "de-servicio" });
const pedidos: { url: URL; metodo: string; clave: string | null; cuerpo: string }[] = [];
let filas: unknown[] = [];
globalThis.fetch = async (url, opciones) => {
  const cabeceras = new Headers(opciones?.headers);
  pedidos.push({ url: new URL(String(url)), metodo: opciones?.method ?? "GET", clave: cabeceras.get("apikey"), cuerpo: String(opciones?.body ?? "") });
  return Response.json(filas, { headers: { "Content-Range": `0-0/${filas.length}` } });
};
const { ES_EJEMPLO, guarda, lista } = await import("../src/lib/datos.ts");

test("leer usa la clave pública y ordena por prisa y luego por nota", async () => {
  pedidos.length = 0;
  await lista({ ver: "usandose", buscar: "apple", pagina: 2, cuantos: 10 });
  const q = pedidos[0].url.searchParams;
  assert.equal(ES_EJEMPLO, false);
  assert.equal(pedidos[0].clave, "publica");
  assert.equal(q.get("order"), "prioridad.desc,nota.desc,publicado.desc");
  assert.deepEqual([q.get("explotacion"), q.get("busca"), q.get("offset"), q.get("limit")], ["eq.activa", "ilike.%apple%", "10", "10"]);
});

test("una búsqueda con trampa no añade filtros", async () => {
  pedidos.length = 0;
  await lista({ buscar: "x%,explotacion.eq.activa)&select=*" });
  assert.deepEqual([...pedidos[0].url.searchParams.keys()].sort(), ["busca", "limit", "offset", "order", "select"]);
  assert.equal(pedidos[0].url.searchParams.get("busca"), "ilike.%x explotacion.eq.activa select%");
});

test("guardar usa la clave de servicio y solo toca las columnas que tocan", async () => {
  pedidos.length = 0;
  await guarda({ cve_id: "CVE-2026-145459", nota: 7, prioridad: 9, otra: "cosa" });
  const [p] = pedidos;
  assert.deepEqual([p.metodo, p.clave, p.url.searchParams.get("on_conflict")], ["POST", "de-servicio", "cve_id"]);
  assert.deepEqual(Object.keys(JSON.parse(p.cuerpo)).sort(), ["cve_id", "guardado", "nota"]);   // sin titulo: se queda el que hubiera
});
