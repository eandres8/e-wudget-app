---
name: "FinanzApp Clean Slate"
description: "Sistema de diseño minimalista, moderno y luminoso para finanzas personales y gestión de servicios domésticos con esquinas redondeadas y micro-sombras suaves."
---

## Overview

FinanzApp es un sistema de finanzas personales enfocado en la claridad, la paz mental y la eficiencia del usuario para el control de ingresos, egresos y pagos mensuales de servicios clasificados por inmueble o residencia. La estética está inspirada en una interfaz limpia, luminosa, de fondos blancos y grises tenues casi monocromáticos (`#F8F9FA` a `#F2F4F7`), con sutiles acentos oscuros contrastados y tipografía geométrica pulida. El diseño utiliza tarjetas suaves con bordes sutiles y esquinas redondeadas generosas (`24px` a `32px`), botones circulares para acciones rápidas e íconos direccionales claros.

## Colors

El esquema de color traduce la referencia provista: un lienzo predominantemente claro, neutro, sereno y de alto contraste tipográfico, con acentos funcionales sutiles para transacciones y categorías de servicios.

- **Primary:** Negro azabache profundo (`#121316`) que brinda autoridad y máxima legibilidad a saldos, titulares y botones activos.
- **Surface:** Blanco puro (`#FFFFFF`) y fondo general en gris niebla (`#F5F6F8`), produciendo capas tonales limpias y descansadas.
- **Success & Danger:** Tonalidades sobrias para ingresos (`#16A34A`) y egresos/alertas de vencimiento (`#DC2626`).
- **Accent Neutral:** Gris suave de apoyo (`#EBEFF2`) para botones secundarios y cápsulas de acción rápida.

```yaml
colors:
  success: "#16A34A"
  on-success: "#272727"
  danger: "#DC2626"
  on-danger: "#FFFFFF"
  warning: "#D97706"
  on-warning: "#2A2A2A"
  info: "#2563EB"
  on-info: "#FFFFFF"
  outline: "#E2E8F0"
  outline-variant: "#CBD5E1"
  light:
    primary: "#121316"
    on-primary: "#FFFFFF"
    primary-container: "#F1F3F5"
    on-primary-container: "#121316"
    secondary: "#475467"
    on-secondary: "#FFFFFF"
    secondary-container: "#F2F4F7"
    on-secondary-container: "#1D2939"
    surface: "#FFFFFF"
    on-surface: "#101828"
    surface-variant: "#F8F9FA"
    on-surface-variant: "#667085"
    background: "#F2F4F7"
    on-background: "#101828"
  dark:
    primary: "#F8F9FA"
    on-primary: "#121316"
    primary-container: "#1E2229"
    on-primary-container: "#F8F9FA"
    secondary: "#98A2B3"
    on-secondary: "#121316"
    secondary-container: "#1F242F"
    on-secondary-container: "#EAECF0"
    surface: "#16191F"
    on-surface: "#F8F9FA"
    surface-variant: "#1F232B"
    on-surface-variant: "#98A2B3"
    background: "#0E1014"
    on-background: "#F8F9FA"
```

## Typography

Utilizamos **Plus Jakarta Sans** para titulares y elementos numéricos de gran escala por sus curvas modernas y balance contemporáneo, complementado con **Inter** para cuerpos de texto, formularios e información transaccional altamente legible.

Icons: Material Symbols Outlined

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -1.0px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.75px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
```

## Layout & Spacing

El diseño adopta una cuadrícula fluida de una columna contenida adaptada a mobile (390px base con márgenes de pantalla de 20px o 24px). Las tarjetas usan separación estándar de 12px o 16px. Se preserva un espacio inferior generoso para la barra de navegación flotante e interacción cómoda con una sola mano.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

## Elevation & Depth

La interfaz emula la sutil profundidad vista en la imagen de referencia: tarjetas blancas puras elevadas sobre un fondo gris tenue mediante sombras difusas suaves (`box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.04)`) y bordes casi imperceptibles de 1px en `#EEF2F6`. Los contenedores de acción rápida y pastillas utilizan fondos planos grisáceos neutros sin sombras pesadas, manteniendo un aspecto pulcro y liviano.

## Shapes

Las tarjetas principales, contenedores de balance y hojas modales inferiores (bottom sheets) emplean un radio amplio y redondeado de `24px` a `32px` como se observa en la pantalla de bienvenida de referencia. Los botones de acción rápida son circulares o cápsula completa (`rounded-full`), mientras que los campos de entrada de datos y selects usan esquinas suaves de `14px` a `16px`.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Las transiciones enfatizan suavidad y naturalidad:
- **Bottomsheet:** Deslizamiento suave desde la parte inferior con curva desacelerada `cubic-bezier(0.16, 1, 0.3, 1)` y fondo con velo semitransparente atenuado.
- **Tarjetas y Botones:** Reducción de opacidad sutil al tacto (`active:scale-[0.98] transition-transform`) que refuerza la retroalimentación táctil de una aplicación nativa.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  surface-exit:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 1, 1)
```

## Voice & Content Strategy

- **Tono:** Claro, confiable, cotidiano y facilitador en español neutro latinoamericano.
- **Terminología consistente:** "Movimientos", "Ingresos", "Egresos", "Servicios", "Facturas", "Lugar / Inmueble" (ej. "Mi Casa", "Casa Familiar", "Apto Arrendado").
- **Etiquetas de acción:** Específicas y directas: "Registrar Factura", "Guardar Movimiento", "Pagar Servicio", "Nuevo Servicio".
- **Moneda:** Formato numérico con separador de miles y símbolo de moneda local (ej. `$1,450,000` o `$120.00`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html`: `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html`: `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html`: `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html`: `tabs-horizontal`, `tabs-with-icon`
