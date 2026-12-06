# Tasks

## 1. Crear la capa `database` y mover el código

- [x] 1.1 Crear `src/app/database/migrations/` con `001-initial-schema.ts` a `004-places-to-groups.ts`, copiando el SQL tal cual desde `core/gateways/migrations.ts`, y `index.ts` que exporta `migrations` en orden; verificar con `npm run typecheck`
- [x] 1.2 Mover `app.database.ts` a `src/app/database/app.database.ts` apuntando al nuevo índice; verificar que el archivo existe y compila
- [x] 1.3 Actualizar los imports en `storage.service.ts` y en las cinco pruebas de repositorios (`sqlite-repositories`, group, setup, database-info, service); verificar con `grep -rn "core/gateways" src` sin resultados
- [x] 1.4 Eliminar `src/app/core/gateways/app.database.ts` y `migrations.ts` (y la carpeta si queda vacía); verificar con `npm run typecheck` y `npm test` en verde

## 2. Pruebas de la capa de migraciones

- [x] 2.1 Añadir `src/app/database/migrations/migrations.test.ts` que compruebe versiones 1, 2, 3, … contiguas y crecientes; verificar que la prueba pasa
- [x] 2.2 Añadir prueba de instalación nueva y de base ya actualizada: la versión final es la de la última migración y una segunda apertura no reaplica pasos; verificar con `npm test`
- [x] 2.3 Añadir pruebas de upgrade desde v1, v2 y v3 con datos sembrados (movimientos, grupos/lugares, perfil, marca de configuración) y verificar que tras migrar los datos y el vínculo movimiento-grupo se conservan; verificar con `npm test`
- [x] 2.4 Añadir prueba de migración fallida que compruebe rollback completo, versión anterior intacta y error propagado en `ready()`; verificar con `npm test`

## 3. Documentación

- [x] 3.1 Actualizar `AGENTS.md`: añadir `src/app/database/` al sistema de carpetas, quitar la mención de base de datos en `core/gateways/` y escribir la regla de no editar migraciones publicadas y añadir una nueva por cada cambio de esquema; verificar releyendo la sección
- [x] 3.2 Ejecutar `npm run typecheck` y `npm test` completos como comprobación final de integración
