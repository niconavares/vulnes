"""Pruebas del recogedor. Usan fallos reales de diciembre de 2026 y no salen a internet:
NVD, el modelo y la web son un mismo servidor de mentira en este equipo.
"""
import json
import sys
import tempfile
import threading
import unittest
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

AQUI = Path(__file__).parent
sys.path.insert(0, str(AQUI.parent))
import main  # noqa: E402

FALLOS = json.loads((AQUI / "nvd.json").read_text(encoding="utf8"))
AHORA = datetime(2026, 12, 27, 12, tzinfo=timezone.utc)
IOS, SOLO_V4, SUBE_CON_V4, ROUTER = "CVE-2026-145459", "CVE-2026-159263", "CVE-2026-158880", "CVE-2026-158539"
MEDIO, SIN_NOTA, RETIRADO = "CVE-2026-158766", "CVE-2026-153826", "CVE-2026-153513"
BUEN_TEXTO = {"titulo": "Un fallo", "resumen": "Alguien puede entrar.", "que_hacer": ["Actualizar."]}


class Mentira(BaseHTTPRequestHandler):
    """Contesta como NVD, como Ollama y como la web, según la dirección."""

    def log_message(self, *_):
        pass

    def contesta(self, codigo, cuerpo):
        self.send_response(codigo)
        self.end_headers()
        self.wfile.write(json.dumps(cuerpo).encode())

    def do_GET(self):
        s = self.server
        q = {k: v[0] for k, v in parse_qs(urlparse(self.path).query).items()}
        s.preguntas.append(q)
        if s.nvd_ocupado:
            s.nvd_ocupado -= 1
            return self.contesta(503, {})
        i = int(q["startIndex"])
        trozo = s.fallos[i:i + s.por_pagina]
        self.contesta(200, {"resultsPerPage": len(trozo), "totalResults": len(s.fallos), "vulnerabilities": [{"cve": c} for c in trozo]})

    def do_POST(self):
        s = self.server
        cuerpo = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if self.path == "/api/generate":
            s.encargos.append(cuerpo["prompt"])
            texto = s.modelo(cuerpo["prompt"]) if s.modelo else None
            return self.contesta(200, {"response": json.dumps(texto)}) if texto else self.contesta(500, {})
        if s.web_caida or self.headers["Authorization"] != "Bearer secreto-de-prueba":
            return self.contesta(500 if s.web_caida else 403, {})
        s.guardadas.append(cuerpo)
        self.contesta(200, {})


class Recogedor(unittest.TestCase):
    def setUp(self):
        self.s = s = ThreadingHTTPServer(("127.0.0.1", 0), Mentira)
        s.fallos, s.por_pagina, s.nvd_ocupado, s.web_caida = FALLOS, 2000, 0, False
        s.preguntas, s.encargos, s.guardadas = [], [], []
        s.modelo = lambda encargo: BUEN_TEXTO
        threading.Thread(target=s.serve_forever, daemon=True).start()
        self.tmp = tempfile.TemporaryDirectory()
        base = f"http://127.0.0.1:{s.server_port}"
        main.NVD, main.OLLAMA, main.WEB, main.SECRETO = f"{base}/nvd", base, base, "secreto-de-prueba"
        main.PAUSA = main.ESPERA = 0
        main.MEMORIA = Path(self.tmp.name) / "memoria.json"
        self.addCleanup(self.tmp.cleanup)
        self.addCleanup(s.server_close)
        self.addCleanup(s.shutdown)

    def repaso(self, ahora=AHORA):
        memoria = json.loads(main.MEMORIA.read_text()) if main.MEMORIA.exists() else {}
        self.s.guardadas.clear()
        self.s.encargos.clear()
        main.repaso(memoria, ahora)
        return {f["cve_id"]: f for f in self.s.guardadas}

    # Qué entra y con qué datos

    def test_entran_los_graves_y_los_explotados(self):
        self.assertEqual(set(self.repaso()), {IOS, SOLO_V4, SUBE_CON_V4, ROUTER})

    def test_no_se_pierde_lo_que_solo_trae_cvss_4(self):
        f = self.repaso()[SOLO_V4]
        self.assertEqual((f["nota"], f["version_cvss"], f["gravedad"]), (9.2, "4.0", "CRITICA"))

    def test_con_varias_notas_manda_la_mas_alta(self):
        self.assertEqual(self.repaso()[SUBE_CON_V4]["nota"], 7.1)   # trae un 7.1 en CVSS 4 y un 6.5 en CVSS 3

    def test_la_explotacion_la_dice_cisa(self):
        f = self.repaso()
        self.assertEqual((f[IOS]["explotacion"], f[IOS]["kev_desde"], f[IOS]["kev_limite"]), ("activa", "2026-12-22", "2026-12-25"))
        self.assertEqual(f[ROUTER]["explotacion"], "poc")

    def test_la_version_que_lo_arregla_sale_de_la_ficha(self):
        self.assertEqual(self.repaso()[IOS]["productos"], [{"marca": "Apple", "nombre": "iOS and iPadOS", "arreglado": ["27.3.1"]}])

    def test_un_fallo_viejo_entra_si_cisa_lo_acaba_de_marcar(self):
        viejo = json.loads(json.dumps(FALLOS[0]))
        viejo["published"] = "2021-05-04T10:00:00.000"
        self.s.fallos = [viejo]
        self.assertIn(IOS, self.repaso())
        del viejo["cisaExploitAdd"]
        viejo["metrics"].pop("ssvcV203")
        main.MEMORIA.unlink()
        self.assertEqual(self.repaso(), {})

    # El modelo escribe, pero no decide

    def test_el_modelo_no_puede_cambiar_un_dato(self):
        self.s.modelo = lambda e: {**BUEN_TEXTO, "gravedad": "BAJA", "nota": 1.0, "explotacion": "ninguna"}
        f = self.repaso()[IOS]
        self.assertEqual((f["nota"], f["gravedad"], f["explotacion"]), (7.0, "ALTA", "activa"))

    def test_un_resumen_con_una_version_inventada_no_sale(self):
        self.s.modelo = lambda e: {**BUEN_TEXTO, "resumen": "Se arregla en la 99.1.2."}
        f = self.repaso()[IOS]
        self.assertNotIn("resumen", f)
        self.assertEqual(f["nota"], 7.0)   # los datos se publican igual

    def test_un_consejo_con_un_enlace_inventado_se_cae_solo(self):
        self.s.modelo = lambda e: {**BUEN_TEXTO, "que_hacer": ["Actualizar a iOS 27.3.1.", "Bajarlo de https://parches.example/ios"]}
        self.assertEqual(self.repaso()[IOS]["que_hacer"], ["Actualizar a iOS 27.3.1."])

    def test_si_falla_a_la_primera_lo_vuelve_a_pedir(self):
        textos = iter([{"titulo": "", "resumen": "", "que_hacer": []}, BUEN_TEXTO])
        self.s.fallos, self.s.modelo = FALLOS[:1], lambda e: next(textos)
        self.assertEqual(self.repaso()[IOS]["titulo"], "Un fallo")

    # Aguantar cuando algo no va

    def test_sin_modelo_sale_la_ficha_y_luego_el_texto(self):
        self.s.modelo = None
        self.assertNotIn("titulo", self.repaso()[IOS])
        self.s.modelo, self.s.fallos = (lambda e: BUEN_TEXTO), []
        self.assertEqual(self.repaso(AHORA + timedelta(hours=1))[IOS]["titulo"], "Un fallo")

    def test_deja_de_insistir_con_un_texto_que_nunca_sale(self):
        self.s.modelo, self.s.fallos = None, FALLOS[:1]
        for hora in range(main.INTENTOS):
            self.assertIn(IOS, self.repaso(AHORA + timedelta(hours=hora)))
        self.assertEqual((self.repaso(AHORA + timedelta(hours=9)), self.s.encargos), ({}, []))

    def test_si_la_web_no_guarda_lo_intenta_en_el_siguiente(self):
        self.s.web_caida = True
        self.assertEqual(self.repaso(), {})
        self.s.web_caida, self.s.fallos = False, []
        self.assertEqual(len(self.repaso(AHORA + timedelta(hours=1))), 4)

    def test_nvd_ocupado_espera_y_repite(self):
        self.s.nvd_ocupado = 2
        self.assertEqual(len(self.repaso()), 4)

    def test_si_nvd_no_vuelve_no_se_salta_ese_rato(self):
        self.repaso()
        antes = json.loads(main.MEMORIA.read_text())["ultimo"]
        self.s.nvd_ocupado = 99
        with self.assertRaises(OSError):
            self.repaso(AHORA + timedelta(hours=1))
        self.assertEqual(json.loads(main.MEMORIA.read_text())["ultimo"], antes)

    # No repetir trabajo

    def test_lee_todas_las_paginas(self):
        self.s.por_pagina = 2
        self.assertEqual(len(self.repaso()), 4)
        self.assertEqual([q["startIndex"] for q in self.s.preguntas], ["0", "2", "4", "6"])

    def test_lo_que_no_cambia_no_se_vuelve_a_explicar(self):
        self.repaso()
        self.assertEqual((self.repaso(AHORA + timedelta(hours=1)), self.s.encargos), ({}, []))

    def test_si_cambia_un_dato_se_actualiza_sin_molestar_al_modelo(self):
        self.s.fallos = json.loads(json.dumps(FALLOS))
        self.repaso()
        self.s.fallos[3]["cisaExploitAdd"] = "2026-12-27"
        f = self.repaso(AHORA + timedelta(hours=1))
        self.assertEqual((f[ROUTER]["explotacion"], "titulo" in f[ROUTER], self.s.encargos), ("activa", False, []))

    def test_pregunta_desde_la_ultima_vez(self):
        self.repaso()
        self.repaso(AHORA + timedelta(hours=1))
        self.assertEqual(self.s.preguntas[0]["lastModStartDate"], "2026-12-25T12:00:00.000")
        self.assertEqual(self.s.preguntas[1]["lastModStartDate"], "2026-12-27T11:50:00.000")


if __name__ == "__main__":
    unittest.main()
