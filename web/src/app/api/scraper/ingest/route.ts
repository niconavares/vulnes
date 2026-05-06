import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    if (token !== process.env.SCRAPER_SECRET) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data = await req.json();
    const supabase = createServiceClient();

    const { data: cve, error } = await supabase
      .from("cves")
      .upsert(
        {
          cve_id: data.cveId,
          slug: data.slug,
          titulo_es: data.tituloEs,
          resumen_ejecutivo: data.resumenEjecutivo,
          analisis_tecnico: data.analisisTecnico,
          recomendaciones: data.recomendaciones,
          productos_afectados: data.productosAfectados,
          cvss_score: parseFloat(data.cvssScore),
          severidad: data.severidad,
          tiene_parche: data.tieneParche,
          tiene_exploit: data.tieneExploit,
          tags: data.tags,
          url_nvd: data.urlNvd,
          fecha_publicacion: new Date(data.fechaPublicacion).toISOString(),
          fecha_procesado: new Date().toISOString(),
        },
        { onConflict: "cve_id" }
      )
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, cveId: cve.cve_id });
  } catch (error) {
    console.error("Ingest Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
