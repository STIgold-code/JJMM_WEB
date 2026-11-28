'use client'

import { LARGOS_DEL_ESTUDIO } from '../../dominio/datos-del-estudio'
import { Campo } from '../comunes/campo'
import { TarjetaDelPanel } from '../inicio/tarjeta-del-panel'
import { enlazarTextoDelEstudio, REJILLA_DE_CAMPOS } from './marca-del-estudio'
import type { PropsDeSeccionDelEstudio } from './use-edicion-del-estudio'

type Enlazar = ReturnType<typeof enlazarTextoDelEstudio>

// Solo celulares peruanos (S9): el servidor rechaza un teléfono fijo.
function Celulares({ enlazar }: { enlazar: Enlazar }) {
  return (
    <>
      <Campo
        id="estudio-celular-whatsapp"
        etiqueta="Celular de WhatsApp"
        required
        inputMode="numeric"
        maxLength={20}
        ayuda="Lo usan el botón flotante y los botones de WhatsApp de portadas, áreas y planes."
        {...enlazar('celularWhatsApp')}
      />
      <Campo
        id="estudio-celular-llamadas"
        etiqueta="Celular para llamadas"
        required
        inputMode="numeric"
        maxLength={20}
        ayuda="Lo usan los botones «Llamar» de las portadas."
        {...enlazar('celularDeLlamadas')}
      />
    </>
  )
}

// «Contacto»: los celulares, el mensaje y el texto del botón flotante de WhatsApp y el correo
// general. Los de cada sede se editan en Sedes.
export function ContactoDelEstudio(props: PropsDeSeccionDelEstudio) {
  const enlazar = enlazarTextoDelEstudio(props)
  return (
    <TarjetaDelPanel
      idDelTitulo="titulo-contacto"
      titulo="Contacto"
      bajada="Solo celulares: el sitio no publica teléfonos fijos. Los de cada sede se editan en Sedes."
    >
      <div className={REJILLA_DE_CAMPOS}>
        <Celulares enlazar={enlazar} />
        <Campo
          id="estudio-mensaje-whatsapp"
          etiqueta="Mensaje de WhatsApp por defecto"
          className="grid gap-[0.4rem] sm:col-span-2"
          required
          maxLength={LARGOS_DEL_ESTUDIO.mensajeWhatsApp}
          ayuda="Con este texto se abre el chat cuando un botón no trae su propio mensaje."
          {...enlazar('mensajeWhatsApp')}
        />
        <Campo
          id="estudio-texto-flotante"
          etiqueta="Texto del botón flotante"
          required
          maxLength={LARGOS_DEL_ESTUDIO.textoDelBotonFlotante}
          {...enlazar('textoDelBotonFlotante')}
        />
        <Campo
          id="estudio-correo"
          etiqueta="Correo general"
          type="email"
          inputMode="email"
          required
          maxLength={254}
          {...enlazar('correo')}
        />
      </div>
    </TarjetaDelPanel>
  )
}
