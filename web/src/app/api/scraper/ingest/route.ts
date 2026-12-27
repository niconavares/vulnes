import { createHash, timingSafeEqual } from "node:crypto";
import { ES_EJEMPLO, guarda } from "@/lib/datos";

const resumen = (texto: string) => createHash("sha256").update(texto).digest();

/** Aquí solo escribe el recogedor, con su clave. */
export async function POST(peticion: Request) {
  const secreto = process.env.SCRAPER_SECRET;
  const llega = peticion.headers.get("authorization") ?? "";
  if (!secreto || !timingSafeEqual(resumen(llega), resumen(`Bearer ${secreto}`))) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  if (ES_EJEMPLO) return Response.json({ error: "Falta configurar Supabase" }, { status: 503 });

  const cuerpo = await peticion.json().catch(() => null);
  if (typeof cuerpo?.cve_id !== "string") return Response.json({ error: "Falta cve_id" }, { status: 400 });

  const error = await guarda(cuerpo);
  if (!error) return Response.json({ guardado: cuerpo.cve_id });
  console.error("No se ha guardado", cuerpo.cve_id, error.message);
  return Response.json({ error: "No se ha guardado" }, { status: 500 });
}
