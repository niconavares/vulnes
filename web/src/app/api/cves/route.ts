import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "20") || 20, 1), 100);
    const page = Math.max(parseInt(searchParams.get("page") || "1") || 1, 1);
    const severity = searchParams.get("severity");
    const search = searchParams.get("search");
    const exploitsOnly = searchParams.get("exploits") === "true";

    const offset = (page - 1) * limit;

    let query = supabase
      .from("cves")
      .select("*", { count: "exact" })
      .eq("publicado", true)
      .order("fecha_publicacion", { ascending: false })
      .range(offset, offset + limit - 1);

    if (severity && severity !== "TODOS") {
      query = query.eq("severidad", severity);
    }

    if (exploitsOnly) {
      query = query.eq("tiene_exploit", true);
    }

    if (search) {
      query = query.or(
        `cve_id.ilike.%${search}%,titulo_es.ilike.%${search}%,resumen_ejecutivo.ilike.%${search}%`
      );
    }

    const { data: cves, count, error } = await query;

    if (error) throw error;

    return NextResponse.json({
      data: cves,
      pagination: {
        total: count || 0,
        page,
        limit,
        pages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error) {
    console.error("CVE API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
