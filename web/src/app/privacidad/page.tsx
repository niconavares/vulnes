import Link from "next/link";
import { Shield } from "lucide-react";

export default function PrivacidadPage() {
  return (
    <div className="container mx-auto px-4 md:px-6 py-32 max-w-4xl min-h-screen">
      <Link href="/" className="inline-flex items-center gap-2 mb-12 text-accent-cyan hover:text-accent-brand transition-colors">
        <Shield size={20} />
        <span className="font-display font-bold">Volver al Panel Central</span>
      </Link>
      
      <div className="glass-card p-8 md:p-12 rounded-2xl relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-cyan/10 rounded-full blur-[80px] pointer-events-none" />
        
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-8 text-text-primary text-gradient drop-shadow-md">
          Política de Privacidad
        </h1>
        
        <div className="space-y-8 text-text-secondary leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold text-text-primary mb-4">1. Recopilación de Datos</h2>
            <p>
              En el Centro de Inteligencia Global (VulnES), la privacidad de nuestros usuarios y sistemas operacionales es nuestra máxima prioridad. Solo recopilamos los correos electrónicos explícitamente introducidos a través de nuestros canales de "Automatización SOC" y "Webhooks", con el único fin de proveer alertas sobre vulnerabilidades (CVEs).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-text-primary mb-4">2. Uso de la Información</h2>
            <p>
              Toda la información obtenida se almacena en entornos seguros con encriptación de grado militar (PostgreSQL TDE). Los datos se emplean estrictamente para el envío bidireccional de alertas relativas a Día Ceros y exploits activos. Bajo ninguna circunstancia compartiremos, venderemos o alquilaremos listas o datos de nuestros usuarios a corporaciones de terceros, atacantes, o redes externas.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-text-primary mb-4">3. Seguridad del Sistema</h2>
            <p>
              VulnES opera como un nodo aislado. Toda la capa de presentación (Dashboard) recibe datos mediante canales cifrados seguros. Aconsejamos a los usuarios utilizar direcciones de correo corporativas y seguir rutinas de seguridad OPSEC estándar en sus terminales locales.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-text-primary mb-4">4. Retención y Eliminación</h2>
            <p>
              Puedes solicitar la baja inmediata de nuestro daemon de notificaciones contactando con nuestro equipo o mediante los enlaces automatizados adjuntos en cada reporte que enviamos a tu sistema SOC.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
