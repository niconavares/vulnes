import Link from "next/link";
import { Shield, Code, Server, Database } from "lucide-react";

export default function ApiDocsPage() {
  return (
    <div className="container mx-auto px-4 md:px-6 py-32 max-w-4xl min-h-screen">
      <Link href="/" className="inline-flex items-center gap-2 mb-12 text-accent-cyan hover:text-accent-brand transition-colors">
        <Shield size={20} />
        <span className="font-display font-bold">Volver al Panel Central</span>
      </Link>
      
      <div className="glass-card p-8 md:p-12 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-brand/10 rounded-full blur-[80px] pointer-events-none" />
        
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-8 text-text-primary text-gradient drop-shadow-md">
          API Pública & Webhooks
        </h1>
        
        <div className="space-y-10 text-text-secondary leading-relaxed">
          <section>
            <p className="text-lg">
              La arquitectura de VulnES está diseñada API-First. Proporcionamos un entorno REST público para que los analistas de seguridad, scripts automatizados e integraciones de SIEM/SOC (Sentinel, Splunk, Elastic) consuman nuestra inteligencia de Día Cero.
            </p>
          </section>

          <section className="glass-card p-6 rounded-xl border border-border/50 bg-bg-secondary/30">
            <h2 className="text-2xl font-bold text-text-primary mb-6 flex items-center gap-2">
              <Database className="text-accent-cyan" /> Endpoints Centrales
            </h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-mono text-accent-brand font-bold bg-accent-brand/10 inline-block px-3 py-1 rounded">GET /api/cves</h3>
                <p className="mt-2 text-sm">
                  Retorna la matriz global de los últimos CVEs publicados, parseados y valorados. Soporta paginación.
                </p>
              </div>
              
              <hr className="border-border/30" />

              <div>
                <h3 className="font-mono text-accent-brand font-bold bg-accent-brand/10 inline-block px-3 py-1 rounded">GET /api/stats</h3>
                <p className="mt-2 text-sm">
                  Extrae la telemetría en tiempo real: número de CVEs, anomalías críticas y detecciones de exploits en ecosistemas en vivo (PoCs reportadas por KEV).
                </p>
              </div>

              <hr className="border-border/30" />

              <div>
                <h3 className="font-mono text-accent-cyan font-bold bg-accent-cyan/10 inline-block px-3 py-1 rounded">POST /api/subscribe</h3>
                <p className="mt-2 text-sm">
                  Endpoint para orquestación de webhooks. Proporciona un payload JSON y asocia la infraestructura al motor de difusión.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center gap-2">
              <Code className="text-accent-brand" /> Rate Limits (Reglas HTTP)
            </h2>
            <p>
              Para proteger nuestros túneles de bases de datos DDBB, el consumo público está restringido a 100 requests / minuto por IP originaria. En caso de superarlo, nuestra red entregará código HTTP 429.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center gap-2">
              <Server className="text-accent-purple" /> Webhooks Avanzados
            </h2>
            <p>
              Si despliegas la arquitectura en local vía Node/Docker, el módulo Scraper inyecta notificaciones push a través de los canales de Supabase Realtime, permitiendo integraciones sub-milisegundo.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
