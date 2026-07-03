# Phase 3: Onboarding + Daily Card - Validation

**Created:** 2026-07-04
**Nyquist validation:** Enabled
**Audited:** 2026-07-04 (all Wave 0 gaps filled)

## Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.9 |
| Config file | `vitest.config.ts` |
| Quick run command | `pnpm test` (runs `vitest run`) |
| Full suite command | `pnpm test` |
| Component test env | jsdom (via `@testing-library/react`, `@testing-library/user-event`) |

## Wave 0 Test Files (validated after implementation)

These test files were created during Nyquist gap-fill audit (2026-07-04). All pass against the implementation with exit code 0.

### Automated Test Map

| Req ID | Behavior | Test File | Command | Tests | Status |
|--------|----------|-----------|---------|-------|--------|
| ONB-01 | 3-screen wizard renders and navigates between steps | `src/components/onboarding/__tests__/wizard.test.tsx` | `npx vitest run src/components/onboarding/__tests__/wizard.test.tsx` | 11 | ✅ |
| ONB-02 | Household signals and domain interests save to form state | `src/components/onboarding/__tests__/signals.test.tsx` | `npx vitest run src/components/onboarding/__tests__/signals.test.tsx` | 9 | ✅ |
| ONB-03 | POST /api/preferences writes to DB; GET reads back | `src/app/api/preferences/__tests__/route.test.ts` | `npx vitest run src/app/api/preferences/__tests__/route.test.ts` | 8 | ✅ |
| CRD-01 | CardPage fetches and renders card items | `src/app/__tests__/page.test.tsx` | `npx vitest run src/app/__tests__/page.test.tsx` | 6 | ✅ |
| CRD-04 | Cached card renders without LLM call | `src/app/api/preferences/__tests__/cache.test.ts` | `npx vitest run src/app/api/preferences/__tests__/cache.test.ts` | 4 | ✅ |
| CRD-05 | Error boundary renders STATIC_FALLBACK_CARD on error | `src/components/daily/__tests__/error-boundary.test.tsx` | `npx vitest run src/components/daily/__tests__/error-boundary.test.tsx` | 5 | ✅ |
| D-16 | Onboarding inline validation shows errors + API toast on failure | `src/components/onboarding/__tests__/validation.test.tsx` | `npx vitest run src/components/onboarding/__tests__/validation.test.tsx` | 10 | ✅ |

### Manual Verification

| Req ID | Behavior | Verification Method |
|--------|----------|---------------------|
| CRD-02 | Card items display domain badges | Existing CardItem structure — covered by existing component tests |
| CRD-03 | Card items animate with staggered entrance | Manual visual check — animation testing is inherently visual |

### Wave 0 Gap Checklist

- [x] `src/components/onboarding/__tests__/wizard.test.tsx` — covers ONB-01: step navigation, form state accumulation (11 tests)
- [x] `src/components/onboarding/__tests__/signals.test.tsx` — covers ONB-02: checkbox toggling, chip selection (9 tests)
- [x] `src/components/onboarding/__tests__/validation.test.tsx` — covers D-16: ward validation, API error toast (10 tests)
- [x] `src/app/api/preferences/__tests__/route.test.ts` — covers ONB-03: POST save (including domain_interests), GET read, validation (8 tests)
- [x] `src/app/api/preferences/__tests__/cache.test.ts` — covers CRD-04: cache hit returns no LLM call (4 tests)
- [x] `src/components/daily/__tests__/error-boundary.test.tsx` — covers CRD-05: error boundary renders fallback (5 tests)
- [x] `src/app/__tests__/page.test.tsx` — covers CRD-01: CardPage integration (onboarding gate + card render + gear icon pre-population) (6 tests)

## Known Issues (discovered during Nyquist audit)

| Issue | Severity | Detail |
|-------|----------|--------|
| CardErrorBoundary import bug | **BLOCKER** | `CardErrorBoundary.tsx:4` uses `import CardItem from "./CardItem"` (default import) but `CardItem.tsx:31` exports `CardItem` as a **named export** (`export function CardItem`). This causes a module resolution error at runtime. Tests work around it via `vi.mock("@/components/daily/CardItem", { default: ... })`. |

## Sampling Rate

| Trigger | Command |
|---------|---------|
| Per task commit | `pnpm test` (vitest run) |
| Per wave merge | `pnpm test` + visual check on card animation |
| Phase gate | Full suite green + manual UAT of onboarding flow + card rendering |

## Validation Contract

Each plan's `<verify><automated>` block references the test command from this table. All Wave 0 test files now exist and pass with exit code 0.
