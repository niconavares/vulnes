# VulnES — Plataforma CVE en Español, Self-Hosted con IA

> Seguimiento automatizado de vulnerabilidades críticas, traducidas y analizadas en español por un LLM local. Coste: 0€/mes.

![Stack](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs) ![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python) ![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase) ![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker) ![Ollama](https://img.shields.io/badge/Ollama-gemma2:2b-FF6B35)

---

## ¿Qué es VulnES?

VulnES es una plataforma self-hosted que agrega diariamente las vulnerabilidades más críticas publicadas en **NVD** (National Vulnerability Database) y **CISA KEV** (Known Exploited Vulnerabilities), las analiza con un LLM local ejecutado en Ollama y publica los resultados en español en una web pública.

Diseñada para correr 24/7 en hardware modesto (un Intel NUC) y ser accesible desde cualquier lugar del mundo a coste cero.

## Arquitectura

```
Internet
   │
   ▼
Cloudflare Tunnel  ←── HTTPS gratuito, sin abrir puertos
   │
   ▼
┌─────────────────────── Intel NUC ────────────────────────────┐
│                                                              │
│  ┌────────────────┐    ┌──────────────────┐    ┌──────────┐ │
│  │  vulnes-web    │    │  vulnes-scraper  │    │  Ollama  │ │
│  │  Next.js 15    │    │  Python + Cron   │    │ gemma2:2b│ │
│  │  Puerto 3000   │    │  Cada hora       │    │ local LLM│ │
│  └───────┬────────┘    └────────┬─────────┘    └────┬─────┘ │
│          │                      │                   │        │
│          └──────────────────────┼───────────────────┘        │
│                                 ▼                            │
│                    Supabase Cloud (PostgreSQL)               │
└──────────────────────────────────────────────────────────────┘
```

## Características

- **Scraping automático cada hora** desde NVD API v2 con manejo de rate limits y reintentos exponenciales
- **Integración CISA KEV**: marca las vulnerabilidades activamente explotadas en la práctica
- **Análisis con LLM local (Ollama + gemma2:2b)**: genera en español resumen ejecutivo, análisis técnico, soluciones y score de impacto — sin enviar datos a APIs externas de pago
- **Web Next.js 15** con TypeScript, Prisma y Supabase — SSR, SEO optimizado, RSS feed
- **Cloudflare Tunnel** para acceso público sin abrir puertos ni pagar servidor
- **0€/mes** — todo self-hosted sobre hardware propio

## Stack Técnico

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS |
| ORM | Prisma |
| Base de datos | Supabase (PostgreSQL managed) |
| Scraper | Python 3.11, Requests, APScheduler |
| LLM local | Ollama + gemma2:2b |
| Contenedores | Docker Compose |
| Acceso público | Cloudflare Tunnel (Zero Trust) |
| Hardware | Intel NUC (self-hosted, 24/7) |

## Despliegue en 5 pasos

### 1. Prerrequisitos

```bash
docker --version        # Docker 24+
docker compose version  # Compose v2
```

### 2. Clonar y configurar entorno

```bash
git clone https://github.com/niconavares/vulnes.git
cd vulnes
cp .env.example .env
nano .env   # rellena tus claves (ver .env.example)
```

### 3. Crear Cloudflare Tunnel (acceso público gratuito)

1. Crea una cuenta en [cloudflare.com](https://cloudflare.com)
2. Ve a **Zero Trust → Networks → Tunnels → Create a tunnel**
3. Selecciona Docker y copia el token generado
4. Añade una **Public Hostname** apuntando a `vulnes-web:3000`
5. Pega el token en `CLOUDFLARE_TUNNEL_TOKEN` en tu `.env`

### 4. Configurar Supabase

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com)
2. Ve a **Settings → API** y copia la URL, anon key y service role key
3. Pégalas en tu `.env`

### 5. Lanzar

```bash
docker compose up -d --build
```

La web estará disponible en tu dominio público. El scraper ejecuta automáticamente cada hora.

## Variables de entorno

Copia `.env.example` a `.env` y configura:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
SITE_URL=https://tu-dominio.com
OLLAMA_MODEL=gemma2:2b
NVD_API_KEY=tu-nvd-api-key   # Opcional, mejora el rate limit
SCRAPER_SECRET=clave-secreta-interna
SCRAPER_INTERVAL_SECONDS=3600
CLOUDFLARE_TUNNEL_TOKEN=tu-token
```

## Comandos útiles

```bash
# Ver estado de los contenedores
docker compose ps

# Logs en tiempo real
docker compose logs -f

# Forzar ejecución del scraper ahora
docker compose exec scraper python main.py

# Reiniciar solo el scraper
docker compose restart scraper

# Actualizar tras cambios de código
docker compose up -d --build
```

## Recursos (Intel NUC)

| Servicio | RAM aprox. |
|---------|-----------|
| vulnes-web (Next.js) | ~300 MB |
| vulnes-scraper (Python) | ~100 MB |
| Ollama + gemma2:2b | ~2 GB |
| Cloudflare Tunnel | ~50 MB |

## Licencia

MIT — libre para usar, modificar y distribuir.
