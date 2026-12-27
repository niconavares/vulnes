import { lista } from "@/lib/datos";
import { paraXml } from "@/lib/texto";

export const dynamic = "force-dynamic";

export async function GET() {
  const web = process.env.SITE_URL ?? "http://localhost:3000";
  const { fichas } = await lista({ cuantos: 30 });
  const entradas = fichas.map((f) => `
    <item>
      <title>${paraXml(`${f.cve_id}: ${f.titulo ?? f.original.slice(0, 120)}`)}</title>
      <link>${web}/cve/${f.cve_id}</link>
      <guid>${web}/cve/${f.cve_id}</guid>
      <pubDate>${new Date(f.publicado).toUTCString()}</pubDate>
      <description>${paraXml(f.resumen ?? f.original)}</description>
    </item>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>VulnES</title>
    <link>${web}</link>
    <description>Los fallos graves que publica NVD, en español. Primero los que ya se están usando.</description>
    <language>es</language>${entradas.join("")}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
