import type { Punto } from "@/lib/datos";
import { nota } from "@/lib/texto";

const brillo = (p: Punto) => 0.24 + 0.24 * Math.min(Math.max((p.nota ?? 7) - 7, 0), 3);
const pista = (p: Punto) => `${p.cve_id} · ${nota(p.nota)}${p.explotacion === "activa" ? " · se está usando ya" : ""}`;

/** Un punto por fallo, de más nota a menos. */
export function Campo({ puntos }: { puntos: Punto[] }) {
  return (
    <figure className="campo">
      <div aria-hidden>
        {puntos.map((p, i) => (
          <a key={p.cve_id} href={`/cve/${p.cve_id}`} tabIndex={-1} title={pista(p)} className={p.explotacion === "activa" ? "urge" : undefined}
            style={{ "--b": brillo(p).toFixed(2), "--i": i } as React.CSSProperties} />
        ))}
      </div>
      <figcaption><span>un fallo grave, de más nota a menos</span><span className="urge">se está usando ya</span></figcaption>
    </figure>
  );
}

/** Los mismos puntos, amontonados por nota: del 7,0 al 10,0. */
export function PorNota({ puntos }: { puntos: Punto[] }) {
  const PASO = 11.6, EN_FILA = 3, COLUMNA = PASO * EN_FILA + 2.4;
  const montones = Array.from({ length: 31 }, (_, i) => puntos
    .filter((p) => Math.round(((p.nota ?? 0) - 7) * 10) === i)
    .toSorted((a, b) => Number(b.explotacion === "activa") - Number(a.explotacion === "activa")));
  const filas = Math.max(...montones.map((m) => Math.ceil(m.length / EN_FILA)), 1), alto = filas * PASO, ancho = 31 * COLUMNA;
  return (
    <figure className="montones">
      <svg viewBox={`-2 0 ${ancho + 2} ${alto + 58}`} role="img" aria-label="Fallos graves amontonados por nota. Los que se están usando ya están repartidos entre el 7 y el 10.">
        {montones.flatMap((m, c) => m.map((p, i) => {
          const urge = p.explotacion === "activa";
          return (
            <circle key={p.cve_id} cx={c * COLUMNA + (i % EN_FILA) * PASO + PASO / 2} cy={alto - Math.floor(i / EN_FILA) * PASO - PASO / 2}
              r={urge ? 6.4 : 4.1} fill={urge ? "var(--coral)" : "var(--marfil)"} opacity={urge ? 1 : 0.62}><title>{pista(p)}</title></circle>
          );
        }))}
        {[7, 8, 9, 10].map((n) => <text key={n} x={(n - 7) * 10 * COLUMNA + COLUMNA / 2 - 1} y={alto + 14} textAnchor="middle" dominantBaseline="hanging">{n}</text>)}
      </svg>
      <figcaption><span>un fallo grave</span><span className="urge">se está usando ya</span></figcaption>
    </figure>
  );
}
