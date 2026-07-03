# Phase 3: Onboarding + Daily Card - Validation

**Created:** 2026-07-04
**Nyquist validation:** Enabled

## Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.9 |
| Config file | `vitest.config.ts` |
| Quick run command | `pnpm test` (runs `vitest run`) |
| Full suite command | `pnpm test` |

## Wave 0 Test Files (must exist before implementation)

These test files scaffold the validation contract for each requirement. They are created as empty/failing tests in Wave 0 and filled in after implementation.

### Automated Test Map

| Req ID | Behavior | Test File | Command |
|--------|----------|-----------|---------|
| ONB-01 | 3-screen wizard renders and navigates between steps | `src/components/onboarding/__tests__/wizard.test.tsx` | `npx vitest run src/components/onboarding/__tests__/wizard.test.tsx` |
| ONB-02 | Household signals and domain interests save to form state | `src/components/onboarding/__tests__/signals.test.tsx` | `npx vitest run src/components/onboarding/__tests__/signals.test.tsx` |
| ONB-03 | POST /api/preferences writes to DB; GET reads back | `src/app/api/preferences/__tests__/route.test.ts` | `npx vitest run src/app/api/preferences/__tests__/route.test.ts` |
| CRD-01 | CardPage fetches and renders card items | `src/app/__tests__/page.test.tsx` | `npx vitest run src/app/__tests__/page.test.tsx` |
| CRD-04 | Cached card renders without LLM call | `src/app/api/preferences/__tests__/cache.test.ts` | `npx vitest run src/app/api/preferences/__tests__/cache.test.ts` |
| CRD-05 | Error boundary renders STATIC_FALLBACK_CARD on error | `src/components/daily/__tests__/error-boundary.test.tsx` | `npx vitest run src/components/daily/__tests__/error-boundary.test.tsx` |
| D-16 | Onboarding inline validation shows errors + API toast on failure | `src/components/onboarding/__tests__/validation.test.tsx` | `npx vitest run src/components/onboarding/__tests__/validation.test.tsx` |

### Manual Verification

| Req ID | Behavior | Verification Method |
|--------|----------|---------------------|
| CRD-02 | Card items display domain badges | Existing CardItem structure — covered by existing component tests |
| CRD-03 | Card items animate with staggered entrance | Manual visual check — animation testing is inherently visual |

### Wave 0 Gap Checklist

- [ ] `src/components/onboarding/__tests__/wizard.test.tsx` — covers ONB-01: step navigation, form state accumulation
- [ ] `src/components/onboarding/__tests__/signals.test.tsx` — covers ONB-02: checkbox toggling, chip selection
- [ ] `src/components/onboarding/__tests__/validation.test.tsx` — covers D-16: ward validation, API error toast
- [ ] `src/app/api/preferences/__tests__/route.test.ts` — covers ONB-03: POST save (including domain_interests), GET read, validation
- [ ] `src/app/api/preferences/__tests__/cache.test.ts` — covers CRD-04: cache hit returns no LLM call
- [ ] `src/components/daily/__tests__/error-boundary.test.tsx` — covers CRD-05: error boundary renders fallback
- [ ] `src/app/__tests__/page.test.tsx` — covers CRD-01: CardPage integration (onboarding gate + card render + gear icon pre-population)

## Sampling Rate

| Trigger | Command |
|---------|---------|
| Per task commit | `pnpm test` (vitest run) |
| Per wave merge | `pnpm test` + visual check on card animation |
| Phase gate | Full suite green + manual UAT of onboarding flow + card rendering |

## Validation Contract

Each plan's `<verify><automated>` block references the test command from this table. Before implementation begins, the test file must be created as a failing scaffold. After implementation, the test command must pass with exit code 0.
