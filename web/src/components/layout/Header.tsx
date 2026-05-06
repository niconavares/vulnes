"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shield, Search, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [liveCount, setLiveCount] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);

    // Fetch live count
    supabase
      .from("cves")
      .select("*", { count: "exact", head: true })
      .eq("publicado", true)
      .then(({ count }) => {
        if (count !== null) setLiveCount(count);
      });

    // Listen for new CVEs
    const channel = supabase
      .channel("header-live")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "cves" },
        () => {
          setLiveCount((prev) => (prev !== null ? prev + 1 : 1));
        }
      )
      .subscribe();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      supabase.removeChannel(channel);
    };
  }, []);

  const navLinks = [
    { href: "/", label: "Panel Central" },
    { href: "/cve", label: "Inteligencia CVE" },
    { href: "/exploits", label: "Cacería de Amenazas" },
    { href: "/stats", label: "Métricas" },
  ];

  return (
    <>
      <header
        className={cn(
          "fixed top-0 w-full z-50 transition-all duration-300 border-b",
          scrolled
            ? "bg-[#040814]/80 backdrop-blur-xl border-white/5 py-3 shadow-[0_4px_30px_rgb(0,0,0,0.5)]"
            : "bg-transparent border-transparent py-4"
        )}
      >
        <div className="container mx-auto px-4 md:px-6 flex items-center justify-between relative">
          {/* subtle header glow */}
          {scrolled && <div className="absolute inset-0 bg-accent-brand/5 blur-xl pointer-events-none" />}
          
          <div className="flex items-center gap-8 relative z-10">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="text-text-primary transition-colors p-1.5 bg-bg-card border border-white/10 rounded-lg shadow-[0_0_15px_rgba(34,211,238,0.2)] group-hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]">
                <Shield size={20} className="text-accent-cyan" strokeWidth={2.5} />
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan to-accent-brand drop-shadow-md">
                VulnES
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-text-secondary">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:text-text-primary transition-colors hover:shadow-[0_0_10px_rgba(34,211,238,0.2)] drop-shadow-sm"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="hidden lg:flex items-center gap-4">
            {/* Live Indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-bg-card border border-border hover:border-accent-cyan/30 transition-colors shadow-[0_0_10px_rgba(255,180,171,0.05)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-severity-critical opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-severity-critical"></span>
              </span>
              <span className="text-xs font-semibold text-text-secondary">
                {liveCount !== null ? `${liveCount.toLocaleString()} Vulnerabilidades Activas` : "Cargando..."}
              </span>
            </div>

            {/* Search Trigger */}
            <Link
              href="/cve"
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-text-secondary bg-bg-card border border-border rounded-md hover:border-accent-cyan/50 hover:text-text-primary transition-colors w-64 justify-between group"
            >
              <div className="flex items-center gap-2">
                <Search size={16} className="text-text-secondary group-hover:text-accent-cyan transition-colors" />
                <span>Buscar amenazas...</span>
              </div>
              <kbd className="hidden md:inline-flex h-5 items-center gap-1 rounded bg-bg-secondary px-1.5 font-mono text-[10px] font-medium text-text-secondary border border-border group-hover:border-accent-cyan/30">
                <span className="text-xs">⌘</span>K
              </kbd>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="lg:hidden p-2 text-text-secondary hover:text-text-primary transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-[#09090b]/95 backdrop-blur-xl pt-24 px-6 lg:hidden">
          <nav className="flex flex-col gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-2xl font-semibold text-text-primary hover:text-text-secondary transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-severity-critical opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-severity-critical"></span>
                </span>
                <span className="text-sm font-medium text-text-secondary">
                  {liveCount !== null ? `${liveCount.toLocaleString()} Vulnerabilidades Activas` : "Cargando..."}
                </span>
              </div>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
