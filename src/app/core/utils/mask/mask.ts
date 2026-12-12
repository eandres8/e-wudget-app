/** The most digits an amount accepts. */
export const MAX_AMOUNT_DIGITS = 12;

/**
 * The digits of a typed or pasted amount. The comma is the decimal separator, so
 * everything from the first comma on is dropped; any other non-digit is ignored,
 * leading zeros are removed and the result is cut to `MAX_AMOUNT_DIGITS`.
 */
export function stripToDigits(text: string): string {
  const [whole = ''] = text.split(',');
  return whole.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_AMOUNT_DIGITS);
}

/** Digits with a `.` every three places from the right: `'13580000'` is `'13.580.000'`. */
export function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+$)/g, '.');
}
