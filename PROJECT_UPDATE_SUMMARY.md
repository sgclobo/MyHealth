# MyHealth / Saude Diak Update Summary

## What Has Been Done

### 1. Internationalization (i18n) rollout

- Expanded and completed multilingual support across modal/detail and profile-related flows.
- Added and harmonized locale content for:
  - English (`en`)
  - Portuguese (`pt`)
  - Indonesian (`id`)
  - Tetum (`tet`)
- Added robust language persistence fallback to avoid crashes in environments where AsyncStorage may be unavailable.

### 2. About feature and app information UX

- Added About modal with two tabs:
  - User Guide
  - About Saude Diak
- Added entry points to About from Profile and Home header flows.
- Centralized About content into locale JSON files (instead of hardcoded per-language maps).
- Added developer information in both tabs:
  - Developed by Timor Apps
  - +670 7848 2777
  - timordigitalnet@gmail.com

### 3. Profile and date input improvements

- Fixed language selector visibility in Profile view flow.
- Fixed duplicate Notes title in Edit Profile.
- Improved date handling in profile save to avoid timezone date-shift issues.
- Improved cross-platform date picker behavior, including web-safe fallback handling.

### 4. PWA readiness and deployment hardening

- Added custom Expo HTML template for web to inject:
  - Manifest link
  - Theme color and mobile app meta tags
  - Apple mobile web app support tags
  - Service worker registration
- Added web manifest with installable PWA settings:
  - Proper app name (`Saude Diak` / `Saude Diak` context)
  - `display: standalone`
  - `start_url` and `scope`
  - Orientation, theme/background colors
  - 192x192 and 512x512 icons
  - Maskable icon support
- Added service worker with app-shell caching and offline navigation fallback.
- Added version-coupled service worker cache strategy for cleaner post-release updates.

### 5. Branding assets

- Generated and wired icon assets used by Expo and PWA web deployment.
- Added PWA icon set under `public/icons` (including Apple touch icon and maskable variants).

### 6. Build and verification

- Repeated TypeScript checks (`npx tsc --noEmit`) completed cleanly after major changes.
- Repeated web exports (`npx expo export --platform web`) completed successfully.
- Live deployment confirmed running as installable PWA on HTTPS.

---

## Suggested Enhancements

### A. Replace prompt-based web date input with custom in-app calendar

- Build a dedicated React Native Web date picker modal for better UX than browser prompt fallback.
- Keep accessibility and keyboard navigation in mind.

### B. Add automated release/version workflow

- Auto-bump web/service worker cache version from CI.
- Add release script to run lint, typecheck, export web, and package deployment artifact.

### C. Improve PWA offline strategy

- Cache key static assets with stale-while-revalidate logic.
- Add an explicit offline fallback page for first-load network failures.
- Add runtime cache policies by asset type.

### D. Add QA and regression tests

- Add smoke tests for:
  - language switching
  - profile editing and date input
  - About page rendering
  - PWA installability checks
- Add snapshot/visual checks for critical screens.

### E. Add in-app support and feedback links

- Add tap-to-call/email actions for developer contact block.
- Add a simple feedback form or issue report flow.

### F. Improve performance and bundle hygiene

- Measure web bundle size and introduce code splitting where possible.
- Lazy-load less frequently used modal routes.

### G. Operational checklist

- Add a permanent deployment checklist in repository docs:
  - bump version
  - run checks
  - export web
  - upload dist
  - verify service worker + manifest + install prompt
  - validate offline launch
