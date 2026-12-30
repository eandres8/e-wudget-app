---
name: Caso de estudio
description: Arquitectura, decisiones técnicas, Angular Native frente a React Native y consecuencias de no usar un servidor, contadas desde la experiencia de construir eWudget.
---

# eWudget: una app nativa con Angular, sin servidor

> Caso de estudio · Andres Vega · Estado del proyecto: diciembre de 2026

eWudget es una app de finanzas personales para iOS y Android: movimientos, préstamos, tarjetas de crédito y servicios mensuales. Está hecha con Angular 22 sobre vistas nativas, guarda todo en el dispositivo y no tiene backend.

<p>
  <img src="../assets/screenshots/Home%20Screen.png" alt="Inicio con el balance del período" width="220">
  <img src="../assets/screenshots/loans%20view.png" alt="Lista de préstamos" width="220">
  <img src="../assets/screenshots/credit%20card.png" alt="Tarjetas de crédito" width="220">
</p>

## 1. Por qué existe

Prefiero Angular para el desarrollo web y tengo amplia experiencia con React y React Native (Expo). Cuando conocí [Angular Native](https://ng-native.com), quise responder una pregunta concreta: **¿se puede construir una app móvil de verdad con Expo y Angular?**

Una lista de tareas no la respondía. Elegí finanzas personales porque obliga a resolver problemas reales: dinero sin errores de redondeo, fechas de corte, datos que no se pueden perder y registros que deben cuadrar entre sí.

| | |
|---|---|
| **Mi rol** | Producto, decisiones de arquitectura y dominio, dirección del desarrollo con IA y code review |
| **Stack** | Angular 22, Angular Native 0.17, Expo 58, React Native 0.88, SQLite, Tailwind v4, TypeScript 6 |
| **Pruebas** | 934 en 154 archivos, sin simulador |
| **Esquema** | 8 migraciones |
| **Especificación** | 15 cambios archivados en OpenSpec |

## 2. Arquitectura

MVVM en la presentación, con una capa de dominio compartida modelada con DDD táctico: entidades, value objects, agregados y repositorios.

```mermaid
flowchart LR
    V[View] --> VM[ViewModel<br/>signals]
    VM --> S[Service<br/>caso de uso]
    S --> E[Entidades y<br/>value objects]
    S --> R[Repository<br/>contrato]
    R -. implementa .-> SQL[Sqlite...Repository]
    R -. implementa .-> M[Mock...Repository]
    SQL --> ST[StorageService] --> DB[(SQLite)]
```

- **Las reglas viven en el dominio.** Que un movimiento lleve como máximo tres etiquetas lo decide [`Movement`](../src/app/core/entities/movement.ts); el formulario solo lo refleja.
- **El ViewModel no conoce SQL ni tablas.** Expone signals y traduce entidades a lo que dibuja la pantalla.
- **La interfaz sigue Atomic Design** en [`shared/`](../src/app/shared): átomos, moléculas, organismos y plantillas que reciben datos ya preparados.

### Un recorrido completo: pagar la cuota de un préstamo

```mermaid
sequenceDiagram
    participant VM as LoanDetailViewModel
    participant S as LoanService
    participant L as Loan
    participant R as SqliteLoanRepository
    participant DB as SQLite
    VM->>S: pay(id, saldo)
    S->>L: pay(saldo)
    L-->>S: préstamo avanzado + número de cuota
    S->>S: Movement.register(...)
    S->>R: recordPayment(préstamo, movimiento, cuota)
    R->>DB: una transacción: loan + movement + etiquetas
    DB-->>VM: Result
    Note over VM: revision cambia y la pantalla relee
```

`Loan` es inmutable: pagar devuelve un préstamo nuevo, no modifica el anterior. Si algo falla antes de guardar, no hay estado a medias que deshacer.

**El costo.** Una función pequeña toca varios archivos: entidad, modelo, contrato, dos implementaciones, servicio y ViewModel. Para un CRUD sería excesivo. Aquí se justifica en préstamos y tarjetas, donde hay reglas, y pesa más de lo que aporta en catálogos simples. Además, `core/` mezcla el dominio con sus implementaciones SQLite; en un equipo más grande separaría la infraestructura.

## 3. Decisiones técnicas

### 3.1 Errores como valores

**Contexto.** Una consulta a SQLite puede fallar, y en una app sin servidor no hay otra copia de respaldo a la que acudir.
**Decisión.** Servicios y repositorios responden con [`Result`](../src/app/core/utils/types/result.type.ts) en vez de lanzar. TypeScript no deja leer `data` sin comprobar antes `isOk`.
**Costo.** Más líneas de propagación. Y no es uniforme: `Movement.register` todavía lanza y el servicio lo envuelve, mientras `Loan` y `CreditCard` ya responden `Result`. Hoy unificaría ese contrato desde la primera entidad.

### 3.2 Dinero en pesos enteros

**Contexto.** `0.1 + 0.2` no es `0.3` en coma flotante, y en finanzas eso se nota.
**Decisión.** [`Money`](../src/app/core/entities/money.ts) es un value object sobre `decimal.js` que redondea a pesos, y la base guarda `INTEGER`. El peso colombiano se usa sin centavos.
**Costo.** La app maneja una sola moneda. Añadir otra exige una migración y revisar las reglas de redondeo.

### 3.3 Estimar una tasa que el usuario no conoce

**Contexto.** Mucha gente sabe cuánto le prestaron, el plazo y la cuota, pero no la tasa. Despejarla de la fórmula de amortización no tiene solución cerrada.
**Alternativas.** Newton converge antes, pero puede salirse del intervalo válido.
**Decisión.** [Bisección](../src/app/core/entities/loan-amortization.ts) entre cero y `cuota / capital`, un rango donde la solución siempre está. Preferí un método predecible a uno rápido: son 100 iteraciones de aritmética simple.
**Costo.** Si la cuota incluye seguros, la tasa sale más alta que la real, y por eso la pantalla la presenta como estimación. El razonamiento está en el [diseño del cambio](../openspec/changes/archive/2026-12-09-add-loan-interest/design.md).

### 3.4 Migraciones que no se editan, y una excepción

**Contexto.** Sin servidor, cada teléfono migra su propia base. Si edito una migración publicada, las instalaciones nuevas y las antiguas terminan con esquemas distintos.
**Decisión.** Todo cambio de esquema es un archivo nuevo, y hay [pruebas](../src/app/database/migrations/migrations.test.ts) que abren bases de versiones anteriores con datos y las actualizan.
**La excepción.** Reescribí la migración 004 al pasar de grupos a etiquetas. La app no estaba publicada ni instalada, y conservar la cadena *lugar → grupo → etiqueta* solo dejaba historia de una base que nadie tenía. El costo fue borrar las bases de desarrollo. La excepción y su motivo quedaron [por escrito](../openspec/changes/archive/2026-12-22-groups-to-tags/design.md): una regla sirve cuando se sabe qué protege.

### 3.5 Borrar la base sin dejar restos

**Contexto.** Borrar los datos parece un `DELETE`, pero quedan cachés en memoria, pantallas montadas y consultas en curso.
**Alternativas.** Vaciar tabla por tabla obliga a recordar cada tabla nueva.
**Decisión.** Cerrar, borrar el archivo y reabrir, con las consultas en espera mientras dura el ciclo ([`StorageService.recreate`](../src/app/core/services/storage.service.ts)). Después sube un contador, [`DatabaseGeneration`](../src/app/core/services/database-generation.ts), y cada caché o pantalla que dependía de la base anterior se descarta sola.
**Costo.** Una caché nueva que no consulte ese contador serviría datos borrados. Hoy lo cubren un comentario y las pruebas de cada repositorio, no el compilador.

### 3.6 Decisión abierta: que cuotas y movimientos cuadren

Es lo más difícil del proyecto y sigo trabajando en ello. El balance sale de los movimientos, así que cada cuota pagada debe aparecer ahí **una vez y solo una**.

**Préstamos: resuelto dentro de la app.**

- El préstamo y su movimiento se guardan en una sola transacción: los dos o ninguno.
- Un [índice único](../src/app/database/migrations/005-loans.ts) sobre préstamo y número de cuota impide registrar la misma dos veces, aunque falle el bloqueo de doble toque de la pantalla.
- Descarté eventos de dominio entre `Loan` y `Movement`. Desacoplan más, pero admiten un instante en que uno está guardado y el otro no.
- Queda un hueco: si alguien anota a mano el mismo pago como gasto, la app no lo detecta.

**Tarjetas: en curso.** Hoy las compras y sus cuotas calculan el saldo de la tarjeta, pero no generan movimientos. Conectarlas sin cuidado cuenta el mismo dinero dos veces: al comprar y al pagar la tarjeta.

| Opción | A favor | En contra |
|---|---|---|
| Movimiento al comprar | Refleja cuándo se decidió el gasto | El balance baja antes de que salga el dinero; el pago de la tarjeta no puede contar como gasto |
| Movimiento por cuota facturada | Reparte el gasto en el tiempo | Hoy la cuota se calcula, no se guarda: cambiar el día de corte reescribiría lo ya registrado |
| Movimiento al pagar la tarjeta | Coincide con la salida real de dinero | Pierde el detalle de en qué se gastó |

No es una pregunta de código, sino de dominio: qué significa "gasto" para quien usa la app. Hasta responderla, prefiero que la app no registre esas cuotas a que registre cifras erradas.

## 4. Angular Native frente a React Native

Mi punto de partida, para que se lea con ese filtro: tengo amplia experiencia con React Native y prefiero Angular.

Lo primero es aclarar qué cambia. Angular Native **no es un WebView**. Según su [documentación](https://ng-native.com/guide/comparison), usa Fabric, el mismo renderer de React Native, y reemplaza React, JSX, los hooks y el reconciliador. La vista nativa final es la misma; cambia cómo se programa.

| | React Native | Angular Native |
|---|---|---|
| **Interfaz** | JSX | Plantillas compiladas por adelantado (AOT) |
| **Estado** | Hooks y re-render | Signals, sin zone.js |
| **Dependencias** | Context o librerías | Inyección de dependencias incluida |
| **Navegación** | Librería a elegir | Angular Router sobre pilas nativas |
| **Estilos** | Objetos de estilo | CSS compilado, con límites nativos |
| **Módulos nativos** | Ecosistema más grande | Reutiliza los de Expo; puede hacer falta un adaptador |
| **Madurez** | Estable y muy usado | Alfa |

**Lo que aportó Angular aquí.** La inyección de dependencias encaja con la arquitectura: [`core.providers.ts`](../src/app/core/core.providers.ts) cambia SQLite por mocks en un solo lugar. Los signals permiten que el estado derivado, como la proyección de un préstamo, se declare una vez con `computed` y sin listas de dependencias. Y hay menos que elegir: router, formularios e inyección vienen de la misma casa.

**Lo que cuesta.**

- **Es una alfa.** Su documentación pide tratarla como un prototipo funcional y advierte que varias de sus integraciones no están verificadas en hardware. Por eso fijé la versión exacta de todos sus paquetes.
- **Menos respuestas hechas.** Ante un error raro hay pocos ejemplos: toca leer documentación y código fuente.
- **Parece web, pero no lo es.** No hay DOM, y parte del CSS y de Tailwind se descarta al compilar.
- **Contratar es más difícil.** Hay más gente con experiencia en React Native.

**Lo que no afirmo.** No medí rendimiento, y la comparación oficial tampoco publica cifras. Compartir renderer no demuestra que rindan igual.

**Cuándo elegiría cada uno**

- **React Native:** un producto comercial con plazos, un equipo de React o dependencia de muchas librerías nativas. Es mi recomendación por defecto hoy.
- **Angular Native:** un equipo fuerte en Angular, una app interna o un producto que tolere cambios del framework.

Para limitar ese riesgo, el dominio casi no depende del framework: las entidades son TypeScript puro y los servicios y repositorios solo usan de Angular la inyección y los signals. Si tuviera que migrar, reescribiría sobre todo la interfaz.

## 5. Sin servidor: qué se gana y qué se pierde

**Lo que se gana**

- **Funciona sin conexión**, sin estados de carga de red ni reintentos.
- **Privacidad por diseño.** La app no envía los datos financieros a ningún servidor, y no hay una base central que se pueda filtrar.
- **Costo y operación.** No hay hosting, autenticación ni guardias que atender.
- **Consistencia simple.** Una transacción local resuelve lo que entre servicios exigiría coordinación.

**Lo que se pierde**

- **Si se pierde el teléfono, se pueden perder los datos.** La app no ofrece respaldo ni exportación. Es la desventaja más seria.
- **No hay varios dispositivos** ni finanzas compartidas en pareja o familia.
- **Un error en una migración es difícil de reparar.** Ocurre en cada teléfono y no puedo entrar a corregirlo. De ahí el cuidado de la sección 3.4.
- **Poca visibilidad.** Sin telemetría, solo sé de un fallo si alguien lo cuenta.
- **Local no significa cifrado.** La app no cifra la base; la contraseña que aparece en Ajustes es simulada.

**Cuándo añadiría un backend.** Cuando los usuarios necesiten varios dispositivos o compartir cuentas, no antes. Primero haría exportación y respaldo cifrado, que cubren el riesgo mayor sin operar un servidor.

**Qué cambiaría.** Los contratos de repositorio permiten añadir una fuente remota sin tocar las vistas, y los registros nuevos ya usan UUID. Pero no sería solo cambiar una implementación: faltan marcas de modificación, borrados lógicos, resolución de conflictos y autenticación. Con saldos, "gana el último que escribe" no es aceptable; sincronizaría los movimientos como hechos y recalcularía lo derivado.

## 6. Calidad y proceso

### Pruebas

Las pruebas corren en Node en unos segundos. Las de repositorios ejecutan SQL real contra una base en memoria, no contra un mock: provocan fallos a mitad de una transacción y comprueban que no quede nada escrito.

Lo que **no** prueban es el diseño en pantalla, el teclado real ni los gestos. Eso lo reviso a mano; faltan pruebas de extremo a extremo en dispositivo.

### Desarrollo con IA, dirigido

Esta app se hizo con IA, y prefiero explicar cómo:

1. **Prototipo visual** con Google Stitch; las maquetas están en [`resources/`](../resources).
2. **Especificación antes que código** (SDD) con [OpenSpec](../openspec): cada cambio relevante tiene propuesta, diseño con alternativas descartadas, escenarios y tareas.
3. **Implementación con agentes**, bajo las reglas de [`AGENTS.md`](../AGENTS.md).
4. **Code review personal** y ajustes manuales de diseño e implementación para mantener la coherencia.

Las decisiones importantes las tomé yo. La IA aceleró la escritura y la exploración de alternativas; definir qué construir, qué riesgo aceptar y cuándo una solución no encajaba siguió siendo mi trabajo.

También aprendí a **corregir el proceso, no solo el código**. Cuando un resultado no era el que buscaba, además de arreglarlo ajusté los skills y la configuración que guían a los agentes. `AGENTS.md` lo muestra: con el proyecto fue ganando reglas sobre carpetas, selectores y migraciones. Un arreglo en el código sirve una vez; una regla evita que el error vuelva.

`[Andres: añade aquí un ejemplo concreto de una propuesta de la IA que rechazaste o corregiste en code review, y por qué.]`

### Cuando el modelo estaba mal: de lugares a etiquetas

Al principio cada movimiento pertenecía a un *lugar*. Luego fue un *grupo*. Ninguno alcanzaba: un mercado puede ser "Comida" y "Familia" a la vez, y renombrar un grupo obligaba a reescribir movimientos.

El problema no era el nombre, sino la relación. Con las [etiquetas](../openspec/changes/archive/2026-12-22-groups-to-tags/design.md), un movimiento lleva de cero a tres, enlazadas por id. Renombrar cambia una fila. El filtro usa `EXISTS` en vez de `JOIN` para que un movimiento con dos etiquetas elegidas no se sume dos veces. Cuando un concepto cuesta nombrarlo, suele ser el modelo el que pide un cambio.

## 7. Límites y próximos pasos

Lo que hoy no está terminado:

- Las notificaciones muestran datos de ejemplo.
- La contraseña de la base es simulada.
- La categoría de un movimiento no se guarda como dato propio, solo su texto e icono, así que no se puede agrupar por ella con fiabilidad.

Lo que sigue, en orden:

1. Conectar las tarjetas con los movimientos sin duplicar registros.
2. Exportación y respaldo cifrado.
3. Notificaciones a partir de datos reales.
4. Pruebas de extremo a extremo en dispositivo.

**La respuesta a la pregunta inicial.** Sí, se puede construir una app funcional con Expo y Angular, y la experiencia de desarrollo es buena si ya se piensa en Angular. Para un producto comercial esperaría a que el framework madure. Lo que más me llevo no es del framework: lo difícil fue decidir qué significa cada registro y asegurar que todos cuenten la misma historia.

---

Más detalle: [modelo de datos](./database.md) · [especificaciones](../openspec/specs) · [cómo ejecutar la app](../README.md)
