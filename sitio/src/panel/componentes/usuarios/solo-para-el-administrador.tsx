import { Lock } from 'lucide-react'
import Link from 'next/link'

import { RUTA_DE_MI_CUENTA } from '../../dominio/usuarios'
import { EstadoVacio } from '../comunes/estado-vacio'
import { Button } from '../ui/button'

const TEXTO_DE_USUARIOS =
  'Las cuentas del panel las crea y administra el administrador del estudio. Para cambiar tu nombre o tu contraseña, entra a Mi cuenta.'

interface Props {
  // Por qué esta pantalla es solo del administrador; sin él, el de «Usuarios».
  texto?: string
  // A dónde lleva el botón; sin él, a «Mi cuenta».
  volverA?: { ruta: string; texto: string }
}

// Lo que ve un editor si entra a una pantalla solo del administrador (lo decide el servidor con
// el rol de la sesión; el menú ya no le muestra la entrada).
export function SoloParaElAdministrador({
  texto = TEXTO_DE_USUARIOS,
  volverA = { ruta: RUTA_DE_MI_CUENTA, texto: 'Ir a Mi cuenta' },
}: Props) {
  return (
    <section
      aria-labelledby="titulo-solo-administrador"
      className="rounded-lg border bg-card text-card-foreground shadow-sm"
    >
      <EstadoVacio
        Icono={Lock}
        nivel="h1"
        idDelTitulo="titulo-solo-administrador"
        titulo="Solo para el administrador"
        texto={texto}
      >
        <Button asChild variant="outline" className="mt-2 bg-card">
          <Link href={volverA.ruta}>{volverA.texto}</Link>
        </Button>
      </EstadoVacio>
    </section>
  )
}
