import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {
  const { data: cves } = await supabase
    .from("cves")
    .select("*")
    .eq("publicado", true)
    .order("fecha_publicacion", { ascending: false })
    .limit(20);

  const site_url = process.env.SITE_URL || "https://vulnes.com";

  let rssItems = "";

  if (cves) {
    cves.forEach((cve) => {
      rssItems += `
        <item>
          <title><![CDATA[${cve.cve_id} - ${cve.titulo_es ? cve.titulo_es : "Alerta de Vulnerabilidad"}]]></title>
          <link>${site_url}/cve/${cve.slug}</link>
          <guid>${site_url}/cve/${cve.slug}</guid>
          <pubDate>${new Date(cve.fecha_publicacion).toUTCString()}</pubDate>
          <description><![CDATA[${cve.resumen_ejecutivo}]]></description>
          <category>CVE</category>
        </item>
      `;
    });
  }

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
    <rss version="2.0">
      <channel>
        <title>VulnES - Inteligencia Global de Amenazas</title>
        <link>${site_url}</link>
        <description>Alimentación en tiempo real de vulnerabilidades, Día Ceros y exploits activos extraídos y analizados para el mundo hispanohablante.</description>
        <language>es</language>
        <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
        ${rssItems}
      </channel>
    </rss>
  `;

  return new NextResponse(rssFeed, {
    headers: {
      "Content-Type": "text/xml",
    },
  });
}
