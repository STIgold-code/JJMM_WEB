import { obtenerEquivalencias } from '@/modulos/codigo-de-producto/componentes/obtener-equivalencias'

// Equivalencias vigentes del buscador (S5): palabra de uso diario ya normalizada → término del
// catálogo tal como se muestra. Las mantiene el equipo en «Buscador de códigos» del panel.
export const equivalenciasVigentes = (): Promise<ReadonlyMap<string, string>> =>
  obtenerEquivalencias()
