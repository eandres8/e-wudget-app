import { Component } from '@angular/core';
import { Text } from '@ng-native/components';
import { expect, test } from 'vitest';
import { render, screen } from '@ng-native/testing';
import { DetailHeader } from '@src/app/shared/organisms/detail-header/detail-header.ts';
import { DetailTemplate } from '@src/app/shared/templates/detail-template/detail-template.ts';

@Component({
  selector: 'detail-template-probe',
  imports: [DetailHeader, DetailTemplate, Text],
  template: `
    <detail-template>
      <detail-header title="Detalle" />
      <text>Contenido</text>
    </detail-template>
  `,
})
class Probe {}

test('draws the projected header and content', async () => {
  await render(Probe);

  expect(screen.getByRole('header', { name: 'Detalle' })).toBeTruthy();
  expect(screen.getByText('Contenido')).toBeTruthy();
});
