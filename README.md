# e-wudget

App móvil de finanzas personales para iOS y Android: controla ingresos, gastos,
servicios mensuales, préstamos y tarjetas de crédito, con etiquetas para clasificar.
Los datos se guardan en el dispositivo (SQLite): no hay backend y funciona sin conexión.

## Capturas

<p>
  <img src="assets/screenshots/starter%20view.png" alt="Configuración inicial" title="Configuración inicial" width="260">
  <img src="assets/screenshots/Home%20Screen.png" alt="Inicio" title="Inicio" width="260">
  <img src="assets/screenshots/register_outbound.png" alt="Nuevo movimiento" title="Nuevo movimiento" width="260">
</p>
<p>
  <img src="assets/screenshots/loans%20view.png" alt="Préstamos" title="Préstamos" width="260">
  <img src="assets/screenshots/credit%20card.png" alt="Tarjetas" title="Tarjetas" width="260">
  <img src="assets/screenshots/notifications%20view.png" alt="Notificaciones" title="Notificaciones" width="260">
</p>

<!-- Para agregar otra: guárdala en assets/screenshots/ y añade un <img> (los espacios se escriben %20). -->

## Funcionalidades

- **Configuración inicial:** tres pasos: tu nombre y el de la base de datos,
  etiquetas (opcionales) y servicios mensuales.
- **Inicio:** balance del período, registro de ingresos y gastos, navegación por
  mes y año, y filtros por tipo y etiquetas.
- **Préstamos:** alta, edición, pago de cuotas, historial, cierre y eliminación,
  con tasa estimada y proyección de lo que falta por pagar.
- **Tarjetas de crédito:** cupo y saldo utilizado, fechas de corte y pago,
  compras a cuotas y suscripciones.
- **Notificaciones:** avisos de tarjetas, servicios y suscripciones.
- **Ajustes:** etiquetas, tipos de servicio, información y borrado de la base de datos.

> Las notificaciones son por ahora datos de ejemplo: no salen de tus registros.
>
> La contraseña de la base de datos es por ahora simulada: no protege los datos.

## Tecnología

Angular 22 · Angular Native 0.17 (vistas nativas, sin WebView) · Expo 58 ·
React Native 0.88 · SQLite · Tailwind v4 · Signals · TypeScript 6 · Vitest

## Requisitos

- Node `^22.13` o `^24.3` y pnpm.
- iOS: macOS con Xcode y un simulador.
- Android: Android Studio con el SDK, un emulador o dispositivo y `ANDROID_HOME` definida.

## Empezar

```sh
pnpm install
pnpm start          # Metro: escanea el QR con Expo Go, o pulsa i / a
pnpm ios            # simulador de iOS
pnpm android        # emulador de Android
pnpm test           # Vitest en Node, sin simulador
pnpm typecheck
```

## Compilar para iOS y Android

Lo anterior ejecuta la app dentro de Expo Go. Para compilar tu propia app nativa
en local:

```sh
# Desarrollo
pnpm expo run:ios
pnpm expo run:android

# Release
pnpm expo run:ios --configuration Release
pnpm expo run:android --variant release
```

Para instalar en un dispositivo físico, añade `--device`.

- Las carpetas `ios/` y `android/` se generan al compilar y no se versionan.
- `app.json` no define `ios.bundleIdentifier` ni `android.package`: Expo los pide
  en la primera compilación y los guarda allí.
- La primera compilación también puede cambiar los scripts `ios` y `android` de
  `package.json`: revisa el diff antes de hacer commit.
- Un iPhone físico requiere firmar la app con una cuenta de Apple en Xcode.
- El release de Android se firma por defecto con la clave de depuración: sirve
  para probar, no para publicar en la tienda.

## Arquitectura

MVVM con una capa de dominio compartida:

```
View --> ViewModel --> Service --> Repository --> StorageService --> SQLite
                                       |
                                       +--> Entidades de dominio
```

Los servicios y repositorios responden con `Result`.

El porqué de las decisiones, Angular Native frente a React Native y qué implica no
tener servidor: [caso de estudio](./docs/case-study.md).

## Estructura

```
src/
  main.ts            monta la app y registra las implementaciones
  styles.css         hoja de Tailwind
  app/
    app.ts           componente raíz
    app.routes.ts    rutas y enlaces profundos
    ui/              view y viewmodel por funcionalidad
      startup/  onboarding/  shell/  dashboard/  loans/
      credit-cards/  notifications/  settings/
    core/            constants, entities, models, repositories, services, utils
    database/        apertura de SQLite y migraciones
    shared/          atoms, molecules, organisms, templates (Atomic Design)
assets/              íconos y capturas
docs/                decisiones de arquitectura
openspec/            especificaciones y cambios
resources/           tema y maquetas HTML
```

## Contribuir

- Lee [AGENTS.md](./AGENTS.md): reglas de arquitectura y diferencias con Angular web.
- Un cambio de esquema es siempre una migración nueva; las publicadas no se editan.
- Los cambios se especifican con OpenSpec (`openspec/`).
- Modelo de datos: [docs/database.md](./docs/database.md).
- Diseño visual: [resources/theme.md](./resources/theme.md).

## Licencia

MIT. Ver [LICENSE](./LICENSE).
