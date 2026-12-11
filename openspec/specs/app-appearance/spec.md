# app-appearance Specification

## Purpose

Define la apariencia con la que arranca la app: siempre en el tema claro, sin depender del esquema del sistema ni del contenedor que la ejecuta.

## Requirements

### Requirement: Arranque en tema claro
La app SHALL mostrar el tema claro desde el primer fotograma de un arranque en frío, aunque el dispositivo tenga el esquema oscuro activado, y SHALL NOT requerir recargar la app para ello.

#### Scenario: Dispositivo en modo oscuro
- **GIVEN** el sistema del dispositivo está en modo oscuro
- **WHEN** el usuario abre la app por primera vez, incluso desde Expo Go
- **THEN** la app se pinta con la paleta clara
- **AND** no hace falta recargarla

#### Scenario: Dispositivo en modo claro
- **GIVEN** el sistema del dispositivo está en modo claro
- **WHEN** el usuario abre la app
- **THEN** la app se pinta con la paleta clara

### Requirement: El cambio de esquema del sistema no altera el tema
Mientras la app no ofrezca un selector de tema, un cambio del esquema del sistema con la app abierta SHALL NOT cambiar su paleta.

#### Scenario: El sistema pasa a oscuro con la app abierta
- **GIVEN** la app está abierta con el tema claro
- **WHEN** el sistema cambia a modo oscuro
- **THEN** la app mantiene la paleta clara

### Requirement: Barra de estado acorde al tema claro
La barra de estado SHALL mostrar sus iconos en el estilo que contrasta con el fondo claro.

#### Scenario: Iconos de la barra de estado
- **WHEN** la app se muestra con el tema claro
- **THEN** los iconos de la barra de estado son oscuros
