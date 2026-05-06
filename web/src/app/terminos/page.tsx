import Link from "next/link";
import { Shield } from "lucide-react";

export default function TerminosPage() {
  return (
    <div className="container mx-auto px-4 md:px-6 py-32 max-w-4xl min-h-screen">
      <Link href="/" className="inline-flex items-center gap-2 mb-12 text-accent-brand hover:text-accent-cyan transition-colors">
        <Shield size={20} />
        <span className="font-display font-bold">Volver al Panel Central</span>
      </Link>
      
      <div className="glass-card p-8 md:p-12 rounded-2xl relative">
        <div className="absolute top-0 left-0 w-64 h-64 bg-accent-purple/10 rounded-full blur-[80px] pointer-events-none" />
        
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-8 text-text-primary text-gradient drop-shadow-md">
          Términos de Servicio
        </h1>
        
        <div className="space-y-8 text-text-secondary leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold text-text-primary mb-4">1. Aceptación del Servicio</h2>
            <p>
              Al utilizar la plataforma del Centro de Inteligencia Global VulnES, los analistas, operadores y administradores de sistemas ("Usuarios") acuerdan quedar vinculados por estos términos operativos. Este es un entorno de ciberinteligencia en vivo.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-text-primary mb-4">2. Uso de Datos y Precisión</h2>
            <p>
              Nuestra telemetría extrae datos del National Vulnerability Database (NVD) y de la matriz Known Exploited Vulnerabilities (KEV) de la CISA. Aunque aplicamos sistemas neuronales para traducir, clasificar y presentar los datos, la evaluación final de riesgo de la infraestructura es responsabilidad única y exclusiva del usuario final.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-text-primary mb-4">3. Prohibición de Mal Uso</h2>
            <p>
              Esta herramienta ha sido diseñada para defensa algorítmica y prevención ("Red Teaming / Blue Teaming").
              La utilización de nuestro rastreador de exploits activos y de las alertas de Día Cero para comprometer infraestructuras vulnerables sin el debido consentimiento (hacking malicioso) está estrictamente sancionada y contraviene el propósito original del sistema.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-text-primary mb-4">4. Disponibilidad del Sistema</h2>
            <p>
              VulnES funciona con alta disponibilidad, no obstante, las tareas de mantenimiento del Scraper Daemon o actualizaciones de la red profunda pueden generar micro-interrupciones. No se garantiza el 100% de uptime en el motor de webhooks en caso de caídas masivas en los servidores raíz del NIST.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
