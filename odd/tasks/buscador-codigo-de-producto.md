# Buscador del código de producto SUNAT

Objetivo: herramienta pública del blog para encontrar el código de producto SUNAT (UNSPSC), con las equivalencias de palabras editables desde el panel.
Rama: `feat/buscador-codigo-de-producto`. Entrega: `ask-on-risk`. Pruebas: `pnpm -C sitio test` (Vitest).
Referencia visual aprobada: `mockup/codigo-de-producto-sunat.html` (Gian, 16/12/2026: «dale, implementalo»).

## Specs

- **S1 — Catálogo.** Los datos son el catálogo UNSPSC versión 14 del Excel de Gian (`CCNU_MOD_2.xlsm`, hoja «Bienes y Servicios»): 49 022 productos, 3 818 clases, 420 familias y 56 segmentos, ya exportados a `sitio/src/modulos/codigo-de-producto/infraestructura/datos/niveles.tsv` (`clave⇥nombre`, claves de 2, 4 y 6 dígitos) y `productos.tsv` (`código de 8 dígitos⇥nombre`). Es una versión fija de un estándar: vive en el repositorio y se lee en memoria en el servidor; no va a la base de datos ni al navegador entero.
- **S2 — Búsqueda.** «Escribe lo que vendes o un código y copia el número de 8 dígitos que va en tu factura o boleta electrónica.» Por nombre: sin distinguir acentos ni mayúsculas, todas las palabras deben estar; primero los nombres que empiezan con lo escrito, luego los que lo tienen al inicio de una palabra, luego el resto; a igual puntaje, el nombre más corto. Por código: solo dígitos busca por prefijo. Un código o prefijo que nombra un nivel entero (`50`, `5020`, `502023`, `50202300`) ofrece además ir a ese nivel. Resultados de 25 en 25 («Mostrar 25 más»), con la coincidencia resaltada y el conteo total.
- **S3 — Resultado.** Cada fila muestra el código, el nombre, «Segmento › Clase» y el botón «Copiar» (avisa «Código 50202306 copiado»). Al abrirla muestra la anatomía del código: segmento, familia, clase y producto, cada nivel enlazado a su página, y el código de la clase (`50202300`) con su botón de copiar.
- **S4 — Explorador.** Sin búsqueda se recorre el catálogo: «Explora por rubro» lista los 56 segmentos; cada segmento lista sus familias, cada familia sus clases y cada clase sus productos, con la ruta «Todo el catálogo › 50 · … › 5020 · … › 502023 · …» y el conteo de hijos. Cada nivel tiene su propia URL, indexable.
- **S5 — Equivalencias.** «Gaseosa», «laptop» y «zapatilla» no existen en el catálogo, que los registra como «refrescos», «computadores notebook» y «calzado». Una equivalencia une una palabra de uso diario con el término del catálogo. Si lo escrito es una palabra con equivalencia y no da resultados, se muestran los del término con el aviso «El catálogo no usa la palabra «gaseosa». Te mostramos «refrescos», que es como lo registra.»; si sí da resultados, se sugiere «¿Buscabas teléfonos móviles? Así registra el catálogo lo que solemos llamar «celular».». Las equivalencias se editan desde el panel (todo el equipo crea y edita; solo el administrador elimina).
- **S6 — Sin resultados.** «No encontramos «…»» con «El catálogo usa nombres genéricos, no marcas. Prueba con una palabra más general («bebida» en vez del nombre comercial) o recorre el catálogo por rubro.», «Explorar por rubro» y WhatsApp (celular de la configuración del sitio; sin celular, se omite).
- **S7 — Página.** Ruta `/blog/herramientas/codigo-de-producto-sunat` (niveles en `/blog/herramientas/codigo-de-producto-sunat/<clave>`), con migas «Blog › Código de producto SUNAT», título «Encuentra el código de producto SUNAT», sección «Cómo se lee el código» con el ejemplo 50202306, enlace a la guía `/blog/codigo-de-producto-sunat`, cierre «¿No encuentras tu producto?» con WhatsApp, y la línea de fuente con las cifras. Metadatos, canonical, sitemap y datos estructurados como el resto del sitio. WCAG 2.1 AA; funciona sin JavaScript (la búsqueda va por `?q=`); respeta el presupuesto de 170 KB de JavaScript.
- **S8 — Descarga.** Retirada (ver L8): el buscador no ofrece descargar el catálogo.

Supuestos (no pedidos por Gian, decididos al implementar): la ruta de S7; que el catálogo viva en archivos y no en PostgreSQL (S1); que el slug `herramientas` quede reservado para las publicaciones.

Pendiente de confirmar antes de publicar un texto que lo afirme: que SUNAT acepta el código a nivel de clase, y el cruce contra el Excel oficial de `cpe.sunat.gob.pe` (bloquea descargas automáticas; el catálogo coincide código por código con el que publica facturaperu.com.pe).

## Tasks

- [x] T1 — S1–S4, S6, S7: módulo `codigo-de-producto` (dominio, aplicación, lectura del catálogo, componentes) y rutas públicas. Ruta: delegada (paralelo con T2, superficies disjuntas). Commit «feat(blog): agregar el buscador del código de producto SUNAT».
- [x] T2 — S5: colección `equivalencias-de-producto` con migración, pantalla del panel y su adaptador de lectura para el sitio. Ruta: delegada (paralelo con T1). Commit «feat(panel): agregar las equivalencias del buscador de códigos de producto».
- [x] T3 — S5, S7: unir T1 y T2 (la página usa las equivalencias) y sitemap. Ruta: inline. En el commit de T1.
- [x] T4 — S8: archivo de Excel del catálogo. Ruta: inline. En el commit de T1.
- [ ] T5 — Revisar en producción tras el despliegue: migración aplicada, página pública y pantalla del panel en escritorio y celular, prueba e2e en el CI.

## Log

- L1 (16/12/2026, Gian): «en el blog queremos implementar esto; analizalo: https://facturaperu.com.pe/catalogo-de-productos-sunat/ c:\Users\User\Downloads\CCNU_MOD_2.xlsm» · «si, haz un mock» · «dale, implementalo».
- L2: el cruce del Excel contra el de facturaperu.com.pe dio 49 022 códigos en ambos, sin diferencias; 121 nombres difieren porque el de ellos corta en el guion.
- L3: decisión de S1. El catálogo es una versión cerrada de un estándar (v14_0801 según el anexo de la R.S. 000237-2023/SUNAT): se versiona como archivo y se busca en memoria (49 022 nombres), sin tabla ni extensiones de PostgreSQL. Lo editable (equivalencias) sí va en una colección.
- L5: el código de clase tiene respaldo oficial: Anexo N.° 1 de la R.S. N.° 000123-2022/SUNAT, campo «Código de producto SUNAT»: «Se debe considerar el tercer nivel jerárquico del código Internacional UNSPSC». La regla 3496 y las fechas de 2026/2027 no se confirmaron en fuente oficial y no se publican.
- L6: no se reserva el slug `herramientas`: `/blog/herramientas` sola cae en `blog/[slug]` y no choca con la ruta del buscador, que es más profunda.
- L7: verificación antes del push: 2003 pruebas, typecheck, lint y format:check en verde. Excel abierto en Excel: 49 022 filas, cero celdas con error. Sin comprobar: lo visual y la migración contra una base (no se levantan servidores en local); la revisión nativa de gentle-ai no está instalada en esta máquina. Riesgo: ítem 1 (migración que se aplica al iniciar el servidor; solo crea una tabla nueva y agrega una columna a `payload_locked_documents_rels`).
- L8 (17/12/2026, Gian): «quita el descargar excel». Se quitaron el botón, el archivo de `public/` y su generador.
- L4: Engram no está disponible en esta sesión (el ejecutable no está en el PATH); el espejo queda pendiente.
