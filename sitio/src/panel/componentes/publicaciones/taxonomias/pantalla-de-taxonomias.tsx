'use client'

import { Newspaper, Tag } from 'lucide-react'
import { useState } from 'react'

import type { DatosDeTaxonomias } from '../../../aplicacion/consultar-taxonomias'
import { RUTA_DE_PUBLICACIONES } from '../../../dominio/publicaciones'
import type { TipoDeTaxonomia } from '../../../dominio/taxonomias'
import { CabeceraDeEdicion } from '../../comunes/cabecera-de-edicion'
import { HojaDeTaxonomia, type TaxonomiaConUso } from './hoja-de-taxonomia'
import { ListaDeTaxonomias } from './lista-de-taxonomias'

interface Props {
  datos: DatosDeTaxonomias
  puedeEliminar: boolean
}

interface Abierta {
  tipo: TipoDeTaxonomia
  actual: TaxonomiaConUso | null
  // Cambia en cada apertura: el panel se vuelve a montar con lo guardado.
  vez: number
}

const TEXTOS = {
  categoria: {
    titulo: 'Categorías',
    descripcion: 'Temas del blog, por ejemplo «Tributación». Se muestran en orden alfabético.',
    vacio: {
      Icono: Newspaper,
      titulo: 'Todavía no hay categorías',
      texto:
        'Crea al menos una antes de publicar: cada publicación necesita una. También puedes crearla mientras escribes.',
    },
  },
  etiqueta: {
    titulo: 'Etiquetas',
    descripcion: 'Palabras clave, por ejemplo «IGV». Su color es el de su chip en el blog.',
    vacio: {
      Icono: Tag,
      titulo: 'Todavía no hay etiquetas',
      texto: 'Son opcionales. Aparecerán aquí con su color y cuántas publicaciones las usan.',
    },
  },
}

// Pantalla «Categorías y etiquetas» (maqueta aprobada): dos listas y un panel lateral para crear,
// renombrar, cambiar el color y, el administrador, eliminar.
export function PantallaDeTaxonomias({ datos, puedeEliminar }: Props) {
  const [abierta, setAbierta] = useState<Abierta | null>(null)
  const abrir = (tipo: TipoDeTaxonomia) => (actual: TaxonomiaConUso | null) =>
    setAbierta((anterior) => ({ tipo, actual, vez: (anterior?.vez ?? 0) + 1 }))
  const listas = { categoria: datos.categorias, etiqueta: datos.etiquetas }
  return (
    <div className="max-w-[48rem]">
      <CabeceraDeEdicion
        volverA={{ ruta: RUTA_DE_PUBLICACIONES, texto: 'Publicaciones' }}
        titulo="Categorías y etiquetas"
        bajada="Cómo se ordena el blog. Cada publicación tiene una categoría y puede tener varias etiquetas; cada una tiene su propia página en el blog."
      />
      <div className="grid gap-6">
        {(['categoria', 'etiqueta'] as const).map((tipo) => (
          <ListaDeTaxonomias
            key={tipo}
            tipo={tipo}
            {...TEXTOS[tipo]}
            lista={listas[tipo]}
            alAbrir={abrir(tipo)}
          />
        ))}
      </div>
      {abierta && (
        <HojaDeTaxonomia
          key={abierta.vez}
          tipo={abierta.tipo}
          actual={abierta.actual}
          puedeEliminar={puedeEliminar}
          alCerrar={() => setAbierta(null)}
        />
      )}
    </div>
  )
}
