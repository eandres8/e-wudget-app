## 1. Dominio y datos

- [x] 1.1 Crear la entidad `DatabaseInfo` en `core/entities/database-info.ts` (conteos, tamaño, versión de esquema y etiqueta KB/MB) con su test
- [x] 1.2 Crear el contrato `DatabaseInfoRepository` y su implementación mock en `core/repositories/database-info/`
- [x] 1.3 Implementar `SqliteDatabaseInfoRepository` (`COUNT(*)` de las tres tablas, `page_count` × `page_size`, `user_version`) y su test, siguiendo `sqlite-group.repository.test.ts`
- [x] 1.4 Crear `DatabaseInfoService` con `Result`
- [x] 1.5 Registrar repositorio y servicio en `provideCore` y `provideCoreMocks` (`core/core.providers.ts`)

## 2. Componentes compartidos

- [x] 2.1 Crear el organismo `database-info-card` (ts, html y test): archivo, tamaño, contadores y badge "Protegida" / "Sin contraseña"
- [x] 2.2 Crear el organismo `password-panel` (ts, html y test): estado, acciones Agregar/Modificar/Quitar y formulario inline con `text-field` y validación de contraseña vacía

## 3. ViewModel y vista

- [x] 3.1 Ampliar `SettingsViewModel`: sección `database` en el toggle, carga de `DatabaseInfo` al abrirla y manejo de error de lectura
- [x] 3.2 Agregar al view-model el estado y las acciones de la contraseña mock (`passwordEnabled`, `passwordMode`, guardar y quitar)
- [x] 3.3 Agregar al view-model la eliminación mock (`pendingDatabaseRemoval`, pedir, confirmar sin borrar, descartar)
- [x] 3.4 Actualizar `settings.page.html` y `settings.page.ts`: alternar catálogo y base de datos con `@if`, y bottom-sheet "Eliminar base de datos"

## 4. Pruebas y verificación

- [x] 4.1 Agregar casos a `settings.page.test.ts`: abrir la pestaña y ver los conteos, ver el cambio tras crear un grupo, flujo de contraseña, validación vacía, confirmar y conservar la eliminación
- [x] 4.2 Ejecutar `npm test` y `npm run typecheck` sin errores
- [ ] 4.3 Probar en el simulador (`npm run ios`) que los contadores coinciden con los datos reales y que eliminar no borra nada
