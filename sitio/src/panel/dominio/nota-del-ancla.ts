// Enlaces del sitio que llevan a una sección del inicio por su ancla (`#planes`): los ítems del
// menú del sitio y los botones del carrusel. El sitio los dibuja como `/#ancla`; si el ancla deja
// de existir, el enlace no se rompe con un error, solo deja de llevar a la sección.
export interface EnlaceASeccion {
  texto: string
  // Con `#`, como se guarda en el menú y en los botones.
  destino: string
  origen: 'menu' | 'boton'
}

export interface NotaDelAncla {
  tono: 'info' | 'pendiente'
  texto: string
  // La nota termina con el enlace a «Menú del sitio» (solo para quien puede editarlo).
  enlaceAlMenu: boolean
}

interface Datos {
  // El ancla guardada y la que se está escribiendo, sin `#`.
  original: string
  actual: string
  enlaces: readonly EnlaceASeccion[]
  puedeEditarElMenu: boolean
}

interface QuienesLlevan {
  // «El ítem «Planes» del menú y el botón «Ver planes» del carrusel».
  texto: string
  verbo: 'lleva' | 'llevan'
  delMenu: boolean
  botones: boolean
}

const lista = (textos: readonly string[]) => textos.map((t) => `«${t}»`).join(', ')

const parte = (textos: readonly string[], uno: string, varios: string, donde: string) =>
  textos.length > 0 ? [`${textos.length === 1 ? uno : varios} ${lista(textos)} ${donde}`] : []

function quienesLlevan(enlaces: readonly EnlaceASeccion[], ancla: string): QuienesLlevan | null {
  const hacia = enlaces.filter((e) => e.destino === `#${ancla}`)
  if (hacia.length === 0) return null
  const delMenu = hacia.filter((e) => e.origen === 'menu').map((e) => e.texto)
  const botones = hacia.filter((e) => e.origen === 'boton').map((e) => e.texto)
  const texto = [
    ...parte(delMenu, 'el ítem', 'los ítems', 'del menú'),
    ...parte(botones, 'el botón', 'los botones', 'del carrusel'),
  ].join(' y ')
  return {
    texto: texto.charAt(0).toUpperCase() + texto.slice(1),
    verbo: hacia.length === 1 ? 'lleva' : 'llevan',
    delMenu: delMenu.length > 0,
    botones: botones.length > 0,
  }
}

function queHacer(quienes: QuienesLlevan, puedeEditarElMenu: boolean): string {
  const menu = puedeEditarElMenu
    ? 'actualiza el destino en Menú del sitio'
    : 'pide al administrador que actualice el destino en Menú del sitio'
  const carrusel = 'cambia el destino en el Carrusel de portadas'
  if (quienes.delMenu && quienes.botones) return `${menu} y ${carrusel}`
  return quienes.delMenu ? menu : carrusel
}

function notaDeCambio(quienes: QuienesLlevan, datos: Datos): NotaDelAncla {
  const accion = queHacer(quienes, datos.puedeEditarElMenu)
  return {
    tono: 'pendiente',
    texto: `${quienes.texto} ${quienes.verbo} a #${datos.original}. Si guardas este cambio, ${accion}, o el enlace dejará de llevar a esta sección.`,
    enlaceAlMenu: quienes.delMenu && datos.puedeEditarElMenu,
  }
}

const SIN_ANCLA = 'Sin ancla: ningún enlace del menú puede llevar directo a esta sección.'

// La nota de la maqueta bajo el ancla: quién lleva a esta sección y qué pasa si cambia. Cambiar un
// ancla en uso se permite con este aviso: el sitio no se rompe y el menú del sitio marca el ítem
// que quedó sin destino hasta que se corrija.
export function notaDelAncla(datos: Datos): NotaDelAncla {
  const { original, actual, enlaces, puedeEditarElMenu } = datos
  const antes = original ? quienesLlevan(enlaces, original) : null
  if (antes && actual !== original) return notaDeCambio(antes, datos)
  if (!actual) return { tono: 'info', texto: SIN_ANCLA, enlaceAlMenu: false }
  const ahora = quienesLlevan(enlaces, actual)
  if (ahora)
    return {
      tono: 'info',
      texto: `${ahora.texto} ${ahora.verbo} aquí (#${actual}).`,
      enlaceAlMenu: false,
    }
  const agregar = puedeEditarElMenu
    ? 'Puedes agregar uno en Menú del sitio.'
    : 'El administrador puede agregar uno en Menú del sitio.'
  return {
    tono: 'info',
    texto: `Ningún enlace del menú lleva a #${actual}. ${agregar}`,
    enlaceAlMenu: puedeEditarElMenu,
  }
}

// Dos secciones con la misma ancla: el navegador iría siempre a la primera.
export const anclaRepetida = (otras: readonly string[], ancla: string): boolean =>
  ancla !== '' && otras.includes(ancla)
