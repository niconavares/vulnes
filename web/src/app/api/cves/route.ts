import type { NextRequest } from "next/server";
import { lista, type Ver } from "@/lib/datos";

const VER: Ver[] = ["todos", "usandose", "prueba", "criticos"];

/** GET /api/cves?buscar=apple&ver=usandose&pagina=1 */
export async function GET({ nextUrl: { searchParams: q } }: NextRequest) {
  const pagina = Math.min(Math.max(Number.parseInt(q.get("pagina") ?? "1") || 1, 1), 10_000);
  const ver = VER.find((v) => v === q.get("ver")) ?? "todos";
  return Response.json({ pagina, ...(await lista({ buscar: q.get("buscar") ?? "", ver, pagina, cuantos: 50 })) });
}
