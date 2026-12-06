# AGENTS.md

This is an Angular app rendering real native iOS and Android views with
[Angular Native](https://ng-native.com): Angular components on React Native's Fabric renderer,
inside an Expo app. It is not a web app and not React: there is no DOM and no JSX.

The whole documentation, for reading before a change: https://ng-native.com/llms-full.txt. An
outline with a line per page: https://ng-native.com/llms.txt.

Angular's own rules apply as well: https://angular.dev/assets/context/best-practices.md. Its
browser-only parts do not: there is no `NgOptimizedImage` (use `<image>`), and no AXE
(accessibility is the props below). Where the two disagree, this file wins.

## Commands

```sh
npm start           # Metro; press i or a for a simulator, or scan the QR code with Expo Go
npm run ios         # the iOS simulator
npm run android     # the Android emulator
npm test            # Vitest, in Node against a fake native layer: no simulator needed
npm run typecheck
```

`src/main.ts` mounts the root component, `src/app/app.ts`. Run `npm test` and `npm run typecheck` after a
change; both are fast.

## Rules that are easy to get wrong

- **Element names are lowercase:** `<view>`, `<text>`, `<pressable>`, `<scroll-view>`,
  `<text-input>`, `<image>`, `<switch>`, `<safe-area-view>`, `<virtual-list>`, `<modal>`. Each is
  imported from `@ng-native/components` into the component's `imports`, like any Angular
  component: `imports: [View, Text]`. `<View>` matches no component and fails the build, and an element used
  without its import renders as a plain view.
- **There is no DOM.** No `document`, no `window`, no `<button>`, `<a>`, `<input>` or `<img>`, no
  `@angular/platform-browser`, and no `@angular/animations`. Use the native elements above. HTML's
  text elements (`p`, `span`, `h1`, `strong`) draw as text and its layout elements (`div`,
  `section`, `ul`) as plain views, with none of a browser's default styles.
- **A component's host is a flex item.** `<case-list />` commits as a view of its own, with no
  `flex`, so a `flex: 1` scroll view inside it gets a height of zero and shows nothing. A component
  that fills the space it is given sets `host: { style: 'flex: 1' }` (or `:host { flex: 1; }`).
- **Text is drawn in a text element.** `<text>` is the one with inputs and outputs (`numberOfLines`,
  `(press)`). `p`, `span` and the other HTML text elements are text while they hold only text and
  other text elements; one that holds a view is a view. Text written straight into a view is given
  a paragraph of its own, one per run, and never flows inline with the elements beside it.
- **Events are native:** `(press)` on `<pressable>`, not `(click)`; `[(value)]` or `(changeText)` on
  `<text-input>`; `(scroll)`, `(layout)`. A pressable text is `<text pressable (press)="...">`.
- **Signals, zoneless, AOT.** State is signals and `computed()`; there is no zone.js, so nothing
  updates from a plain field changing outside a signal or an event.
- **No backticks inside an inline template**, even in an HTML comment: they end the template string
  and the build fails with a misleading parse error.
- **Accessibility is props:** `accessibilityRole="button"`, `accessibilityLabel`,
  `[accessibilityState]`. The web spellings work too, as aliases: `role`, and the `aria-*` names
  React Native maps (`aria-label`, `aria-checked`, `aria-hidden` and so on). Screen readers and
  the testing library's `getByRole` both read them.

## Styling

- `[style]` takes a React Native style object: camelCase keys, numbers in points
  (`{ padding: 16, backgroundColor: '#fff' }`).
- A component's `styles` is real CSS, compiled at build time: type, class, id and attribute
  selectors, combinators, `:host`, `@media`, custom properties, transitions and `@keyframes`.
  Float, `::before`/`::after`, `:hover` and `:focus-visible` are dropped with a build warning
  naming the file, line and reason - lay out with flexbox, grid or a block, and drive a hover or
  focus look from a bound attribute. Everything is `display: flex` with `flex-direction: column`
  by default, as in React Native.
- Tailwind v4 works through `@ng-native/tailwind`, with `ios:`, `android:` and `dark:` variants.

## Lists, navigation, forms

- A long list is `<virtual-list>`: `@for (row of list.window(); track row.slot)` recycles rows as
  they scroll. `<scroll-view>` renders everything, so keep it for short content.
- Navigation is `@angular/router` on native stacks and tabs: `provideNativeRouter(routes)` from
  `@ng-native/router` in `mount`'s `providers`, and `<native-stack-outlet />` in a template. Add
  `withComponentInputBinding()` from `@angular/router` for route params to arrive as inputs, in
  tests too.
- Forms are Signal Forms (`@angular/forms/signals`), with `[formField]` on `<text-input>` and
  `<switch>`.
- HTTP needs `provideNativeHttpClient()` from `@ng-native/platform/http`, not `provideHttpClient()`.

## Tests

`app.test.ts` shows the shape: `render(Component)`, then query with `screen.getByRole`,
`getByText` or `getByTestId` (which matches `nativeID` and `testID`), and act with
`userEvent.setup().press(...)` or `.type(...)`, all from `@ng-native/testing`. Tests run in Node
with no simulator, so write one alongside a change.

## Rules

- La aplicación debe ser desarrollada mediante la arquitectura MVVM
  - la carpeta `src/app/core` almacenara la capa de dominio (services, repositories, models, etc)
    - Se ha creado la utilidad de `Result` en `@src/app/core/utils/types/result.type.ts`
    - Las reglas de uso de los repositorios son:
      - Siempre responderán `Result`
      - Aqui se maneja el cache de la aplicación
      - En caso de que obtengamos los datos en JSON o como objeto plano, aqui se mapea a una entidad DDD
    - Los servicios deben:
      - responder utilizando el patron `Result` y captura las excepciones;
      - Son el punto de acceso a servicios de terceros como storage o APIs REST
- El dominio debe utilizar el skill `domain-driven-design` para el modelado de la lógica.
- Los componentes deben ser creados basados en el skill `atomic-design-fundamentals` y se deben almacenar en la carpeta `app/shared`
- Se debe indicar siempre al final de cada plan o ejecución de sesion de agentes que skill se uso.
- Si un template en un componente tiene más de 10 lineas, debe crearse un archivo .html al mismo nivel del componente .ts
- Los componentes deben estar creados con la estructura que los crea ng para agrupar componente, tests y si existe template .html
- Los selectores de los componentes no llevan el prefijo `app-` (por ejemplo `button`, `balance-card`). Un selector que coincide con un elemento HTML (como `button`) no se autocierra: se escribe `<button></button>`

## Sistema de carpetas

```
src/
├── app/
│   ├── app.ts               # Componente raíz y configuración de AppSafeArea / Router
│   ├── ui/                  # Capa de presentación (agrupada por funcionalidad / feature)
│   │   ├── dashboard/
│   │   │   ├── view/        # Vistas (componentes / pantallas)
│   │   │   ├── viewmodel/   # ViewModels
│   │   │   └── components/  # Componentes visuales específicos de esta vista
│   │   └── profile/
│   │       ├── view/
│   │       ├── viewmodel/
│   │       └── components/
│   ├── core/                # Capa de dominio (compartida globalmente)
│   │   ├── constants/       # Constantes, colores, temas
│   │   ├── gateways/        # Clientes HTTP, manejo de errores
│   │   ├── utils/           # Extensiones y funciones auxiliares (Result en utils/types)
│   │   ├── entities/        # Entidades de negocio independientes
│   │   ├── types/           # Tipos de datos generales
│   │   ├── models/          # Modelos de datos (DTOs, parseo JSON) y su mapeo a entidades
│   │   ├── repositories/    # Una carpeta por repositorio: contrato + implementaciones (sqlite, mock)
│   │   └── services/        # Servicios (storage, APIs) y casos de uso; con abstracción, una carpeta con contrato + implementaciones
│   ├── database/            # Apertura de SQLite (app.database.ts) y migraciones, una por archivo (migrations/NNN-nombre.ts)
│   └── shared/              # Capa de componentes compartidos
│       ├── atoms/
│       ├── molecules/
│       ├── organisms/
│       └── templates/
```

### Migraciones de base de datos

- Una migración ya publicada no se edita nunca: la base recuerda su versión, así que un paso modificado solo correría en instalaciones nuevas y los esquemas divergirían.
- Todo cambio de esquema es una migración nueva: un archivo `NNN-nombre.ts` en `src/app/database/migrations/` con la siguiente versión (`to`), añadido al final de `migrations/index.ts`, y una prueba de upgrade en `migrations.test.ts` si mueve o transforma datos.

Los imports usan el alias `@src/*` (`src/*`), por ejemplo `@src/app/core/utils/types/result.type.ts`.
