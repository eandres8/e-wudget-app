import { Injectable, inject } from '@angular/core';

import { Money } from '../domain/money.ts';
import { Movement, type MovementKind } from '../domain/movement.ts';
import type { MovementCategory } from '../domain/movement-category.ts';
import { MovementRepository } from '../domain/movement.repository.ts';
import type { Place } from '../domain/place.ts';
import { now } from '../../shared/time/calendar.ts';

/** What the form collects. The amount is raw text: "178,400", "1.200.000". */
export interface RegisterMovementCommand {
  kind: MovementKind;
  concept: string;
  amount: string;
  category: MovementCategory | undefined;
  place: Place | undefined;
  detail?: string;
}

/** Use case: record a new income or expense. Throws an Error with a message fit to show. */
@Injectable()
export class RegisterMovement {
  private readonly movements = inject(MovementRepository);

  async execute(command: RegisterMovementCommand): Promise<Movement> {
    const digits = command.amount.replace(/\D/g, '');
    if (!digits) throw new Error('Ingresa el monto');
    if (!command.category) throw new Error('Elige una categoría');
    if (!command.place) throw new Error('Elige a qué lugar pertenece');

    const movement = Movement.register(
      {
        kind: command.kind,
        concept: command.concept,
        amount: Money.of(digits),
        category: command.category,
        place: command.place,
        detail: command.detail,
      },
      this.movements.nextId(),
      now(),
    );
    await this.movements.add(movement);
    return movement;
  }
}
