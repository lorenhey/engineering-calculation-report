"""Interfaz de línea de comandos (CLI) para engineering-calculation-report (ES / EN).
/ Command-line interface (CLI) for engineering-calculation-report (ES / EN).
"""

from pathlib import Path
from typing import Annotated
import typer
from rich.console import Console
from rich.table import Table

from ecr.core.project import Project
from ecr.render.html import render_html
from ecr.core.engine import EngineError

app = typer.Typer(
    help="CLI para memorias de cálculo de ingeniería con verificación de unidades. / Engineering Calculation Report CLI with unit checking."
)
console = Console()


def _normalize_lang(lang: str) -> str:
    val = str(lang).strip().lower()
    if val not in ("es", "en"):
        raise typer.BadParameter(
            "Idioma inválido: usá 'es' o 'en'. / Invalid language: use 'es' or 'en'."
        )
    return val


@app.command()
def new(
    name: Annotated[
        str,
        typer.Argument(
            help="Directorio del nuevo proyecto de cálculo / Directory for the new calculation project"
        ),
    ],
    lang: Annotated[
        str,
        typer.Option("--lang", help="Idioma de salida (es|en) / Output language (es|en)"),
    ] = "es",
):
    """Crear una nueva plantilla de proyecto de cálculo. / Create a new calculation project template."""
    active_lang = _normalize_lang(lang)
    proj_dir = Path(name)
    proj_dir.mkdir(exist_ok=True)

    if active_lang == "en":
        yaml_content = f"""proyecto: "{proj_dir.name}"

variables:
  D:
    descripcion: Inside diameter
    valor: 52.5
    unidad: mm
    fuente:
      tipo: dato_proyecto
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
    nombre: Area Calculation
    expresion: A = 3.14159265 * D**2 / 4
  velocidad:
    nombre: Velocity Calculation
    expresion: v = Q / A

verificaciones:
  vel_max:
    descripcion: Maximum velocity check
    expresion: v <= 3 m/s
    severidad: warning
"""
    else:
        yaml_content = f"""proyecto: "{proj_dir.name}"

variables:
  D:
    descripcion: Diámetro interior
    valor: 52.5
    unidad: mm
    fuente: 
      tipo: dato_proyecto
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
    nombre: Cálculo de Área
    expresion: A = 3.14159265 * D**2 / 4
  velocidad:
    nombre: Cálculo de Velocidad
    expresion: v = Q / A

verificaciones:
  vel_max:
    descripcion: Verificación de velocidad máxima
    expresion: v <= 3 m/s
    severidad: warning
"""

    with open(proj_dir / "calculation.yaml", "w", encoding="utf-8") as f:
        f.write(yaml_content)

    if active_lang == "en":
        console.print(f"[green]Project '{name}' created at {proj_dir.absolute()}[/green]")
    else:
        console.print(f"[green]Proyecto '{name}' creado en {proj_dir.absolute()}[/green]")


@app.command()
def calculate(
    path: Annotated[
        str,
        typer.Argument(
            help="Archivo YAML o directorio del proyecto / YAML file or project directory"
        ),
    ],
    lang: Annotated[
        str,
        typer.Option("--lang", help="Idioma de salida (es|en) / Output language (es|en)"),
    ] = "es",
):
    """Ejecutar los cálculos y verificaciones de un proyecto. / Execute calculations and checks for a project."""
    active_lang = _normalize_lang(lang)
    try:
        p = Path(path)
        if p.is_dir():
            p = p / "calculation.yaml"

        proj = Project.from_yaml(p)
        proj.calculate()

        if active_lang == "en":
            console.print("[green]Calculation successful![/green]")
            table = Table(title="Results", show_header=True)
            table.add_column("Variable")
            table.add_column("Value")
            table.add_column("Unit")
        else:
            console.print("[green]Cálculo completado correctamente.[/green]")
            table = Table(title="Resultados", show_header=True)
            table.add_column("Variable")
            table.add_column("Valor")
            table.add_column("Unidad")

        for var in proj.engine.variables.values():
            if var._calculated_value is not None:
                table.add_row(
                    var.simbolo,
                    f"{var._calculated_value.magnitude:.4g}",
                    str(var._calculated_value.units),
                )

        console.print(table)

        if active_lang == "en":
            check_table = Table(title="Design Checks", show_header=True)
            check_table.add_column("Check")
            check_table.add_column("Expression")
            check_table.add_column("Result")
        else:
            check_table = Table(title="Verificaciones", show_header=True)
            check_table.add_column("Verificación")
            check_table.add_column("Expresión")
            check_table.add_column("Resultado")

        for chk in proj.engine.checks.values():
            if active_lang == "en":
                status = "[green]PASS[/green]" if chk._passed else "[red]FAIL[/red]"
            else:
                status = "[green]CUMPLE[/green]" if chk._passed else "[red]NO CUMPLE[/red]"
            check_table.add_row(chk.id, chk.expresion, status)

        console.print(check_table)

    except EngineError as e:
        prefix = "Engine error" if active_lang == "en" else "Error de motor"
        console.print(f"[red]{prefix}: {e}[/red]")
        raise typer.Exit(code=1)
    except Exception as e:
        prefix = "Unexpected error" if active_lang == "en" else "Error inesperado"
        console.print(f"[red]{prefix}: {e}[/red]")
        raise typer.Exit(code=1)


@app.command()
def report(
    path: Annotated[
        str,
        typer.Argument(
            help="Archivo YAML o directorio del proyecto / YAML file or project directory"
        ),
    ],
    out: Annotated[
        str,
        typer.Option("--out", help="Archivo HTML de salida / Output HTML file path"),
    ] = "report.html",
    lang: Annotated[
        str,
        typer.Option("--lang", help="Idioma inicial del informe (es|en) / Initial report language (es|en)"),
    ] = "es",
):
    """Generar memoria de cálculo en HTML. / Generate an HTML calculation report."""
    active_lang = _normalize_lang(lang)
    try:
        p = Path(path)
        if p.is_dir():
            p = p / "calculation.yaml"

        proj = Project.from_yaml(p)
        proj.calculate()

        out_path = Path(out)
        render_html(proj, str(out_path), lang=active_lang)

        if active_lang == "en":
            console.print(f"[green]Report generated at {out_path.absolute()}[/green]")
        else:
            console.print(f"[green]Informe generado en {out_path.absolute()}[/green]")
    except Exception as e:
        prefix = "Error generating report" if active_lang == "en" else "Error al generar el informe"
        console.print(f"[red]{prefix}: {e}[/red]")
        raise typer.Exit(code=1)


@app.command()
def demo(
    lang: Annotated[
        str,
        typer.Option("--lang", help="Idioma de salida (es|en) / Output language (es|en)"),
    ] = "es",
):
    """Ejecutar una demostración rápida de cálculo e informe. / Run a quick calculation and report demonstration."""
    import tempfile

    active_lang = _normalize_lang(lang)
    with tempfile.TemporaryDirectory() as tmpdir:
        new(tmpdir, lang=active_lang)
        if active_lang == "en":
            console.print("\n[bold blue]--- Running calculation ---[/bold blue]")
        else:
            console.print("\n[bold blue]--- Ejecutando cálculo ---[/bold blue]")
        calculate(tmpdir, lang=active_lang)
        if active_lang == "en":
            console.print("\n[bold blue]--- Generating report ---[/bold blue]")
        else:
            console.print("\n[bold blue]--- Generando informe ---[/bold blue]")
        report(tmpdir, out="demo_report.html", lang=active_lang)


if __name__ == "__main__":
    app()
