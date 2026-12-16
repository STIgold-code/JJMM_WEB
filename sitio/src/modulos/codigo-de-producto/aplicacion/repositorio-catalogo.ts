import type { Catalogo } from '../dominio/catalogo'

// Fuente del catálogo. Es una versión fija de un estándar (S1): se lee una vez y se busca en
// memoria en el servidor.
export interface RepositorioCatalogo {
  obtener(): Promise<Catalogo>
}
