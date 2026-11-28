import type { Aviso } from '../dominio/respuesta-al-mensaje'
import { type RechazoDelRepositorio, textoDelRechazo } from './resultados-de-escritura'

// Escritura de una global del panel que se edita entera en una pantalla (datos del estudio, menú
// del sitio). El repositorio lee lo guardado, comprueba que nadie lo cambió desde que se abrió el
// formulario (`desactualizada`) y escribe una sola vez; nunca lanza por datos rechazados.
export type ResultadoDeGlobal =
  { estado: 'hecho'; actualizadoEn: string } | { estado: 'desactualizada' } | RechazoDelRepositorio

// `guardado` devuelve la versión nueva para el próximo guardado del mismo formulario.
export type EstadoDelGuardadoDeGlobal<E> =
  | { estado: 'guardado'; aviso: Aviso; actualizadoEn: string }
  | { estado: 'invalido'; errores: E }
  | { estado: 'error'; error: string }

interface TextosDeGlobal<E> {
  aviso: Aviso
  // Lo que ve quien guardó un formulario viejo: un aviso fijo que pide recargar.
  desactualizada: E
  // Un rechazo sin campo que el formulario conozca.
  invalido: string
  // Lo que la global rechazó (un 400, con la ruta de cada campo) va junto a su campo del
  // formulario; `null` si ninguno es de este formulario.
  erroresDeCampos: (campos: readonly string[]) => E | null
}

export function estadoDeLaGlobal<E>(
  resultado: ResultadoDeGlobal,
  textos: TextosDeGlobal<E>,
): EstadoDelGuardadoDeGlobal<E> {
  if (resultado.estado === 'hecho')
    return { estado: 'guardado', aviso: textos.aviso, actualizadoEn: resultado.actualizadoEn }
  if (resultado.estado === 'desactualizada')
    return { estado: 'invalido', errores: textos.desactualizada }
  const errores = resultado.estado === 'invalido' ? textos.erroresDeCampos(resultado.campos) : null
  if (errores) return { estado: 'invalido', errores }
  // Una global siempre existe: un 404 se lee como un rechazo de datos.
  return {
    estado: 'error',
    error: textoDelRechazo(resultado, { inexistente: textos.invalido, invalido: textos.invalido }),
  }
}
