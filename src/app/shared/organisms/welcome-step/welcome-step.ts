import { Component, input, model } from '@angular/core';
import { View } from '@ng-native/components';
import { TextField } from '@src/app/shared/atoms/text-field/text-field.ts';
import { FormField } from '@src/app/shared/molecules/form-field/form-field.ts';
import { StepHero } from '@src/app/shared/molecules/step-hero/step-hero.ts';

/**
 * WelcomeStep - the first step of the initial setup: a greeting, the name of the person using
 * the app and the name they give their database.
 *
 * @level Organism
 * @composition StepHero, FormField, TextField
 * @example <welcome-step [(userName)]="name" [(databaseAlias)]="alias" />
 */
@Component({
  selector: 'welcome-step',
  imports: [FormField, StepHero, TextField, View],
  templateUrl: './welcome-step.html',
})
export class WelcomeStep {
  readonly userName = model('');
  readonly databaseAlias = model('');
  readonly aliasHint = input(
    'Solo letras sin tilde ni ñ, números y espacios. Será el nombre que escribas para borrar la base.',
  );
}
