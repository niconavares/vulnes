import type { Metadata } from "next";
import localFont from "next/font/local";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ES_EJEMPLO } from "@/lib/datos";
import icono from "./icon.svg";
import "./globals.css";

const geist = localFont({
  variable: "--geist",
  src: [
    { path: "../fuentes/geist-400.woff2", weight: "400" },
    { path: "../fuentes/geist-500.woff2", weight: "500" },
    { path: "../fuentes/geist-800.woff2", weight: "800" },
  ],
});
const mono = localFont({ variable: "--mono", src: "../fuentes/mono-500.woff2", weight: "500" });

export const metadata: Metadata = {
  title: { default: "VulnES: los fallos graves, en español y por orden", template: "%s · VulnES" },
  description: "Los fallos graves que publica NVD, en español. Primero los que ya se están usando.",
};

// Se monta en cada visita: si no, al construir la imagen se quedarían dentro los datos de ejemplo.
export const dynamic = "force-dynamic";

export default function Marco({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${geist.variable} ${mono.variable}`}>
      <body>
        <header className="cabecera ancho">
          <Link href="/" className="marca"><Image src={icono} alt="" width={30} height={30} unoptimized /> VulnES</Link>
          <nav>
            <Link href="/cve">Todos</Link>
            <Link href="/cifras">Cifras</Link>
            <Link href="/datos">Cómo funciona</Link>
          </nav>
        </header>
        {ES_EJEMPLO && (
          <p className="ejemplo ancho">
            Datos de ejemplo: los fallos reales del 22 y el 23 de diciembre de 2026. Los textos en español están escritos a mano.
          </p>
        )}
        <main className="ancho">{children}</main>
        <footer className="pie ancho">
          <p>Datos de <a href="https://nvd.nist.gov">NVD</a> y de <a href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog">CISA</a>.</p>
          <p lang="en">This product uses data from the NVD API but is not endorsed or certified by the NVD.</p>
          <p><a href="/rss.xml">RSS</a></p>
        </footer>
      </body>
    </html>
  );
}
