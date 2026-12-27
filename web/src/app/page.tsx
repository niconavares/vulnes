import Link from "next/link";
import Fallo from "@/componentes/Fallo";
import { Campo } from "@/componentes/Puntos";
import { lista, ventana } from "@/lib/datos";
import { dia } from "@/lib/texto";

export default async function Hoy() {
  const { desde, hasta, puntos } = await ventana();
  const [primero, despues] = await Promise.all([lista({ ver: "usandose", desde, cuantos: 50 }), lista({ ver: "prueba", desde, cuantos: 6 })]);
  const n = primero.total;

  return (
    <>
      <h1>
        {puntos.length} fallos graves en&nbsp;dos&nbsp;días.<br />
        <em>{n > 1 ? `Estos ${n} van primero.` : n ? "Este va primero." : "Ninguno se está usando, que se sepa."}</em>
      </h1>
      <p className="entrada">
        Se publican más de los que nadie puede mirar. Aquí salen arriba los que ya se están usando en ataques, aunque tengan peor nota. Datos hasta el {dia(hasta)}.
      </p>
      <Campo puntos={puntos} />

      {n > 0 && <section><h2>Primero: ya se están usando</h2><ol className="lista">{primero.fichas.map((f) => <Fallo key={f.cve_id} f={f} />)}</ol></section>}
      {despues.total > 0 && (
        <section>
          <h2>Después: hay una prueba pública</h2>
          <ol className="lista">{despues.fichas.map((f) => <Fallo key={f.cve_id} f={f} />)}</ol>
          <p className="mas"><Link href="/cve?ver=prueba">Ver los {despues.total}</Link></p>
        </section>
      )}
    </>
  );
}
