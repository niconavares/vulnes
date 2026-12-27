<p><picture><source media="(max-width: 860px)" srcset=".github/img/portada-movil.svg"><img src=".github/img/portada.svg" width="100%" alt="VulnES. Dos días de diciembre, 726 fallos graves. Solo 6 se estaban usando ya. Esto los pone primero, y en español."></picture></p>

**[Mi web](https://nicolasnavares.es)** &nbsp;·&nbsp; [La nota no basta](#la-nota-no-basta) &nbsp;·&nbsp; [El modelo escribe, pero no decide](#el-modelo-escribe-pero-no-decide) &nbsp;·&nbsp; [Probarlo](#probarlo) &nbsp;·&nbsp; [English](#in-english)

Cada hora lee lo que publica [NVD](https://nvd.nist.gov), la base de datos de vulnerabilidades de Estados Unidos, y se queda con lo grave. Pone arriba lo que [CISA](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) ya ha visto en ataques. Un modelo de lenguaje pequeño, en el propio equipo, lo cuenta en español.

## La nota no basta

El 22 y el 23 de diciembre hubo 726 fallos graves: 721 recién publicados y 5 anteriores que CISA marcó esos días. Nadie puede mirar 726. De ellos, 6 ya se estaban usando:

| Fallo | Nota | Puesto, si se ordena por nota |
|:--|--:|--:|
| ServiceNow, [CVE-2026-138442](https://nvd.nist.gov/vuln/detail/CVE-2026-138442) | 10,0 | 1 |
| Movable Type, [CVE-2026-125615](https://nvd.nist.gov/vuln/detail/CVE-2026-125615) | 9,8 | 44 |
| Quantum CatDV, [CVE-2026-156441](https://nvd.nist.gov/vuln/detail/CVE-2026-156441) | 9,1 | 131 |
| Movable Type, [CVE-2026-144980](https://nvd.nist.gov/vuln/detail/CVE-2026-144980) | 8,7 | 233 |
| Quantum CatDV, [CVE-2026-156442](https://nvd.nist.gov/vuln/detail/CVE-2026-156442) | 8,1 | 368 |
| **iOS y iPadOS, [CVE-2026-145459](https://nvd.nist.gov/vuln/detail/CVE-2026-145459)** | **7,0** | **715** |

El de los iPhone saldría casi el último. Por eso VulnES ordena primero por si se está usando y después por nota.

<table>
<tr>
<td width="50%"><img src=".github/img/captura-hoy.png" width="100%" alt="La portada de VulnES: 726 fallos graves en dos días, estos 6 van primero, y un punto por cada fallo."></td>
<td width="50%"><img src=".github/img/captura-ios.png" width="100%" alt="La ficha del fallo de iOS: resumen, qué hacer, el aviso original y, al lado, la nota y cómo se ataca."></td>
</tr>
<tr>
<td valign="top">Cada punto es un fallo, de más nota a menos. En naranja, los que ya se usan.</td>
<td valign="top">Al lado del texto, los datos oficiales. El vector CVSS se explica con palabras: por dónde se ataca, si hace falta cuenta y qué consigue quien entra.</td>
</tr>
</table>

## El modelo escribe, pero no decide

| Dato | Quién lo pone |
|:--|:--|
| La nota y la gravedad | Quien publica el fallo. NVD la recoge |
| Si ya se está usando, o si hay una prueba pública | CISA |
| Qué versión lo arregla | Quien publica el fallo |
| Título, resumen y qué hacer | El modelo |

Un modelo pequeño se inventa cosas. Si escribe una versión, un código CVE o un enlace que no está en el aviso, ese texto no se publica: la ficha sale con el aviso original, en inglés.

```text
El aviso      This issue is fixed in iOS 27.3.1 and iPadOS 27.3.1.
El modelo     Se arregla en la 99.1.2.
Resultado     No sale: 99.1.2 no está en el aviso.
```

Es un caso de [las pruebas](scraper/pruebas/test_main.py), no una respuesta real.

El aviso también es texto de un desconocido. Por eso el modelo no tiene ninguna herramienta a mano: solo devuelve tres textos, y la web los pinta como texto.

## Lo que corregí

La primera versión es de mayo de 2026. La repasé en diciembre y encontré esto:

| Antes | Ahora |
|:--|:--|
| **La gravedad**<br>La decidía el modelo leyendo la descripción | Sale de la ficha oficial |
| **Lo que se perdía**<br>617 fallos graves de 721. El filtro de NVD solo mira la nota CVSS 3 principal | Se lee todo y se filtra aquí |
| **Si el modelo fallaba**<br>El fallo no se publicaba | Sale igual, y el texto se vuelve a pedir |
| **Los permisos de la base de datos**<br>No estaban escritos | Están en [`esquema.sql`](supabase/esquema.sql) y probados: con la clave pública no se puede escribir |
| **Las piezas de la propia web**<br>490 paquetes y 23 avisos de seguridad, 2 críticos | 81 paquetes y ninguno, a 27 de diciembre |

## Probarlo

Sin base de datos ni claves, con los fallos reales de esos dos días:

```bash
cd web
npm ci
npm run dev
```

Entero, con sus datos al día: ejecutar [`esquema.sql`](supabase/esquema.sql) en un proyecto de Supabase, copiar `.env.example` a `.env`, rellenarlo y levantarlo.

```bash
docker compose up -d --build
```

## Comprobarlo

```bash
python3 -m unittest discover -s scraper/pruebas
cd web && npm test
```

Son 39 pruebas y no salen a internet. Usan fallos reales de esa semana y un PostgreSQL de verdad, en memoria, para los permisos.

## Límites

- **Que CISA no lo marque no significa que nadie lo use.**
- **El freno pilla datos inventados, no una explicación mala.** Cada ficha dice qué parte ha escrito el modelo.
- **No sabe qué programas tienes.** Eso lo tiene que cruzar una persona.
- **Lo que falta por probar.** Desde los cambios lo he pasado contra NVD de verdad, con un modelo de mentira. Con Supabase y Ollama de verdad, todavía no.

## In English

<details>
<summary><b>726 serious vulnerabilities in two days. Six were already being exploited</b><br></summary>
<br>

VulnES reads NVD every hour, keeps the serious entries and puts first the ones CISA has already seen in attacks. A small local language model explains them in Spanish.

On 22 and 23 December 2026 there were 726 high or critical CVEs. Six were in CISA's Known Exploited Vulnerabilities catalogue. The iOS one scored 7.0: sorted by score, it would have come 715th.

The model writes, but it does not decide. Score, exploitation status and fixed versions come from the official record. If the model writes a version, a CVE or a link that is not in the advisory, that text is dropped.

When I reviewed the first version in December I found that the model was setting the severity, and that the NVD filter I used only looks at the primary CVSS 3 score: it was missing 617 of 721 serious CVEs. Both are fixed, with 39 tests that run on real CVEs from that week.

To try it without any keys: `cd web && npm ci && npm run dev`.

</details>

This product uses data from the NVD API but is not endorsed or certified by the NVD.

<br>

<a href="https://nicolasnavares.es"><picture><source media="(max-width: 860px)" srcset=".github/img/pie-movil.svg"><img src=".github/img/pie.svg" width="100%" alt="Nicolás Navares, analista de ciberseguridad junior. Busco mi primer puesto en un SOC o en un Blue Team. nicolasnavares.es"></picture></a>
