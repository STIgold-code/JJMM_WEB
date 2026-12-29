'use client'

import { eliminarLaEquivalencia, guardarLaEquivalencia } from '../../acciones/equivalencias'
import {
  type EquivalenciaDelPanel,
  type ErroresDeEquivalencia,
  type FormularioDeEquivalencia,
  formularioDeEquivalencia,
  hayCambiosEnLaEquivalencia,
} from '../../dominio/equivalencias'
import { Campo } from '../comunes/campo'
import { HojaDeEdicion } from '../comunes/hoja-de-edicion'
import { useFormularioEnHoja } from '../comunes/use-formulario-en-hoja'
import { EliminarDesdeLaHoja } from '../comunes/eliminar-desde-la-hoja'

interface Props {
  // Nulo: «Nueva equivalencia».
  equivalencia: EquivalenciaDelPanel | null
  puedeEliminar: boolean
  alCerrar: () => void
}

function Eliminar({
  equivalencia,
  alEliminar,
}: {
  equivalencia: EquivalenciaDelPanel
  alEliminar: () => void
}) {
  return (
    <EliminarDesdeLaHoja
      accion="Eliminar equivalencia"
      titulo={`¿Eliminar la equivalencia de «${equivalencia.palabra}»?`}
      texto={`Quien busque «${equivalencia.palabra}» dejará de ver los resultados de «${equivalencia.termino}». No se puede deshacer.`}
      eliminar={() => eliminarLaEquivalencia(equivalencia.id)}
      alEliminar={alEliminar}
    />
  )
}

interface PropsDeCampos {
  formulario: FormularioDeEquivalencia
  errores: Partial<ErroresDeEquivalencia>
  cambiar: <C extends keyof FormularioDeEquivalencia>(
    campo: C,
    valor: FormularioDeEquivalencia[C],
  ) => void
}

function Campos({ formulario, errores, cambiar }: PropsDeCampos) {
  return (
    <>
      <Campo
        id="equivalencia-palabra"
        etiqueta="Palabra de uso diario"
        required
        maxLength={60}
        placeholder="gaseosa"
        ayuda="Como la escribe la gente, de 2 a 60 caracteres. Se guarda en minúsculas; los acentos no cuentan, así que «celular» y «celulár» son la misma palabra."
        value={formulario.palabra}
        error={errores.palabra}
        onChange={(evento) => cambiar('palabra', evento.target.value)}
      />
      <Campo
        id="equivalencia-termino"
        etiqueta="Término del catálogo"
        required
        maxLength={80}
        placeholder="refrescos"
        ayuda="Como lo registra el catálogo de SUNAT, de 2 a 80 caracteres. Es lo que se busca en su lugar y lo que lee el visitante: compruébalo antes en el buscador."
        value={formulario.termino}
        error={errores.termino}
        onChange={(evento) => cambiar('termino', evento.target.value)}
      />
    </>
  )
}

// Panel lateral para crear o editar una equivalencia (`equivalencia` nula: una nueva). El
// servidor valida todo de nuevo; solo el administrador ve «Eliminar».
export function HojaDeEquivalencia({ equivalencia, puedeEliminar, alCerrar }: Props) {
  const edicion = useFormularioEnHoja<FormularioDeEquivalencia, ErroresDeEquivalencia>({
    inicial: formularioDeEquivalencia(equivalencia),
    hayCambios: hayCambiosEnLaEquivalencia,
    guardarEnServidor: (datos) => guardarLaEquivalencia(equivalencia?.id ?? null, datos),
    alGuardar: alCerrar,
  })
  return (
    <HojaDeEdicion
      abierta
      alCerrar={alCerrar}
      titulo={equivalencia ? 'Editar equivalencia' : 'Nueva equivalencia'}
      descripcion="Cuando alguien busque la palabra, el buscador le mostrará lo que el catálogo registra con el término."
      sucio={edicion.sucio}
      guardando={edicion.guardando}
      textoDeGuardar="Guardar equivalencia"
      alGuardar={edicion.guardar}
      eliminar={
        equivalencia &&
        puedeEliminar && <Eliminar equivalencia={equivalencia} alEliminar={alCerrar} />
      }
    >
      <Campos formulario={edicion.formulario} errores={edicion.errores} cambiar={edicion.cambiar} />
    </HojaDeEdicion>
  )
}
