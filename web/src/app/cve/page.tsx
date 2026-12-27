import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import Fallo from "@/componentes/Fallo";
import { lista, type Ver } from "@/lib/datos";

export const metadata: Metadata = { title: "Todos" };

const VER: [Ver, string][] = [["todos", "Todos"], ["usandose", "Se están usando"], ["prueba", "Con prueba pública"], ["criticos", "Críticos"]];
const POR_PAGINA = 20;

export default async function Todos({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const buscar = typeof q.buscar === "string" ? q.buscar : "";
  const ver = VER.find(([v]) => v === q.ver)?.[0] ?? "todos";
  const pagina = Math.max(Number.parseInt(String(q.pagina)) || 1, 1);
  const { total, fichas } = await lista({ buscar, ver, pagina, cuantos: POR_PAGINA });
  const ir = (cambio: Record<string, string>) => `/cve?${new URLSearchParams({ ...(buscar && { buscar }), ...(ver !== "todos" && { ver }), ...cambio })}`;

  return (
    <>
      <h1>Todos los fallos</h1>
      <Form action="/cve" className="buscador">
        <input type="search" name="buscar" defaultValue={buscar} placeholder="Marca, producto o CVE" aria-label="Buscar" />
        {ver !== "todos" && <input type="hidden" name="ver" value={ver} />}
        <button>Buscar</button>
      </Form>
      <nav className="filtros" aria-label="Filtrar">
        {VER.map(([v, texto]) => <Link key={v} href={ir({ ver: v })} aria-current={v === ver ? "page" : undefined}>{texto}</Link>)}
      </nav>
      <p className="mono">{total === 1 ? "1 fallo" : `${total.toLocaleString("es-ES")} fallos`}</p>
      {fichas.length ? <ol className="lista">{fichas.map((f) => <Fallo key={f.cve_id} f={f} />)}</ol> : <p>Nada con ese texto. Prueba con la marca sola, como «apple».</p>}
      {total > POR_PAGINA && (
        <nav className="paginas" aria-label="Páginas">
          {pagina > 1 && <Link href={ir({ pagina: String(pagina - 1) })}>Anterior</Link>}
          <span>{pagina} de {Math.ceil(total / POR_PAGINA)}</span>
          {pagina * POR_PAGINA < total && <Link href={ir({ pagina: String(pagina + 1) })}>Siguiente</Link>}
        </nav>
      )}
    </>
  );
}
