import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "equivalencias_de_producto" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"palabra" varchar NOT NULL,
  	"termino" varchar NOT NULL,
  	"palabra_normalizada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "equivalencias_de_producto_id" integer;
  CREATE UNIQUE INDEX "equivalencias_de_producto_palabra_normalizada_idx" ON "equivalencias_de_producto" USING btree ("palabra_normalizada");
  CREATE INDEX "equivalencias_de_producto_updated_at_idx" ON "equivalencias_de_producto" USING btree ("updated_at");
  CREATE INDEX "equivalencias_de_producto_created_at_idx" ON "equivalencias_de_producto" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_equivalencias_de_producto_fk" FOREIGN KEY ("equivalencias_de_producto_id") REFERENCES "public"."equivalencias_de_producto"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_equivalencias_de_producto__idx" ON "payload_locked_documents_rels" USING btree ("equivalencias_de_producto_id");`)

  // Equivalencias iniciales, verificadas contra el catálogo. `palabra_normalizada` es la forma sin
  // acentos ni mayúsculas que calcula el hook de la colección (aquí coincide con la palabra). El
  // `down` las borra junto con la tabla.
  await db.execute(sql`
   INSERT INTO "equivalencias_de_producto" ("palabra", "termino", "palabra_normalizada") VALUES
    ('gaseosa', 'refrescos', 'gaseosa'),
    ('gaseosas', 'refrescos', 'gaseosas'),
    ('laptop', 'computadores notebook', 'laptop'),
    ('laptops', 'computadores notebook', 'laptops'),
    ('celular', 'teléfonos móviles', 'celular'),
    ('celulares', 'teléfonos móviles', 'celulares'),
    ('zapatilla', 'calzado', 'zapatilla'),
    ('zapatillas', 'calzado', 'zapatillas');`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "equivalencias_de_producto" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "equivalencias_de_producto" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_equivalencias_de_producto_fk";
  
  DROP INDEX "payload_locked_documents_rels_equivalencias_de_producto__idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "equivalencias_de_producto_id";`)
}
