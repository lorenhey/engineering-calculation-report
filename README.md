# engineering-calculation-report

[Español](#español) · [English](#english)

---

## Español

Herramienta en Python (CLI y librería) para evaluar cálculos de ingeniería definidos en YAML, verificar unidades y generar memorias de cálculo en HTML. Incluye además una interfaz web estática en `index.html` para uso local con soporte bilingüe (`ES / EN`).

### Qué incluye

- Definición de variables, unidades, ecuaciones y verificaciones en YAML o desde Python.
- Resolución automática del orden de cálculo y detección de dependencias circulares (`networkx`).
- Evaluación de ecuaciones con control de unidades (`sympy`, `pint`).
- Generación de informes HTML autónomos (`jinja2`) con selector de idioma `ES / EN`.
- Interfaz web estática local (`index.html`) sin dependencias externas, con ejemplos precargados, grafo de dependencias (DAG), editor YAML y exportación a YAML/LaTeX.

### Instalación

Requiere Python 3.9 o superior.

```bash
git clone https://github.com/lorenhey/engineering-calculation-report.git
cd engineering-calculation-report
pip install -e .
```

### Uso

```bash
ecr new mi_calculo
ecr calculate examples/mechanical_torsion.yaml
ecr report examples/mechanical_torsion.yaml --out report.html
ecr report examples/mechanical_torsion.yaml --out report_en.html --lang en
ecr demo
```

Todos los comandos aceptan `--lang es|en` (por defecto `es`).

Ejemplo mínimo de archivo `calculation.yaml`:

```yaml
proyecto: "Verificación hidráulica"

variables:
  D:
    descripcion: Diámetro interior
    valor: 52.5
    unidad: mm
  Q:
    descripcion: Caudal
    valor: 25
    unidad: m^3/h
  A:
    descripcion: Área de la sección transversal
    unidad: m^2
  v:
    descripcion: Velocidad del fluido
    unidad: m/s

ecuaciones:
  area:
    nombre: Cálculo de área
    expresion: A = 3.14159265 * D**2 / 4
  velocidad:
    nombre: Cálculo de velocidad
    expresion: v = Q / A

verificaciones:
  vel_max:
    descripcion: Velocidad máxima
    expresion: v <= 3 m/s
    severidad: warning
```

### Tests

```bash
python -m pytest
```

### Licencia

Obra original dedicada al dominio público bajo [CC0 1.0 Universal](LICENSE) (<https://creativecommons.org/publicdomain/zero/1.0/>). Las dependencias externas de Python (`pint`, `sympy`, `pydantic`, `typer`, `rich`, `jinja2`, `pyyaml`, `networkx`) conservan sus licencias originales.

---

## English

Python tool (CLI and library) to evaluate engineering calculations defined in YAML, verify physical units, and generate HTML calculation reports. It also includes a static web interface in `index.html` for local use with bilingual support (`ES / EN`).

### What's included

- Definition of variables, units, equations, and design checks in YAML or from Python.
- Automatic evaluation ordering and circular dependency detection (`networkx`).
- Equation evaluation with dimensional unit checking (`sympy`, `pint`).
- Self-contained HTML report generation (`jinja2`) with an `ES / EN` language switch.
- Local static web interface (`index.html`) with zero external dependencies, built-in calculation presets, dependency graph (DAG), YAML editor, and YAML/LaTeX export.

### Installation

Requires Python 3.9 or higher.

```bash
git clone https://github.com/lorenhey/engineering-calculation-report.git
cd engineering-calculation-report
pip install -e .
```

### Usage

```bash
ecr new my_calculation
ecr calculate examples/mechanical_torsion.yaml
ecr report examples/mechanical_torsion.yaml --out report.html
ecr report examples/mechanical_torsion.yaml --out report_en.html --lang en
ecr demo
```

All commands accept `--lang es|en` (default: `es`).

Minimal `calculation.yaml` example (YAML schema keys remain `proyecto`, `variables`, `ecuaciones`, `verificaciones`):

```yaml
proyecto: "Hydraulic check"

variables:
  D:
    descripcion: Inside diameter
    valor: 52.5
    unidad: mm
  Q:
    descripcion: Flow rate
    valor: 25
    unidad: m^3/h
  A:
    descripcion: Cross-sectional area
    unidad: m^2
  v:
    descripcion: Fluid velocity
    unidad: m/s

ecuaciones:
  area:
    nombre: Area calculation
    expresion: A = 3.14159265 * D**2 / 4
  velocidad:
    nombre: Velocity calculation
    expresion: v = Q / A

verificaciones:
  vel_max:
    descripcion: Maximum velocity
    expresion: v <= 3 m/s
    severidad: warning
```

### Tests

```bash
python -m pytest
```

### License

Original work dedicated to the public domain under [CC0 1.0 Universal](LICENSE) (<https://creativecommons.org/publicdomain/zero/1.0/>). External Python dependencies (`pint`, `sympy`, `pydantic`, `typer`, `rich`, `jinja2`, `pyyaml`, `networkx`) retain their respective original licenses.
