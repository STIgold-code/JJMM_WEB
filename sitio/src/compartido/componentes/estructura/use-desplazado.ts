'use client'

import { useRef, useSyncExternalStore } from 'react'

import { estaDesplazada, type UmbralDeDesplazamiento } from '@/compartido/dominio/desplazamiento'

function suscribir(avisar: () => void) {
  window.addEventListener('scroll', avisar, { passive: true })
  return () => window.removeEventListener('scroll', avisar)
}

// true cuando la página se desplazó más allá del umbral. En el servidor, false. Recuerda el
// último valor para aplicar los dos umbrales (ver `estaDesplazada`): con el mismo desplazamiento
// devuelve siempre lo mismo, como exige `useSyncExternalStore`.
export function useDesplazado(umbral: UmbralDeDesplazamiento): boolean {
  const activa = useRef(false)
  return useSyncExternalStore(
    suscribir,
    () => {
      activa.current = estaDesplazada(activa.current, window.scrollY, umbral)
      return activa.current
    },
    () => false,
  )
}
