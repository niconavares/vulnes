import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Estado, nombre, Nota } from "@/componentes/Fallo";
import { ES_EJEMPLO, una } from "@/lib/datos";
import { dia, enCristiano } from "@/lib/texto";

type Props = { params: Promise<{ id: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: (await params).id });

export default async function UnFallo({ params }: Props) {
  const f = await una((await params).id);
  if (!f) notFound();
  const arreglos = f.productos.filter((p) => p.arreglado.length);

  return (
    <article className="ficha">
      <p className="mono"><Link href="/cve">Todos</Link> / {f.cve_id}</p>
      <h1>{f.titulo ?? nombre(f)}</h1>
      <div className="dos">
        <div>
          {f.resumen && <p className="entrada">{f.resumen}</p>}
          {f.que_hacer.length > 0 && <><h2>Qué hacer</h2><ol className="pasos">{f.que_hacer.map((q) => <li key={q}>{q}</li>)}</ol></>}
          {f.resumen && <p className="firma">{ES_EJEMPLO ? "Texto escrito a mano para este ejemplo." : `Texto escrito por ${f.modelo} a partir del aviso. Puede equivocarse.`} Los datos de al lado son los oficiales.</p>}
          <h2>El aviso, tal cual</h2>
          <blockquote lang="en">{f.original}</blockquote>
          <p><a href={`https://nvd.nist.gov/vuln/detail/${f.cve_id}`}>Verlo en NVD</a></p>
        </div>
        <aside>
          <Nota f={f} />
          <Estado f={f} detalle={f.kev_desde ? `CISA lo marcó el ${dia(f.kev_desde)}.` : "Lo dice CISA en su valoración."} />
          <dl>
            <dt>Cómo se ataca</dt>
            <dd><ul>{enCristiano(f.vector).map((t) => <li key={t}>{t}</li>)}</ul></dd>
            <dt>Afecta a</dt>
            <dd>{f.productos.map((p) => `${p.marca} ${p.nombre}`.trim()).join(", ") || "No lo dice"}</dd>
            <dt>Arreglado en</dt>
            <dd>{arreglos.length ? [...new Set(arreglos.flatMap((p) => p.arreglado))].join(", ") : "La ficha oficial no lo dice"}</dd>
            {f.kev_limite && <><dt>Plazo de CISA</dt><dd>Hasta el {dia(f.kev_limite)}, para los organismos federales de Estados Unidos</dd></>}
            <dt>Publicado</dt>
            <dd>{dia(f.publicado)}</dd>
            {f.vector && <><dt>CVSS {f.version_cvss}</dt><dd className="mono">{f.vector.replace(/(\/[A-Za-z]+:X)+/g, "").replace(/\//g, "/\u200b")}</dd></>}
          </dl>
        </aside>
      </div>
    </article>
  );
}
