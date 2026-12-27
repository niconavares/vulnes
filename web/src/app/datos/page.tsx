import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cómo funciona" };

const DATOS = [
  ["La nota y la gravedad", "Quien publica el fallo. NVD la recoge", "No"],
  ["Si se está usando ya", "CISA, en su catálogo de fallos explotados", "No"],
  ["Si hay una prueba pública", "CISA, en su valoración de cada fallo", "No"],
  ["Qué versión lo arregla", "Quien publica el fallo", "No"],
  ["Título, resumen y qué hacer", "Un modelo de lenguaje en el propio equipo", "Sí"],
];

export default function ComoFunciona() {
  return (
    <>
      <h1>Quién pone cada dato</h1>
      <p className="entrada">Los datos son oficiales y el programa no los toca. Un modelo de lenguaje escribe el texto en español, y nada más.</p>
      <table>
        <thead><tr><th>Dato</th><th>Lo pone</th><th>¿Puede ser un error del modelo?</th></tr></thead>
        <tbody>{DATOS.map((fila) => <tr key={fila[0]}>{fila.map((celda) => <td key={celda}>{celda}</td>)}</tr>)}</tbody>
      </table>
      <h2>El freno</h2>
      <p>Si el modelo escribe una versión, un código CVE o un enlace que no está en el aviso, ese texto no se publica. La ficha sale igual, con el aviso en inglés.</p>
      <h2>Lo que no hace</h2>
      <p>No sabe qué programas tienes. No decide por ti. Que un fallo no salga como usado significa que CISA no lo ha marcado, no que nadie lo esté usando.</p>
      <h2>Para programas</h2>
      <p><code>GET /api/cves?buscar=apple&amp;ver=usandose&amp;pagina=1</code></p>
      <p><code>ver</code> admite <code>todos</code>, <code>usandose</code>, <code>prueba</code> y <code>criticos</code>. Da 50 por página. No hay límite de peticiones: si la abres a internet, ponlo delante.</p>
      <h2>Privacidad</h2>
      <p>No pide datos, no usa cookies y no carga nada de otras webs.</p>
    </>
  );
}
