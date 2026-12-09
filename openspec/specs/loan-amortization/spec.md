# loan-amortization Specification

## Purpose

Define cómo la app estima la tasa de un préstamo a partir de sus datos de origen y calcula lo que falta por pagar, y en qué casos no puede dar un resultado.

## Requirements

### Requirement: Tasa estimada del crédito
Con el valor desembolsado, el plazo total y la cuota, la app SHALL estimar la tasa mensual del préstamo suponiendo cuota fija: la tasa con la que esa cantidad de cuotas paga exactamente el desembolso. SHALL derivar la efectiva anual componiendo la mensual doce veces. La deuda actual SHALL NOT intervenir en la tasa. Los porcentajes SHALL mostrarse con dos decimales y coma decimal.

#### Scenario: Crédito con interés
- **WHEN** el desembolso es $20.000.000, el plazo 40 cuotas y la cuota $620.000
- **THEN** la tasa mensual es 1,09 % y la efectiva anual 13,94 %

#### Scenario: Crédito sin interés
- **WHEN** el desembolso es $1.200.000, el plazo 12 cuotas y la cuota $100.000
- **THEN** ambas tasas son 0,00 %

### Requirement: Datos del crédito coherentes
El valor desembolsado SHALL ser mayor que cero y el plazo un entero de 1 a 600. La app SHALL NOT guardar un préstamo cuya cuota multiplicada por el plazo sea menor que el desembolso, y SHALL explicar el motivo.

#### Scenario: La cuota no alcanza
- **WHEN** el usuario guarda un desembolso de $20.000.000 con 12 cuotas de $620.000
- **THEN** ve un mensaje de que la cuota y el plazo no cubren el valor desembolsado
- **AND** el préstamo no se guarda

#### Scenario: Plazo fuera de rango
- **WHEN** el usuario escribe 0 o 601 como plazo y guarda
- **THEN** ve un mensaje de error y el préstamo no se guarda

### Requirement: Cuotas pendientes
La app SHALL calcular las cuotas pendientes con la deuda actual, la cuota y la tasa estimada, no restando cuotas pagadas al plazo. Una última fracción menor al 1 % de la cuota SHALL NOT contar como otra cuota. Con deuda cero SHALL ser cero.

#### Scenario: Deuda en curso
- **WHEN** el crédito de ejemplo (1,09 % mensual, cuota $620.000) debe $14.200.000
- **THEN** quedan 27 cuotas

#### Scenario: Abono a capital
- **GIVEN** el mismo crédito
- **WHEN** la deuda baja a $10.000.000 sin cambiar la cuota
- **THEN** las cuotas pendientes son menos que antes

#### Scenario: Deuda saldada
- **WHEN** la deuda es $0
- **THEN** quedan 0 cuotas y $0 de interés

### Requirement: Interés por pagar
La app SHALL calcular el interés por pagar como el total de las cuotas que faltan, contando la última por su fracción, menos la deuda actual, redondeado a pesos y nunca negativo.

#### Scenario: Interés restante
- **WHEN** el crédito de ejemplo debe $14.200.000
- **THEN** el interés por pagar es $2.234.557

### Requirement: Reparto de la próxima cuota
La app SHALL repartir la próxima cuota en interés (deuda actual por la tasa mensual, redondeado a pesos) y abono a la deuda (el resto de la cuota, sin superar la deuda).

#### Scenario: Reparto
- **WHEN** el crédito de ejemplo debe $14.200.000
- **THEN** la próxima cuota se reparte en $155.299 de interés y $464.701 de abono

#### Scenario: Última cuota
- **WHEN** la deuda es menor que lo que la cuota abonaría
- **THEN** el abono es igual a la deuda

### Requirement: Cuota que no cubre el interés
Cuando el interés mensual de la deuda actual iguale o supere la cuota, la app SHALL NOT mostrar cuotas pendientes, interés por pagar ni reparto, y SHALL indicar que la cuota no cubre el interés.

#### Scenario: Deuda que no baja
- **WHEN** el crédito de ejemplo debe $60.000.000
- **THEN** la app indica que la cuota no cubre el interés de la deuda
