import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    // Total CVEs
    const { count: totalCVEs } = await supabase
      .from("cves")
      .select("*", { count: "exact", head: true })
      .eq("publicado", true);

    // Critical this week
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { count: criticalThisWeek } = await supabase
      .from("cves")
      .select("*", { count: "exact", head: true })
      .eq("severidad", "CRITICO")
      .gte("fecha_publicacion", weekAgo);

    // With exploit
    const { count: withExploit } = await supabase
      .from("cves")
      .select("*", { count: "exact", head: true })
      .eq("tiene_exploit", true);

    // By severity (last 90 days — sufficient for charts, avoids full-table scan)
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
    const { data: allCves } = await supabase
      .from("cves")
      .select("severidad, fecha_publicacion, cvss_score, productos_afectados")
      .eq("publicado", true)
      .gte("fecha_publicacion", ninetyDaysAgo);

    const severityBreakdown = {
      CRITICO: 0,
      ALTO: 0,
      MEDIO: 0,
      BAJO: 0,
    };

    const dailyCounts: Record<string, { count: number; severity: string }> = {};
    const vendorCounts: Record<string, number> = {};

    allCves?.forEach((cve) => {
      // Severity count
      if (cve.severidad in severityBreakdown) {
        severityBreakdown[cve.severidad as keyof typeof severityBreakdown]++;
      }

      // Daily counts (last 7 days)
      const date = new Date(cve.fecha_publicacion);
      const dayKey = date.toLocaleDateString("es-ES", { weekday: "short" });
      if (!dailyCounts[dayKey]) {
        dailyCounts[dayKey] = { count: 0, severity: cve.severidad };
      }
      dailyCounts[dayKey].count++;

      // Vendor counts
      const products = cve.productos_afectados as any[];
      if (Array.isArray(products)) {
        products.forEach((p: any) => {
          const vendor = p.vendor || "Desconocido";
          vendorCounts[vendor] = (vendorCounts[vendor] || 0) + 1;
        });
      }
    });

    const topVendors = Object.entries(vendorCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    const barData = Object.entries(dailyCounts).map(([date, data]) => ({
      date,
      count: data.count,
      severity: data.severity,
    }));

    const pieData = [
      { name: "Crítico", value: severityBreakdown.CRITICO },
      { name: "Alto", value: severityBreakdown.ALTO },
      { name: "Medio", value: severityBreakdown.MEDIO },
      { name: "Bajo", value: severityBreakdown.BAJO },
    ];

    return NextResponse.json({
      totalCVEs: totalCVEs || 0,
      criticalThisWeek: criticalThisWeek || 0,
      withExploit: withExploit || 0,
      barData,
      pieData,
      topVendors,
    });
  } catch (error) {
    console.error("Stats API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
