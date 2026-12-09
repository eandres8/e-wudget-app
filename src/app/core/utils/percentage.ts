import { DECIMAL_SEPARATOR } from '@src/app/core/entities/money.ts';
import { Decimal } from '@src/app/core/utils/decimal.ts';

/** A ratio as a percentage with two decimals: `0.1394` is `13,94 %`. */
export function formatPercentage(ratio: number): string {
  return `${Decimal.of(ratio).times(100).toFixed(2).replace('.', DECIMAL_SEPARATOR)} %`;
}
