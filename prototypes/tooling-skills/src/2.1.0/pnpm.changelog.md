# Changelog

## 2.1.0

### Minor Changes

- `version-catalogs` now shows an example.

## 2.0.0

### Major Changes

- **`trust-policy`: changed.** `trustPolicyIgnoreAfter` is now `129600` (90 days), because some attacks went unnoticed for more than 30 days. Before, it was `43200`.

- **`release-age`: added.** Set `minimumReleaseAge: 4320`, because most malicious versions are found and removed within days. Before, the skill relied on pnpm's default of one day.

  - **Verify:** `pnpm install` leaves the lockfile unchanged.

- **`version-catalogs`: renamed** from `catalogs`. The advice is the same.

- **`update-notifier`: removed.** The notice does not matter enough for a guideline.

  - **Clean up:** remove `updateNotifier: false` from `pnpm-workspace.yaml` if present.

## 1.0.0

First version.
