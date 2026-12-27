import assert from "node:assert/strict";
import { test } from "node:test";
import { enCristiano, limpia, nota, paraXml } from "../src/lib/texto.ts";

test("en la búsqueda solo pasan letras, números, espacios, puntos y guiones", () => {
  assert.equal(limpia("  Móvil 27.3.1 "), "Móvil 27.3.1");
  assert.equal(limpia("CVE-2026-145459"), "CVE-2026-145459");
  assert.equal(limpia("x%,gravedad.eq.BAJA)*_"), "x gravedad.eq.BAJA");
  assert.equal(limpia("a".repeat(500)).length, 80);
});

test("un texto de fuera no rompe el RSS", () => {
  assert.equal(paraXml(`]]></item><script>"&'`), "]]&#62;&#60;/item&#62;&#60;script&#62;&#34;&#38;&#39;");
});

test("explica un vector CVSS 3", () => {
  assert.deepEqual(enCristiano("CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N"), [
    "Se ataca por la red", "No hace falta cuenta", "No hace falta que nadie pique", "Quien entra puede leer lo que no debe y cambiar datos",
  ]);
});

test("explica un vector CVSS 4 sin confundirse con lo que alcanza a otros sistemas", () => {
  assert.deepEqual(enCristiano("CVSS:4.0/AV:L/AC:L/AT:P/PR:L/UI:A/VC:N/VI:N/VA:H/SC:H/SI:H/SA:N/E:X"), [
    "Hay que llegar al propio equipo", "Tienen que darse unas condiciones concretas", "Basta una cuenta normal",
    "Una persona tiene que hacer algo", "Quien entra puede tumbar el servicio",
  ]);
  assert.deepEqual(enCristiano(null), []);
});

test("la nota va con coma y un decimal", () => {
  assert.deepEqual([nota(10), nota(7), nota(8.7), nota(null)], ["10,0", "7,0", "8,7", "?"]);
});
