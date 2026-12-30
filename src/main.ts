// Expo's runtime: its fetch, whose response streams a body, and URL, TextDecoderStream and
// structuredClone. Metro runs it before this file only when something imports it, and nothing
// else does in a release build, which would then get React Native's fetch, with no body.
import 'expo';
import { loadAsync } from 'expo-font';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { MaterialSymbolsOutlined_400Regular } from '@expo-google-fonts/material-symbols-outlined';
import {
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { preventAutoHideAsync } from 'expo-splash-screen';
import { AppRegistry, Appearance, Image, Platform, processColor } from 'react-native';
import { withComponentInputBinding } from '@angular/router';
import { mount } from '@ng-native/platform';
import { currentConditions, deviceTokens, watchConditions } from '@ng-native/device';
import { getFabricUIManager, registerPlatformComponents } from '@ng-native/fabric';
import { provideNativeRouter } from '@ng-native/router';
import tailwind from '../.angular-native/app.tailwind.js';
import { App } from '@src/app/app.ts';
import { routes } from '@src/app/app.routes.ts';
import { provideCore } from '@src/app/core/core.providers.ts';
import { forceLightScheme } from '@src/app/core/utils/appearance/force-light-scheme.ts';
import { DatabaseFileService } from '@src/app/core/services/database-file/database-file.service.ts';
import { ExpoDatabaseFileService } from '@src/app/core/services/database-file/expo-database-file.service.ts';
import { ExpoNotificationScheduler } from '@src/app/core/services/notification-scheduler/expo-notification-scheduler.service.ts';
import { NotificationScheduler } from '@src/app/core/services/notification-scheduler/notification-scheduler.service.ts';
import { ExpoSplashService } from '@src/app/core/services/splash/expo-splash.service.ts';
import { SplashService } from '@src/app/core/services/splash/splash.service.ts';

registerPlatformComponents(Platform.OS);

// Light by default, set before `mount` and `watchConditions` read the scheme: Expo Go applies
// app.json's `userInterfaceStyle` only after a reload, so a cold start followed a dark system.
forceLightScheme(Appearance);

// Keeps the native splash up until `StartupViewModel` knows whether to show the setup or the app.
preventAutoHideAsync().catch(() => undefined);

// The families the theme's `font-*` tokens name. Started now and awaited before the first mount,
// so no screen paints once in the system font and again in Inter.
const fonts = loadAsync({
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  MaterialSymbolsOutlined_400Regular,
});

AppRegistry.registerRunnable('main', async ({ rootTag }) => {
  await fonts.catch(() => undefined);
  const app = mount(Number(rootTag), App, getFabricUIManager(), {
    providers: [
      provideCore(),
      provideNativeRouter(routes, withComponentInputBinding()),
      { provide: SplashService, useClass: ExpoSplashService },
      { provide: DatabaseFileService, useClass: ExpoDatabaseFileService },
      { provide: NotificationScheduler, useClass: ExpoNotificationScheduler },
    ],
    // The Tailwind sheet Metro generates from `src/styles.css`.
    globalStyles: tailwind,
    // Colours, as the integers the platform wants.
    processColor,
    // What `@media` resolves against. Without it every media query is false and a responsive
    // layout renders as its smallest case.
    conditions: currentConditions(),
    // Values only the device knows - the hairline width, which is a third of a point on a 3x
    // screen. Without it `1px` is what you get, and that is a visibly fat divider.
    tokens: deviceTokens(),
    // Turns a `require('./x.png')` into something native can load. Without it images are blank.
    resolveAssetSource: (value) => Image.resolveAssetSource(value as never),
  });

  // Re-resolves the conditions when the device rotates or the theme changes. A rotation dirties
  // no component and no binding, so without this nothing re-renders and `dark:` stops following
  // the system switch.
  watchConditions(app.engine);
});
