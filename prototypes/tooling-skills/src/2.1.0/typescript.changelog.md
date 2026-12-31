# Changelog

## 2.1.0

### Minor Changes

- `module-setting` now also mentions Vitest's Workers pool.

## 2.0.0

### Major Changes

- **`strict-type-checking`: changed.** `noPropertyAccessFromIndexSignature` is no longer recommended, because `noUncheckedIndexedAccess` already reports the risky uses. Before, the guideline set it to `true`.

  - **Clean up:** remove `noPropertyAccessFromIndexSignature` if present. Bracket access in the code can stay.

- **`language-target`: changed.** The target for browsers is now `ES2023`, because all supported browsers have it. Before, it was `ES2022`.

  - **Applies to:** configs for browser code, usually through the `bundler` preset.
  - **Clean up:** none.

## 1.0.0

First version.
