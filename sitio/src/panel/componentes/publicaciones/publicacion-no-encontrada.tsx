import { Newspaper } from 'lucide-react'
import Link from 'next/link'

import { RUTA_DE_PUBLICACIONES } from '../../dominio/publicaciones'
import { EstadoVacio } from '../comunes/estado-vacio'
import { Button } from '../ui/button'

// La publicación de la URL no existe (o la cuenta no puede leerla).
export function PublicacionNoEncontrada() {
  return (
    <section className="rounded-lg border bg-card shadow-sm">
      <EstadoVacio
        Icono={Newspaper}
        nivel="h1"
        titulo="No encontramos esa publicación"
        texto="Puede que alguien la haya eliminado. Vuelve a Publicaciones para ver las que hay."
      >
        <Button asChild variant="outline" className="mt-2 bg-card">
          <Link href={RUTA_DE_PUBLICACIONES}>Ir a Publicaciones</Link>
        </Button>
      </EstadoVacio>
    </section>
  )
}
