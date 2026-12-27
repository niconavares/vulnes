import assert from "node:assert/strict";
import { test } from "node:test";
import { ES_EJEMPLO, lista, una, ventana } from "../src/lib/datos.ts";

test("sin claves de Supabase usa los datos de ejemplo", () => assert.equal(ES_EJEMPLO, true));

test("los números del LEEME salen de los datos", async () => {
  const { puntos } = await ventana();
  assert.equal(puntos.length, 726);
  assert.equal(puntos.filter((p) => p.explotacion === "activa").length, 6);
  const ios = puntos.find((p) => p.cve_id === "CVE-2026-145459")!;
  assert.equal(puntos.filter((p) => p.nota! > ios.nota!).length, 714);
});

test("lo que ya se usa va delante, aunque tenga peor nota", async () => {
  const { fichas } = await lista({ cuantos: 7 });
  assert.deepEqual(fichas.map((f) => f.nota), [10, 9.8, 9.1, 8.7, 8.1, 7, 10]);
  assert.deepEqual(fichas.map((f) => f.explotacion), [...Array(6).fill("activa"), "poc"]);
});

test("busca por marca, por producto y por código", async () => {
  for (const [buscar, cve] of [["Six Apart", "CVE-2026-125615"], ["ipados", "CVE-2026-145459"], ["cve-2026-138442", "CVE-2026-138442"]]) {
    assert.ok((await lista({ buscar })).fichas.some((f) => f.cve_id === cve), buscar);
  }
});

test("las páginas no repiten ni se saltan nada", async () => {
  const vistos = new Set<string>();
  for (let pagina = 1; pagina <= 8; pagina++) (await lista({ ver: "prueba", pagina })).fichas.forEach((f) => vistos.add(f.cve_id));
  assert.equal(vistos.size, (await lista({ ver: "prueba" })).total);
});

test("una dirección rara no encuentra nada", async () => {
  for (const id of ["../../etc", "CVE-2026-1", "cve_id=eq.1", ""]) assert.equal(await una(id), null);
});
