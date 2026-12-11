# Tasks

## 1. Dominio: alias, nombre y setup

- [x] 1.1 Crear `DatabaseAlias` en `core/entities` (trim, obligatorio, máx. 50, solo `A-Za-z0-9` y espacio, espacios a `-`, `fileName`, valor por defecto `ewudget`) y verificar con `database-alias.test.ts`: "  Mi   Casa 2 " da `Mi-Casa-2`, y vacío, 51 caracteres, "año", "Casa!" y "Mi-Casa" fallan
- [x] 1.2 Añadir `UserProfile.create` (trim, obligatorio, máx. 50) y verificar con una prueba de vacío, 50 y 51 caracteres
- [x] 1.3 Cambiar `InitialSetup.create` para recibir perfil y alias, y verificar con `initial-setup.test.ts` actualizado

## 2. Persistencia

- [x] 2.1 Guardar `profile` y `app_setting.database_alias` en la transacción de `SqliteSetupRepository.complete` y actualizar `MockSetupRepository`; verificar con `sqlite-setup.repository.test.ts` (ambos se guardan, y un fallo no deja ninguno)
- [x] 2.2 Hacer que `SqliteDatabaseInfoRepository` y el mock devuelvan `<alias>.db`, o `ewudget.db` sin alias; verificar con su test, incluyendo una base ya configurada sin alias
- [x] 2.3 Verificar que tras `DatabaseResetService.reset()` no queda alias ni perfil (test en `database-reset.service.test.ts`)

## 3. Vista y view-model

- [x] 3.1 Crear el organismo `welcome-step` (`.ts`, `.html`, test) con `step-hero` y dos `form-field`/`text-field`; verificar que el test renderiza el mensaje y emite los cambios de ambos campos
- [x] 3.2 Pasar `OnboardingViewModel` a 3 pasos: signals `userName` y `databaseAlias`, validación en `next()`, `back()` retrocede un paso y etiquetas por paso; verificar con tests del view-model para cada mensaje de validación y para ir y volver sin perder lo escrito
- [x] 3.3 Mostrar `welcome-step` como paso 1 en `onboarding.page.html` y actualizar `onboarding.page.test.ts` a "Paso N de 3"; verificar el flujo completo con `userEvent` hasta "Comenzar a Usar FinanzApp"
- [x] 3.4 Actualizar `startup.view-model.test.ts`, `settings.page.test.ts`, `dashboard.page.test.ts` y demás tests que asuman dos pasos o `ewudget.db`; verificar con `npm test` (borrando `node_modules/.vitest-cache` tras editar `.html`)

## 4. Verificación final

- [x] 4.1 Verificar con `npm test` y `npm run typecheck` sin fallos
- [ ] 4.2 Verificar en el simulador: instalación nueva con alias "Mi Casa", Ajustes muestra `Mi-Casa.db`, el borrado exige ese texto y devuelve a la bienvenida vacía
