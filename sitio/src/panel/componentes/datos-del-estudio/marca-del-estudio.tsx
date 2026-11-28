'use client'

import { LARGOS_DEL_ESTUDIO } from '../../dominio/datos-del-estudio'
import type { CampoDeTextoDelEstudio } from '../../dominio/lectura-de-datos-del-estudio'
import { Campo } from '../comunes/campo'
import { SelectorDeImagen } from '../comunes/selector-de-imagen'
import { TarjetaDelPanel } from '../inicio/tarjeta-del-panel'
import type { PropsDeSeccionDelEstudio } from './use-edicion-del-estudio'

// Valor, error y cambio de un campo de texto (se llaman igual en el formulario y en los errores).
export function enlazarTextoDelEstudio({ formulario, errores, cambios }: PropsDeSeccionDelEstudio) {
  return (campo: CampoDeTextoDelEstudio) => ({
    value: formulario[campo],
    error: errores[campo],
    onChange: (evento: { target: { value: string } }) =>
      cambios.cambiarTexto(campo, evento.target.value),
  })
}

export const REJILLA_DE_CAMPOS = 'grid grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5 sm:grid-cols-2'

function Logotipos({ formulario, errores, cambios }: PropsDeSeccionDelEstudio) {
  return (
    <>
      <div className="sm:col-span-2">
        <SelectorDeImagen
          id="estudio-logo"
          etiqueta="Logotipo"
          valor={formulario.logo}
          alCambiar={(imagen) => cambios.cambiarImagen('logo', imagen)}
          ayuda="Va en la cabecera y en el pie. Mejor PNG con fondo transparente."
          error={errores.logo}
        />
      </div>
      <div className="sm:col-span-2">
        <SelectorDeImagen
          id="estudio-sello"
          etiqueta="Sello SIGE Mype"
          opcional
          valor={formulario.sello}
          alCambiar={(imagen) => cambios.cambiarImagen('sello', imagen)}
          ayuda="Opcional. Acompaña al logotipo en la cabecera."
          error={errores.sello}
        />
      </div>
    </>
  )
}

// «Marca»: nombres del estudio, lema, logotipo y sello.
export function MarcaDelEstudio(props: PropsDeSeccionDelEstudio) {
  const enlazar = enlazarTextoDelEstudio(props)
  return (
    <TarjetaDelPanel idDelTitulo="titulo-marca" titulo="Marca">
      <div className={REJILLA_DE_CAMPOS}>
        <Campo
          id="estudio-nombre-comercial"
          etiqueta="Nombre comercial"
          required
          maxLength={LARGOS_DEL_ESTUDIO.nombreComercial}
          {...enlazar('nombreComercial')}
        />
        <Campo
          id="estudio-razon-social"
          etiqueta="Razón social"
          required
          maxLength={LARGOS_DEL_ESTUDIO.razonSocial}
          {...enlazar('razonSocial')}
        />
        <Campo
          id="estudio-grupo"
          etiqueta="Nombre del grupo"
          maxLength={LARGOS_DEL_ESTUDIO.grupo}
          {...enlazar('grupo')}
        />
        <Campo
          id="estudio-lema"
          etiqueta="Lema"
          maxLength={LARGOS_DEL_ESTUDIO.lema}
          {...enlazar('lema')}
        />
        <Logotipos {...props} />
      </div>
    </TarjetaDelPanel>
  )
}
