import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// La guía de clientes es información interna y se mudó al portal de clientes de SigeMype, así que
// el sitio deja de registrar `avisos-para-clientes`, `vencimientos`, `cronogramas-sunat` y la
// global `guia-de-clientes`.
//
// Sus tablas NO se borran: los datos de producción se conservan en la base. `migrate:create`
// generó los DROP de esas tablas, de su tipo enumerado y de sus columnas en
// `payload_locked_documents_rels`; se quitaron a mano. El snapshot (.json) sí queda sin esas
// tablas, como el esquema que el sitio usa ahora: las migraciones siguientes no las tocan.
//
// Lo único que cambia es el menú: se quita el ítem que llevaba a /guia (que ahora redirige al
// ingreso del portal).
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DELETE FROM "navegacion_items" WHERE "destino" = '/guia';`)
}

// No vuelve a crear el ítem: /guia ya no es una página del sitio. Si hiciera falta, el menú se
// edita desde el panel («Menú del sitio»).
export async function down(_args: MigrateDownArgs): Promise<void> {}
