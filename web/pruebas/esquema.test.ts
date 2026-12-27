import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import ejemplo from "../ejemplo/fichas.json" with { type: "json" };

// Un PostgreSQL de verdad, en memoria, con los papeles que ya trae Supabase
const bd = new PGlite();
const como = async <T>(papel: string, sql: string, datos: unknown[] = []) => {
  await bd.exec(`set role ${papel}`);
  try { return (await bd.query<T>(sql, datos)).rows; } finally { await bd.exec("reset role"); }
};
const METE = "insert into fichas (cve_id, publicado, modificado, nota, explotacion, kev_desde, productos, original) values ($1, $2, $3, $4, $5, $6, $7, $8)";
const fila = (f: (typeof ejemplo)[number]) => [f.cve_id, f.publicado, f.modificado, f.nota, f.explotacion, f.kev_desde, JSON.stringify(f.productos), f.original];

before(async () => {
  await bd.exec("create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;");
  await bd.exec("alter default privileges in schema public grant all on tables to anon, authenticated, service_role;");   // así viene Supabase
  const esquema = readFileSync(new URL("../../supabase/esquema.sql", import.meta.url), "utf8");
  await bd.exec(esquema);
  await bd.exec(esquema);   // se puede repetir
  for (const f of ejemplo) await como("service_role", METE, fila(f));
});

test("cualquiera puede leer", async () => {
  assert.equal((await como<{ n: number }>("anon", "select count(*)::int n from fichas"))[0].n, ejemplo.length);
});

test("con la clave pública no se puede escribir, cambiar ni borrar", async () => {
  await assert.rejects(como("anon", METE, fila({ ...ejemplo[0], cve_id: "CVE-2026-999999" })), /permission denied/);
  await assert.rejects(como("anon", "update fichas set nota = 1"), /permission denied/);
  await assert.rejects(como("anon", "delete from fichas"), /permission denied/);
  await assert.rejects(como("authenticated", "truncate fichas"), /permission denied/);
});

test("lo que ya se usa sale primero", async () => {
  const filas = await como<{ cve_id: string }>("anon", "select cve_id from fichas order by prioridad desc, nota desc, publicado desc limit 6");
  assert.deepEqual(filas.map((f) => f.cve_id), ["CVE-2026-138442", "CVE-2026-125615", "CVE-2026-156441", "CVE-2026-144980", "CVE-2026-156442", "CVE-2026-145459"]);
});

test("un fallo vuelve a ser noticia el día que CISA lo marca", async () => {
  const [f] = await como<{ noticia: Date }>("anon", "select noticia from fichas where cve_id = 'CVE-2026-125615'");
  assert.equal(f.noticia.toISOString(), "2026-12-23T00:00:00.000Z");   // se publicó el 1
});

test("se puede buscar por marca", async () => {
  const filas = await como<{ cve_id: string }>("anon", "select cve_id from fichas where busca ilike '%six apart%'");
  const suyos = ejemplo.filter((f) => f.productos.some((p) => p.marca.startsWith("Six Apart"))).map((f) => f.cve_id);
  assert.deepEqual(filas.map((f) => f.cve_id).sort(), suyos.sort());
});

test("la base de datos no admite cualquier cosa", async () => {
  for (const mal of [{ cve_id: "<script>" }, { nota: 11 }, { explotacion: "seguro que sí" }]) {
    await assert.rejects(como("service_role", METE, fila({ ...ejemplo[0], cve_id: "CVE-2026-999999", ...mal } as (typeof ejemplo)[number])), /violates check|overflow/);
  }
});
