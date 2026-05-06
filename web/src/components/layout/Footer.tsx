import Link from "next/link";
import { Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full border-t border-border bg-bg-secondary/50 pt-16 pb-8 mt-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          <div className="col-span-1 md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <Shield size={24} className="text-accent-cyan" />
              <span className="font-display font-bold text-xl tracking-tighter">VulnES</span>
            </Link>
            <p className="text-text-secondary max-w-sm text-sm">
              La fuente definitiva de inteligencia de amenazas, vulnerabilidades y exploits para el mundo de la ciberseguridad hispanohablante.
            </p>
            <p className="text-xs text-text-secondary/70">
              Datos extraídos de NVD (NIST) y CISA KEV. Actualizados cada hora con análisis AI.
            </p>
          </div>

          <div>
            <h4 className="font-bold mb-4 font-display text-text-primary">Plataforma</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><Link href="/cve" className="hover:text-accent-cyan transition-colors">Centro de Amenazas</Link></li>
              <li><Link href="/exploits" className="hover:text-accent-cyan transition-colors">Exploits Conocidos</Link></li>
              <li><Link href="/stats" className="hover:text-accent-cyan transition-colors">Métricas Globales</Link></li>
              <li><Link href="/api-docs" className="hover:text-accent-cyan transition-colors">API Pública</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 font-display text-text-primary">Legal & Contacto</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><Link href="/privacidad" className="hover:text-accent-cyan transition-colors">Privacidad de Datos</Link></li>
              <li><Link href="/terminos" className="hover:text-accent-cyan transition-colors">Términos de Servicio</Link></li>
              <li><Link href="/rss.xml" className="hover:text-accent-cyan transition-colors">Feed RSS (Inteligencia)</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-secondary">
            © {new Date().getFullYear()} VulnES. Construido con Next.js y PostgreSQL.
          </p>
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-severity-low opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-severity-low"></span>
            </span>
            Sistemas operativos: Actualización cada hora
          </div>
        </div>
      </div>
    </footer>
  );
}
