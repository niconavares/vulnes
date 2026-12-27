/** Lo que se escribe en el buscador llega a la base de datos: solo pasan letras, números, espacios, puntos y guiones. */
export const limpia = (texto: string) => texto.replace(/[^\p{L}\p{N} .-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 80);

/** Para meter un texto de fuera en el XML del RSS. */
export const paraXml = (texto: string) => texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const dia = (fecha: string) =>
  new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(fecha));

export const nota = (n: number | null) => (n === null ? "?" : n.toLocaleString("es-ES", { minimumFractionDigits: 1 }));

const EN_CRISTIANO: Record<string, string> = {
  "AV:N": "Se ataca por la red",
  "AV:A": "Hay que estar en la misma red",
  "AV:L": "Hay que llegar al propio equipo",
  "AV:P": "Hay que tener el aparato en la mano",
  "AC:H": "Tienen que darse unas condiciones concretas",
  "AT:P": "Tienen que darse unas condiciones concretas",
  "PR:N": "No hace falta cuenta",
  "PR:L": "Basta una cuenta normal",
  "PR:H": "Hace falta una cuenta con privilegios",
  "UI:N": "No hace falta que nadie pique",
  "UI:R": "Una persona tiene que hacer algo",
  "UI:P": "Una persona tiene que hacer algo",
  "UI:A": "Una persona tiene que hacer algo",
};
const DANO: [RegExp, string][] = [[/^V?C:H$/, "leer lo que no debe"], [/^V?I:H$/, "cambiar datos"], [/^V?A:H$/, "tumbar el servicio"]];

/** Traduce un vector CVSS 3 o 4 («AV:N/PR:N…») a frases que se entienden. */
export function enCristiano(vector: string | null): string[] {
  const partes = (vector ?? "").split("/");
  const como = [...new Set(partes.map((p) => EN_CRISTIANO[p]).filter(Boolean))];
  const puede = DANO.filter(([regla]) => partes.some((p) => regla.test(p))).map(([, frase]) => frase);
  if (puede.length) como.push(`Quien entra puede ${puede.join(", ").replace(/, ([^,]*)$/, " y $1")}`);
  return como;
}
