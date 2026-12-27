import type { Metadata } from "next";
import { PorNota } from "@/componentes/Puntos";
import { ventana } from "@/lib/datos";
import { dia } from "@/lib/texto";

export const metadata: Metadata = { title: "Cifras" };

export default async function Cifras() {
  const { hasta, puntos } = await ventana();
  const urge = puntos.filter((p) => p.explotacion === "activa"), critico = (p: { nota: number | null }) => (p.nota ?? 0) >= 9;
  const filas: [string, number, number][] = [
    ["Críticos, de 9 a 10", puntos.filter(critico).length, urge.filter(critico).length],
    ["Altos, de 7 a 8,9", puntos.filter((p) => !critico(p)).length, urge.filter((p) => !critico(p)).length],
  ];
  return (
    <>
      <h1>La nota no dice qué<br /><em>se está usando.</em></h1>
      <p className="entrada">Cada punto es un fallo grave de los dos últimos días, puesto encima de su nota. En naranja, los que CISA ha visto en ataques reales. Datos hasta el {dia(hasta)}.</p>
      <PorNota puntos={puntos} />
      <table>
        <thead><tr><th>Nota</th><th>Fallos</th><th>Se están usando ya</th></tr></thead>
        <tbody>{filas.map(([t, todos, usandose]) => <tr key={t}><td>{t}</td><td>{todos.toLocaleString("es-ES")}</td><td>{usandose}</td></tr>)}</tbody>
      </table>
    </>
  );
}
