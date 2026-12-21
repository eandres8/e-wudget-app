# Spec Delta

## MODIFIED Requirements

### Requirement: Resumen consolidado
La vista SHALL mostrar una tarjeta de resumen con el saldo utilizado total, la cantidad de tarjetas, una barra de uso, el cupo disponible total y el cupo total. El saldo utilizado total SHALL ser la suma del saldo utilizado de cada tarjeta, que incluye lo pendiente de sus compras en cuotas. El cupo disponible total SHALL ser el cupo total menos el saldo utilizado total, y SHALL NOT bajar de $0. La barra SHALL llenarse según el porcentaje de uso, redondeado y acotado entre 0 % y 100 %, y SHALL estar vacía cuando el cupo total es $0. Los montos SHALL usar el formato de pesos de la app, con punto como separador de miles.

#### Scenario: Totales de la lista
- **WHEN** hay tres tarjetas con saldos de $2.450.000, $1.180.000 y $660.000 y cupos de $8.000.000, $6.000.000 y $4.000.000, y ninguna tiene compras en cuotas
- **THEN** el resumen muestra un saldo utilizado total de $4.290.000
- **AND** muestra un disponible de $13.710.000 y un cupo de $18.000.000
- **AND** muestra "3 tarjetas" y la barra llena al 24 %

#### Scenario: Totales con compras en cuotas
- **WHEN** una tarjeta con saldo manual $1.000.000 y cupo $8.000.000 tiene $2.280.000 pendientes en compras, y es la única tarjeta
- **THEN** el resumen muestra un saldo utilizado total de $3.280.000
- **AND** muestra un disponible de $4.720.000 y un cupo de $8.000.000

#### Scenario: Singular
- **WHEN** hay una sola tarjeta
- **THEN** el resumen indica "1 tarjeta"

#### Scenario: Saldo por encima del cupo
- **WHEN** el saldo utilizado total supera el cupo total
- **THEN** el disponible total muestra $0
- **AND** la barra se muestra llena al 100 %

#### Scenario: Sin tarjetas
- **WHEN** el usuario no ha registrado tarjetas
- **THEN** el resumen muestra $0, "0 tarjetas", disponible $0, cupo $0 y la barra vacía

### Requirement: Lista de tarjetas
La vista SHALL listar una tarjeta por fila, en el orden en que se registraron. Cada fila SHALL mostrar el nombre de la tarjeta, la franquicia con sus últimos 4 dígitos, los días de corte y de pago, el saldo utilizado y el cupo disponible de esa tarjeta. El saldo utilizado de cada tarjeta SHALL incluir lo pendiente de sus compras en cuotas. El cupo disponible de cada tarjeta SHALL ser su cupo menos su saldo utilizado, sin bajar de $0. Cada fila SHALL ser pulsable, mostrar el indicador de navegación y abrir el detalle de su tarjeta.

#### Scenario: Datos de una tarjeta
- **WHEN** hay una tarjeta "Bancolombia Black", Visa terminada en 4821, con corte el 15, pago el 2, cupo $8.000.000 y saldo $2.450.000, sin compras en cuotas
- **THEN** su fila muestra "Bancolombia Black", "Visa •••• 4821" y "Corte 15 · Pago 02"
- **AND** muestra saldo utilizado $2.450.000 y cupo disponible $5.550.000

#### Scenario: Fila con compras en cuotas
- **WHEN** una tarjeta con saldo manual $1.000.000 y cupo $8.000.000 tiene $2.280.000 pendientes en compras
- **THEN** su fila muestra saldo utilizado $3.280.000 y cupo disponible $4.720.000

#### Scenario: Orden de registro
- **WHEN** el usuario registra una tarjeta nueva teniendo otras
- **THEN** la nueva aparece al final de la lista

#### Scenario: Tarjeta sobregirada
- **WHEN** una tarjeta tiene un saldo mayor que su cupo
- **THEN** su cupo disponible muestra $0

#### Scenario: Abrir el detalle desde la fila
- **WHEN** el usuario pulsa la fila de una tarjeta
- **THEN** la app abre el detalle de esa tarjeta

#### Scenario: Fila accesible
- **WHEN** un lector de pantalla recorre la lista
- **THEN** cada fila se anuncia como un botón con el nombre de la tarjeta

## REMOVED Requirements

### Requirement: Tarjetas sin detalle
**Reason**: El detalle de tarjeta ya existe (`credit-card-detail`), así que las filas dejan de ser inertes.
**Migration**: La pulsación y el indicador de navegación de la fila quedan cubiertos por el requisito "Lista de tarjetas".
