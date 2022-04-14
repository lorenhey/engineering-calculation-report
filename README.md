# engineering-calculation-report

Framework y aplicación web para definir, ejecutar, verificar dimensionalmente y documentar memorias de cálculo de ingeniería reproducibles desde una única fuente de verdad.

Sitio publicado (GitHub Pages): [https://lorenhey.github.io/engineering-calculation-report/](https://lorenhey.github.io/engineering-calculation-report/)

---

## Principio de diseño

El informe no se redacta después del cálculo: el propio modelo computacional produce la memoria. Variables, unidades, ecuaciones, orden de evaluación y criterios de verificación forman parte de la misma definición declarativa.

## Capacidades principales

1. **Resolución topológica y detección de ciclos (DAG):**
   - Ordenamiento automático de ecuaciones mediante el algoritmo de Kahn.
   - Detección de dependencias circulares con indicación explícita de las variables involucradas.
   - Diagrama SVG esquemático por niveles con resaltado de dependencias e inspector de nodos.

2. **Análisis dimensional y normalización SI:**
   - Conversión interna de magnitudes a unidades base del Sistema Internacional (SI) conservando las unidades declaradas para entrada y presentación.
   - Tabla completa de variables con valor declarado, equivalente SI, vector dimensional `[L, M, T, Θ]` y trazabilidad de origen.

3. **Memoria de cálculo en tres pasos e impresión directa:**
   - Para cada ecuación se muestran la fórmula simbólica, la sustitución numérica con unidades (y su conversión a SI cuando aplica) y el resultado calculado.
   - Comprobación automática de criterios de diseño con cálculo de margen porcentual y factor de seguridad real (`FS`).
   - Maquetación en hoja técnica monocromática optimizada para impresión y exportación a PDF (`@media print`), más descarga en formato YAML y LaTeX (`.tex`).
   - Selector de tema visual **Sistema / Oscuro / Claro** (predeterminado: **Sistema**) en blanco y negro clásicos.

4. **Edición declarativa en vivo y paquete Python (`ecr`):**
   - Editor YAML integrado en la aplicación web con recálculo y diagnóstico de errores en línea, sin dependencias CDN externas.
   - Paquete Python con CLI (`ecr`) basado en `pint`, `sympy`, `pydantic`, `networkx`, `typer` y `jinja2`.

## Ejemplos incluidos en la aplicación web

- **Eje a torsión pura (DIN 743 / Tresca):** velocidad angular, momento torsor, momento polar de inercia y tensión cortante máxima en eje macizo de acero.
- **Cañería de vapor saturado (ASME B31.1):** diámetro interior útil, caudal volumétrico, área de pasaje y verificación de velocidad límite.
- **Envolvente cilíndrica a presión interna (ASME VIII Div. 1 UG-27):** espesor mínimo requerido con eficiencia de junta soldada y sobreespesor por corrosión.
- **Bombeo y pérdida de carga (Darcy-Weisbach / Swamee-Jain):** velocidad media, número de Reynolds, factor de fricción turbulento, pérdida de carga, altura manométrica y potencia hidráulica neta.

## Instalación y uso local en Python

```bash
git clone https://github.com/lorenhey/engineering-calculation-report.git
cd engineering-calculation-report

pip install -e .

ecr new mi_calculo
ecr calculate examples/mechanical_torsion.yaml
ecr report examples/mechanical_torsion.yaml --out memoria.html
ecr demo
```

### Pruebas automatizadas

```bash
python -m pytest
```

## Estructura del repositorio

```text
engineering-calculation-report/
├── index.html                   # Aplicación web estática (sin dependencias CDN)
├── css/
│   └── style.css                # Hoja de estilos técnica (Sistema / Oscuro / Claro + @media print)
├── js/
│   ├── ecr-presets.js           # Ejemplos declarativos de ingeniería
│   ├── ecr-engine.js            # Registro de unidades SI, DAG (Kahn) y evaluador
│   ├── dag-renderer.js          # Renderizador SVG del grafo de dependencias
│   └── app.js                   # Controlador UI, editor YAML y exportaciones
├── examples/
│   └── mechanical_torsion.yaml  # Ejemplo YAML para la CLI Python
├── src/ecr/                     # Paquete Python (Pint, SymPy, Pydantic, NetworkX, Typer)
│   ├── cli/                     # Comandos CLI `ecr`
│   ├── core/                    # Motor, modelos y unidades
│   ├── render/                  # Generador HTML
│   └── templates/               # Plantilla Jinja2 del informe HTML
├── tests/                       # Suite de pruebas unitarias pytest
├── LICENSE                      # Texto legal íntegro CC0 1.0 Universal
└── .github/workflows/deploy.yml # Despliegue a GitHub Pages desde master
```

## Licencia y dominio público

- **Obra original del repositorio:** dedicada al dominio público bajo **CC0 1.0 Universal (`CC0-1.0`)**. Consultá el texto legal íntegro en [LICENSE](LICENSE) o el resumen oficial en [https://creativecommons.org/publicdomain/zero/1.0/](https://creativecommons.org/publicdomain/zero/1.0/).
- **Aplicación web estática:** escrita íntegramente a mano en HTML, CSS y JavaScript sin activos ni librerías externas de terceros; queda en su totalidad bajo CC0 1.0 Universal.
- **Dependencias externas de Python:** los paquetes instalados mediante `pip` (`pint`, `sympy`, `pydantic`, `typer`, `rich`, `jinja2`, `pyyaml`, `networkx` y `pytest`) no están incluidos en el repositorio y conservan sus licencias originales.
