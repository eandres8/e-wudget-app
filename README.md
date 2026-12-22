# e-wudget

App móvil de finanzas personales para iOS y Android: controla ingresos, gastos,
servicios mensuales y préstamos, clasificados con etiquetas.
Los datos se guardan en el dispositivo (SQLite): no hay backend y funciona sin conexión.

## Funcionalidades

- **Configuración inicial:** eliges tus etiquetas (opcionales) y servicios mensuales.
- **Inicio:** balance del período, registro de ingresos y gastos, navegación por
  mes y año, y filtros por tipo y etiquetas.
- **Préstamos:** alta, pago de cuotas, historial, cierre y eliminación, con tasa
  estimada y proyección de lo que falta por pagar.
- **Ajustes:** etiquetas, tipos de servicio, información y borrado de la base de datos.

> La contraseña de la base de datos es por ahora simulada: no protege los datos.

## Tecnología

Angular 22 · Angular Native (vistas nativas, sin WebView) · Expo 58 · SQLite ·
Tailwind v4 · Signals · Vitest

## Empezar

Necesitas Node, pnpm y un simulador o la app Expo Go.

```sh
pnpm install
pnpm start          # Metro: escanea el QR con Expo Go, o pulsa i / a
pnpm ios            # simulador de iOS
pnpm android        # emulador de Android
pnpm test           # Vitest en Node, sin simulador
pnpm typecheck
```

## Arquitectura

MVVM con una capa de dominio compartida:

```
View --> ViewModel --> Service --> Repository --> StorageService --> SQLite
                                       |
                                       +--> Entidades de dominio
```

Los servicios y repositorios responden con `Result`.

```
src/app/
  ui/<feature>/   view, viewmodel y componentes de cada pantalla
  core/           entidades, modelos, repositorios, servicios, utilidades
  database/       apertura de SQLite y migraciones
  shared/         atoms, molecules, organisms, templates (Atomic Design)
```

## Contribuir

- Lee [AGENTS.md](./AGENTS.md): reglas de arquitectura y diferencias con Angular web.
- Un cambio de esquema es siempre una migración nueva; las publicadas no se editan.
- Los cambios se especifican con OpenSpec (`openspec/`).
- Diseño visual: [resources/theme.md](./resources/theme.md).

## Licencia

MIT. Ver [LICENSE](./LICENSE).
