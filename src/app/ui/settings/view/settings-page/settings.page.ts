import { Component, inject } from '@angular/core';
import { SafeAreaView, ScrollView, Text, View } from '@ng-native/components';
import { Button } from '@src/app/shared/atoms/button/button.ts';
import { IconBadge } from '@src/app/shared/molecules/icon-badge/icon-badge.ts';
import { SegmentedToggle } from '@src/app/shared/molecules/segmented-toggle/segmented-toggle.ts';
import { BottomSheet } from '@src/app/shared/organisms/bottom-sheet/bottom-sheet.ts';
import { CatalogForm } from '@src/app/shared/organisms/catalog-form/catalog-form.ts';
import { ConfirmDialog } from '@src/app/shared/organisms/confirm-dialog/confirm-dialog.ts';
import { DatabaseInfoCard } from '@src/app/shared/organisms/database-info-card/database-info-card.ts';
import { DangerZoneCard } from '@src/app/shared/organisms/danger-zone-card/danger-zone-card.ts';
import { PasswordPanel } from '@src/app/shared/organisms/password-panel/password-panel.ts';
import { CatalogList } from '@src/app/shared/organisms/catalog-list/catalog-list.ts';
import { SettingsViewModel } from '@src/app/ui/settings/viewmodel/settings.view-model.ts';

/**
 * SettingsPage - the settings screen: create, edit and delete the groups and the monthly services, and see what the local database holds.
 */
@Component({
  selector: 'settings-page',
  imports: [
    DangerZoneCard,
    BottomSheet,
    Button,
    CatalogForm,
    CatalogList,
    ConfirmDialog,
    DatabaseInfoCard,
    PasswordPanel,
    IconBadge,
    SafeAreaView,
    ScrollView,
    SegmentedToggle,
    Text,
    View,
  ],
  providers: [SettingsViewModel],
  host: { style: 'flex: 1' },
  templateUrl: './settings.page.html',
})
export class SettingsPage {
  protected readonly vm = inject(SettingsViewModel);
}
