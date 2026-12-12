import { describe, expect, test, vi } from 'vitest';
import { render, screen, userEvent } from '@ng-native/testing';
import { AmountField } from '@src/app/shared/molecules/amount-field/amount-field.ts';

const field = () => screen.getByLabelText('Monto');

describe('AmountField', () => {
  test('groups thousands as it is typed and keeps only the digits in the value', async () => {
    const valueChange = vi.fn();
    await render(AmountField, { inputs: {}, on: { valueChange } });
    const user = userEvent.setup();

    await user.type(field(), '1200000');

    expect(field().props['text']).toBe('1.200.000');
    expect(valueChange).toHaveBeenLastCalledWith('1200000');
  });

  test('shows an initial value grouped', async () => {
    await render(AmountField, { inputs: { value: '13580000' } });
    expect(field().props['text']).toBe('13.580.000');
  });

  test('empties when cleared', async () => {
    await render(AmountField, { inputs: { value: '1200000' } });
    await userEvent.setup().clear(field());
    expect(field().props['text']).toBe('');
  });

  test('ignores anything that is not a digit', async () => {
    await render(AmountField, { inputs: {} });
    await userEvent.setup().type(field(), '12a$-3');
    expect(field().props['text']).toBe('123');
  });

  test('does not take more than 12 digits', async () => {
    await render(AmountField, { inputs: {} });
    await userEvent.setup().type(field(), '1234567890123');
    expect(field().props['text']).toBe('123.456.789.012');
  });

  test('stays empty without digits', async () => {
    await render(AmountField, { inputs: {} });
    await userEvent.setup().type(field(), 'abc');
    expect(field().props['text']).toBe('');
  });
});
