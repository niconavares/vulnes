import Link from "next/link";
import type { Ficha } from "@/lib/datos";
import { nota } from "@/lib/texto";

export const nombre = (f: Ficha) => f.productos.map((p) => (p.nombre.startsWith(p.marca) ? p.nombre : `${p.marca} ${p.nombre}`))[0] ?? f.cve_id;

/** La nota y su regla de diez puntos. */
export function Nota({ f }: { f: Ficha }) {
  return (
    <div className="nota" title={`CVSS ${f.version_cvss}: ${nota(f.nota)} de 10`}>
      <b>{nota(f.nota)}</b>
      <span aria-hidden>
        {Array.from({ length: 10 }, (_, i) => <i key={i} style={{ opacity: 0.16 + 0.84 * Math.min(Math.max((f.nota ?? 0) - i, 0), 1) }} />)}
      </span>
    </div>
  );
}

const ESTADO: Partial<Record<Ficha["explotacion"], string>> = { activa: "Se está usando ya", poc: "Hay una prueba pública" };

/** Qué prisa corre y, al lado, lo siguiente que uno quiere saber. */
export function Estado({ f, detalle }: { f: Ficha; detalle: string }) {
  const texto = ESTADO[f.explotacion];
  return texto && <p className={f.explotacion === "activa" ? "estado urge" : "estado"}><b>{texto}</b> {detalle}</p>;
}

function arreglo(f: Ficha) {
  const versiones = [...new Set(f.productos.flatMap((p) => p.arreglado))];
  if (!versiones.length) return "La ficha no dice qué versión lo arregla";
  return versiones.length === 1 ? `Arreglado en ${versiones[0]}` : `Hay ${versiones.length} versiones arregladas`;
}

export default function Fallo({ f }: { f: Ficha }) {
  return (
    <li className="fallo">
      <Nota f={f} />
      <div>
        <h3><Link href={`/cve/${f.cve_id}`}>{f.titulo ?? nombre(f)}</Link></h3>
        {f.resumen ? <p>{f.resumen}</p> : <p lang="en" className="ingles">{f.original}</p>}
        <p className="mono">{f.cve_id}{f.titulo && ` · ${nombre(f)}`}</p>
      </div>
      <Estado f={f} detalle={arreglo(f)} />
    </li>
  );
}
