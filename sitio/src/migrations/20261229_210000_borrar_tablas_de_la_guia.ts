import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// La guía de clientes vive ahora en el portal de clientes de SigeMype. La migración
// 20261229_180420 retiró las colecciones del sitio pero conservó sus tablas; esta las borra,
// junto con su tipo enumerado y sus columnas en `payload_locked_documents_rels`.
//
// Es idempotente (IF EXISTS): una base que nunca tuvo esas tablas no falla.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "avisos_para_clientes_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "vencimientos_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "cronogramas_sunat_id";
  DROP TABLE IF EXISTS "avisos_para_clientes_documentos" CASCADE;
  DROP TABLE IF EXISTS "avisos_para_clientes" CASCADE;
  DROP TABLE IF EXISTS "vencimientos" CASCADE;
  DROP TABLE IF EXISTS "cronogramas_sunat_fechas_por_digito" CASCADE;
  DROP TABLE IF EXISTS "cronogramas_sunat" CASCADE;
  DROP TABLE IF EXISTS "guia_de_clientes" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_vencimientos_periodicidad";`)
}

// El borrado no se revierte: los datos no se respaldaron y la guía ya no es parte del sitio.
export async function down(_args: MigrateDownArgs): Promise<void> {}
