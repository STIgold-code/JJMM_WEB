'use client'

import type { ChangeEvent } from 'react'

import { guardarLosTextosDePagina } from '../../acciones/textos-de-pagina'
import {
  type FormularioDeTextos,
  hayCambiosEnLosTextos,
  LARGOS_DEL_SEO,
  PAGINAS,
  type TextosDePaginaGuardados,
} from '../../dominio/textos-de-pagina'
import type { ErroresDeTextos } from '../../dominio/validacion-de-textos-de-pagina'
import { AreaDeTexto } from '../comunes/area-de-texto'
import { Campo } from '../comunes/campo'
import { HojaDeEdicion } from '../comunes/hoja-de-edicion'
import { useFormularioEnHoja } from '../comunes/use-formulario-en-hoja'
import { VistaDeGoogle } from './vista-de-google'
import { VistaDeLaPaginaDelBlog } from './vista-de-la-pagina-del-blog'

interface Props {
  guardados: TextosDePaginaGuardados
  alCerrar: () => void
}

interface PropsDeCampos {
  formulario: FormularioDeTextos
  errores: Partial<ErroresDeTextos>
  cambiar: (campo: string, valor: string) => void
}

const enlazar =
  ({ formulario, errores, cambiar }: PropsDeCampos, pagina: string) =>
  (campo: string) => ({
    id: `${pagina}-${campo}`,
    value: formulario[campo] ?? '',
    error: errores[campo],
    onChange: (evento: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      cambiar(campo, evento.target.value),
  })

function CamposDeLaPagina(props: PropsDeCampos & { guardados: TextosDePaginaGuardados }) {
  const { pagina } = props.guardados
  const enlace = enlazar(props, pagina)
  return PAGINAS[pagina].campos.map((campo) =>
    campo.varias ? (
      <AreaDeTexto
        key={campo.nombre}
        etiqueta={campo.etiqueta}
        rows={3}
        maxLength={campo.maximo}
        ayuda={campo.ayuda ?? 'Opcional.'}
        {...enlace(campo.nombre)}
      />
    ) : (
      <Campo
        key={campo.nombre}
        etiqueta={campo.etiqueta}
        required={campo.obligatorio}
        maxLength={campo.maximo}
        ayuda={campo.ayuda}
        {...enlace(campo.nombre)}
      />
    ),
  )
}

function Google(props: PropsDeCampos & { guardados: TextosDePaginaGuardados }) {
  const enlace = enlazar(props, props.guardados.pagina)
  const descripcion = (props.formulario.seoDescripcion ?? '').trim().length
  return (
    <section aria-labelledby="titulo-google" className="grid gap-4 border-t pt-5">
      <h3 id="titulo-google" className="font-[650]">
        Cómo aparece en Google
      </h3>
      <Campo
        etiqueta="Título para Google"
        maxLength={LARGOS_DEL_SEO.seoTitulo}
        ayuda="Opcional. Si lo dejas vacío, se usan el título y la introducción de arriba."
        {...enlace('seoTitulo')}
      />
      <div className="grid gap-1">
        <AreaDeTexto
          etiqueta="Descripción para Google"
          rows={2}
          maxLength={LARGOS_DEL_SEO.seoDescripcion}
          {...enlace('seoDescripcion')}
        />
        <p aria-live="polite" className="justify-self-end text-xs text-muted-foreground">
          {`${descripcion} de ${LARGOS_DEL_SEO.seoDescripcion} caracteres`}
        </p>
      </div>
      <VistaDeGoogle formulario={props.formulario} guardados={props.guardados} />
    </section>
  )
}

// Panel lateral «Textos de la página» (maqueta aprobada) de /guia o /blog: los campos reales de su
// global y lo que muestra Google, con su vista previa. Se monta al abrirlo, con lo guardado.
export function HojaDeTextosDePagina({ guardados, alCerrar }: Props) {
  const { pagina, actualizadoEn } = guardados
  const edicion = useFormularioEnHoja<FormularioDeTextos, ErroresDeTextos>({
    inicial: guardados.formulario,
    hayCambios: hayCambiosEnLosTextos,
    guardarEnServidor: (formulario) =>
      guardarLosTextosDePagina({ ...formulario, pagina, actualizadoEn }),
    alGuardar: alCerrar,
  })
  const campos = {
    formulario: edicion.formulario,
    errores: edicion.errores,
    cambiar: edicion.cambiar,
    guardados,
  }
  return (
    <HojaDeEdicion
      abierta
      alCerrar={alCerrar}
      titulo={PAGINAS[pagina].titulo}
      descripcion={PAGINAS[pagina].descripcion}
      sucio={edicion.sucio}
      guardando={edicion.guardando}
      textoDeGuardar="Guardar"
      alGuardar={edicion.guardar}
    >
      <CamposDeLaPagina {...campos} />
      {pagina === 'blog' && (
        <VistaDeLaPaginaDelBlog formulario={edicion.formulario} guardados={guardados} />
      )}
      <Google {...campos} />
    </HojaDeEdicion>
  )
}
