import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { LoanProjection, type ProjectionView } from '@src/app/shared/organisms/loan-projection/loan-projection.ts';

const projection: ProjectionView = {
  monthlyRate: '1,09 %',
  annualRate: '13,94 %',
  outlook: {
    installments: '27',
    interest: '$2.234.557',
    next: { interest: '$155.299', principal: '$464.701' },
  },
};

const NOTICE = 'Valores estimados con cuota fija, sin seguros ni otros cargos.';
const INVITATION = /completa el valor desembolsado y el plazo/;

test('shows the figures and says they are estimates', async () => {
  await render(LoanProjection, { inputs: { projection } });

  expect(screen.getByText('Proyección del crédito')).toBeTruthy();
  for (const figure of ['1,09 %', '13,94 %', '27', '$2.234.557', '$155.299', '$464.701', NOTICE]) {
    expect(screen.getByText(figure)).toBeTruthy();
  }
  expect(screen.queryByText(INVITATION)).toBeNull();
});

test('with nothing owed there is no split of a next installment', async () => {
  const outlook = { installments: '0', interest: '$0' };
  await render(LoanProjection, { inputs: { projection: { ...projection, outlook } } });

  expect(screen.getByText('0')).toBeTruthy();
  expect(screen.getByText('$0')).toBeTruthy();
  expect(screen.getByText('1,09 %')).toBeTruthy();
  expect(screen.queryByText('Tu próxima cuota')).toBeNull();
});

test('says the installment does not cover the interest, with the rates only', async () => {
  await render(LoanProjection, { inputs: { projection: { ...projection, outlook: undefined } } });

  expect(screen.getByText(/La cuota no cubre el interés/)).toBeTruthy();
  expect(screen.getByText('13,94 %')).toBeTruthy();
  for (const label of ['Cuotas pendientes', 'Interés por pagar', 'Tu próxima cuota']) {
    expect(screen.queryByText(label)).toBeNull();
  }
});

test('without a projection invites to complete the loan, with no figures', async () => {
  await render(LoanProjection);

  expect(screen.getByText(INVITATION)).toBeTruthy();
  expect(screen.queryByText('Tasa mensual')).toBeNull();
  expect(screen.queryByText(NOTICE)).toBeNull();
});
