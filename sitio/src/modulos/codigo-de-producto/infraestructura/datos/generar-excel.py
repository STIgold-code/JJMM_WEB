"""Genera el Excel descargable del catálogo a partir de los TSV del sitio.

Los códigos y los nombres son datos; el código de la clase y los nombres de clase,
familia y segmento de cada producto son fórmulas que consultan las otras hojas.
"""
import pathlib
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

datos, destino = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
AZUL, BLANCO = "154771", "FFFFFF"


def leer(nombre):
    lineas = (datos / nombre).read_text(encoding="utf-8").splitlines()
    return [linea.split("\t") for linea in lineas if linea]


def encabezar(hoja, titulos, anchos):
    hoja.append(titulos)
    for celda in hoja[1]:
        celda.font = Font(bold=True, color=BLANCO)
        celda.fill = PatternFill("solid", fgColor=AZUL)
        celda.alignment = Alignment(vertical="center")
    for letra, ancho in zip("ABCDEF", anchos):
        hoja.column_dimensions[letra].width = ancho
    hoja.freeze_panes = "A2"


niveles = leer("niveles.tsv")
productos = leer("productos.tsv")
libro = Workbook()

hoja = libro.active
hoja.title = "Productos"
encabezar(hoja, ["Código", "Producto", "Código de clase", "Clase", "Familia", "Segmento"], [12, 70, 16, 50, 45, 55])

rangos = {}
for titulo, largo in (("Clases", 6), ("Familias", 4), ("Segmentos", 2)):
    filas = [n for n in niveles if len(n[0]) == largo]
    nivel = libro.create_sheet(titulo)
    encabezar(nivel, ["Código", "Nombre"], [12, 80])
    for clave, nombre in filas:
        nivel.append([clave, nombre])
    nivel.auto_filter.ref = f"A1:B{len(filas) + 1}"
    rangos[titulo] = (largo, len(filas) + 1)


def consulta(titulo, fila):
    largo, ultima = rangos[titulo]
    return f"=INDEX({titulo}!$B$2:$B${ultima},MATCH(LEFT($A{fila},{largo}),{titulo}!$A$2:$A${ultima},0))"


for i, (codigo, nombre) in enumerate(productos, start=2):
    hoja.append([codigo, nombre, f'=LEFT($A{i},6)&"00"', consulta("Clases", i), consulta("Familias", i), consulta("Segmentos", i)])
hoja.auto_filter.ref = f"A1:F{len(productos) + 1}"

notas = libro.create_sheet("Fuente")
notas.column_dimensions["A"].width = 110
for linea in (
    "Catálogo UNSPSC versión 14: el estándar que SUNAT usa como código de producto (Catálogo N.° 25).",
    f"{len(productos):,} productos en {rangos['Clases'][1] - 1:,} clases, {rangos['Familias'][1] - 1:,} familias y {rangos['Segmentos'][1] - 1:,} segmentos.",
    "En la hoja «Productos», las columnas C a F son fórmulas que consultan las hojas «Clases», «Familias» y «Segmentos».",
    "Elaborado por el Estudio Contable JJMM S.A.C.",
):
    notas.append([linea])

destino.parent.mkdir(parents=True, exist_ok=True)
libro.save(destino)
print(destino, destino.stat().st_size, len(productos))
