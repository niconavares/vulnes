import os
import time
import json
import requests
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv

load_dotenv()

NVD_API_KEY = os.getenv("NVD_API_KEY")
SCRAPER_SECRET = os.getenv("SCRAPER_SECRET")
API_URL = os.getenv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000") + "/api/scraper/ingest"

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://ollama:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "gemma2:2b")

def fetch_cisa_kev():
    print("[*] Fetching CISA KEV...")
    try:
        res = requests.get("https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json", timeout=30)
        res.raise_for_status()
        data = res.json()
        return {item["cveID"]: item for item in data.get("vulnerabilities", [])}
    except Exception as e:
        print(f"[!] Error fetching CISA KEV: {e}")
        return {}

def fetch_nvd_by_severity(pub_start, pub_end, severity, headers):
    url = f"https://services.nvd.nist.gov/rest/json/cves/2.0?pubStartDate={pub_start}&pubEndDate={pub_end}&cvssV3Severity={severity}"
    for attempt in range(4):
        try:
            res = requests.get(url, headers=headers, timeout=30)
            if res.status_code in (404, 429, 503):
                wait = 30 * (attempt + 1)
                print(f"[!] NVD {severity} rate limit ({res.status_code}), retrying in {wait}s... ({attempt+1}/4)")
                time.sleep(wait)
                continue
            res.raise_for_status()
            return res.json().get("vulnerabilities", [])
        except Exception as e:
            print(f"[!] Error fetching NVD {severity}: {e}")
            return []
    print(f"[!] NVD API unreachable for {severity} after retries")
    return []

def fetch_nvd_recent():
    print("[*] Fetching recent NVD vulnerabilities...")
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    yesterday = now - timedelta(days=1)
    pub_start = yesterday.strftime("%Y-%m-%dT%H:%M:%S.000")
    pub_end = now.strftime("%Y-%m-%dT%H:%M:%S.000")

    headers = {"User-Agent": "vulnes-scraper/1.0 (contact: vulnes@localhost)"}
    if NVD_API_KEY:
        headers["apiKey"] = NVD_API_KEY

    high = fetch_nvd_by_severity(pub_start, pub_end, "HIGH", headers)
    time.sleep(6)  # pausa entre requests NVD (rate limit sin key: 5 req/30s)
    critical = fetch_nvd_by_severity(pub_start, pub_end, "CRITICAL", headers)

    # Deduplicar por CVE ID
    seen = set()
    combined = []
    for cve in high + critical:
        cve_id = cve.get("cve", {}).get("id")
        if cve_id and cve_id not in seen:
            seen.add(cve_id)
            combined.append(cve)
    return combined

def translate_and_analyze(cve_data):
    cve_id = cve_data.get("cve", {}).get("id", "UNKNOWN")
    desc = cve_data.get("cve", {}).get("descriptions", [])
    en_desc = next((d["value"] for d in desc if d["lang"] == "en"), "")

    prompt = f"""Eres un analista de ciberseguridad experto. Analiza este CVE y devuelve ÚNICAMENTE un JSON válido con esta estructura exacta (sin markdown, sin explicaciones):

{{
  "titulo_es": "string (max 70 chars, SEO-optimized, incluye el producto afectado)",
  "resumen_ejecutivo": "string (2-3 frases, para managers no técnicos)",
  "analisis_tecnico": "string (3-4 párrafos detallados para profesionales)",
  "recomendaciones": ["paso 1", "paso 2", "paso 3"],
  "productos_afectados": [{{"nombre": "str", "vendor": "str", "versiones_vulnerables": "str", "version_parcheada": "str"}}],
  "tiene_parche": true,
  "tiene_exploit": false,
  "severidad": "ALTO",
  "tags": ["tag1", "tag2"],
  "slug": "url-friendly-slug"
}}

IMPORTANTE: El campo "severidad" SOLO puede tener uno de estos valores exactos (sin tildes): BAJO, MEDIO, ALTO, CRITICO

CVE ID: {cve_id}
Descripción: {en_desc}

Responde SOLO con el JSON válido."""

    for attempt in range(2):
        try:
            res = requests.post(
                f"{OLLAMA_URL}/api/generate",
                json={"model": OLLAMA_MODEL, "prompt": prompt, "stream": False},
                timeout=120
            )
            res.raise_for_status()
            raw_text = res.json().get("response", "").strip()

            # Limpiar bloques markdown
            if "```json" in raw_text:
                raw_text = raw_text.split("```json")[1].rsplit("```", 1)[0].strip()
            elif "```" in raw_text:
                raw_text = raw_text.split("```")[1].rsplit("```", 1)[0].strip()

            # Extraer solo el JSON si hay texto extra antes/después
            start = raw_text.find("{")
            end = raw_text.rfind("}") + 1
            if start != -1 and end > start:
                raw_text = raw_text[start:end]

            # strict=False permite caracteres de control dentro de strings
            return json.loads(raw_text, strict=False)
        except json.JSONDecodeError as e:
            if attempt == 0:
                print(f"[!] JSON parse error for {cve_id} (attempt 1), retrying: {e}")
                time.sleep(5)
                continue
            print(f"[!] JSON parse error for {cve_id} (attempt 2), skipping: {e}")
            return None
        except Exception as e:
            print(f"[!] Error using Ollama for {cve_id}: {e}")
            return None

SEVERIDAD_MAP = {
    "CRÍTICO": "CRITICO", "CRITICO": "CRITICO", "CRITICAL": "CRITICO",
    "ALTO": "ALTO", "HIGH": "ALTO",
    "MEDIO": "MEDIO", "MEDIUM": "MEDIO",
    "BAJO": "BAJO", "LOW": "BAJO",
}

def ingest_to_db(parsed_data, raw_cve, is_exploited):
    cve_id = raw_cve.get("cve", {}).get("id")
    metrics = raw_cve.get("cve", {}).get("metrics", {})
    cvss_data = metrics.get("cvssMetricV31", metrics.get("cvssMetricV30", []))
    score = 0.0
    if cvss_data and len(cvss_data) > 0:
        score = cvss_data[0].get("cvssData", {}).get("baseScore", 0.0)

    if is_exploited:
        parsed_data["tiene_exploit"] = True
        if "CISA KEV" not in parsed_data["tags"]:
            parsed_data["tags"].append("CISA KEV")

    payload = {
        "cveId": cve_id,
        "slug": parsed_data.get("slug", f"{cve_id.lower()}"),
        "tituloEs": parsed_data.get("titulo_es", ""),
        "resumenEjecutivo": parsed_data.get("resumen_ejecutivo", ""),
        "analisisTecnico": parsed_data.get("analisis_tecnico", ""),
        "recomendaciones": parsed_data.get("recomendaciones", []),
        "productosAfectados": parsed_data.get("productos_afectados", []),
        "cvssScore": score,
        "severidad": SEVERIDAD_MAP.get(parsed_data.get("severidad", "MEDIO").upper(), "MEDIO"),
        "tieneParche": parsed_data.get("tiene_parche", False),
        "tieneExploit": parsed_data.get("tiene_exploit", False),
        "tags": parsed_data.get("tags", []),
        "urlNvd": f"https://nvd.nist.gov/vuln/detail/{cve_id}",
        "fechaPublicacion": raw_cve.get("cve", {}).get("published", datetime.now(timezone.utc).isoformat())
    }

    try:
        res = requests.post(
            API_URL,
            json=payload,
            headers={"Authorization": f"Bearer {SCRAPER_SECRET}", "Content-Type": "application/json"}
        )
        res.raise_for_status()
        print(f"[+] Successfully ingested {cve_id}")
    except Exception as e:
        print(f"[!] Error ingesting {cve_id}: {e}")

def warmup_ollama():
    print("[*] Warming up Ollama model...")
    try:
        res = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={"model": OLLAMA_MODEL, "prompt": "ok", "stream": False},
            timeout=180
        )
        if res.status_code == 200:
            print("[*] Ollama ready.")
        else:
            print(f"[!] Ollama warm-up returned {res.status_code}, continuing anyway.")
    except Exception as e:
        print(f"[!] Ollama warm-up failed: {e}, continuing anyway.")

def main():
    print(f"[*] Starting VulnES Scraper Job (Ollama/{OLLAMA_MODEL})...")
    warmup_ollama()
    kev_data = fetch_cisa_kev()
    cves = fetch_nvd_recent()

    print(f"[*] Found {len(cves)} recent high/critical CVEs.")

    for cve in cves:
        cve_id = cve.get("cve", {}).get("id")
        print(f"[*] Processing {cve_id}...")

        parsed = translate_and_analyze(cve)
        if parsed:
            is_exploited = cve_id in kev_data
            ingest_to_db(parsed, cve, is_exploited)

        time.sleep(8)

if __name__ == "__main__":
    main()
