import { Tag } from '@src/app/core/entities/tag.ts';

/**
 * The tags the system owns. The migration seeds them with these ids, so they exist in every
 * database, are listed with the user's tags and can be filtered on, but are never edited or deleted.
 */
export const LOAN_TAG = new Tag('system-loan', 'Préstamos', 'Pagos de préstamos', 'account_balance', true);
export const CARD_TAG = new Tag(
  'system-card',
  'Tarjeta de Crédito',
  'Movimientos de tarjetas de crédito',
  'credit_card',
  true,
);
export const INSTALLMENT_TAG = new Tag(
  'system-installment',
  'Cuota',
  'Cuotas de préstamos y compras',
  'event_repeat',
  true,
);

export const systemTags: readonly Tag[] = [LOAN_TAG, CARD_TAG, INSTALLMENT_TAG];

/** The most tags a movement can carry, the system's included. */
export const MAX_MOVEMENT_TAGS = 3;

export const RESERVED_TAG_MESSAGE = 'Ese nombre está reservado para las etiquetas del sistema';

const plain = (text: string): string =>
  text
    .trim()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** True for a system tag's name however it is cased or accented: "prestamos", "CUOTA". */
export const isReservedTagName = (name: string): boolean =>
  systemTags.some((tag) => plain(tag.name) === plain(name));
