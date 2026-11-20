## Why

La vista de Ajustes solo permite administrar grupos y servicios. El usuario no puede ver qué guarda la base de datos local ni cómo protegerla. El diseño (`resources/config.html`, sección 3) ya define esa pantalla, y hace falta llevarla a la app.

## What Changes

- Tercera pestaña "Base de datos" en el `segmented-toggle` de Ajustes.
- Tarjeta de información **funcional**: nombre del archivo, tamaño, cantidad de grupos, servicios y movimientos, y versión del esquema.
- Panel de contraseña **mock**: agregar, modificar y quitar, con estado solo en memoria (se pierde al reiniciar, no escribe en la base de datos).
- Acción "Eliminar base de datos" **mock**: pide confirmación en un bottom-sheet y no borra nada.
- El badge de la tarjeta refleja el estado del mock ("Protegida" / "Sin contraseña"). No se menciona AES-256, porque la base de datos no está cifrada.
- Los contadores usan "Grupos", no "Lugares" como el diseño.

## Capabilities

### New Capabilities
- `database-settings`: información de la base de datos local en Ajustes, y los flujos mock de contraseña y eliminación.

### Modified Capabilities

(ninguna: `openspec/specs/` está vacío)

## Impact

- Código nuevo en `src/app/core`: entidad `DatabaseInfo`, repositorio `database-info` (contrato, sqlite y mock) y `DatabaseInfoService`. Se registran en `core.providers.ts`.
- `SettingsViewModel` y `settings.page` (ts, html y test).
- Dos organismos nuevos en `src/app/shared/organisms`: `database-info-card` y `password-panel`.
- Sin dependencias nuevas: el tamaño sale de `PRAGMA page_count` × `page_size`, sin `expo-file-system`.
- Sin migraciones de esquema.
