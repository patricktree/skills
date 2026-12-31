# Facts behind the TypeScript guidelines

Research for [Gather the facts behind the TypeScript guidelines](https://github.com/patricktree/skills/issues/4), as of 2026-12-31. This file reports facts and their consequences. The decisions belong to [Decide the guidelines in tooling-guidelines-typescript 1.0.0](https://github.com/patricktree/skills/issues/10).

Claims marked "Tested" come from the experiments described in [How the experiments were run](#how-the-experiments-were-run). Unless stated otherwise, TypeScript 6.0.3 and 7.1.2 behaved the same.

## Summary

- **TypeScript 7.1.2 is the current stable release and has a compiler API.** The API is new and incompatible with the one in TypeScript 6, so tools have to be ported to it. TypeScript 7.0 had no API.
- **Installing both versions is needed only for tools that use the TypeScript 6 API.** typescript-eslint and Angular still do. `tsc`, `oxlint --type-aware`, `knip`, `next build` and the Capacitor CLI worked with only TypeScript 7 installed.
- **`Node20` already implies `Node16` resolution, and `Preserve` already implies `Bundler`.** The mixed-looking pair `Node20` and `Node16` is correct, because `moduleResolution` has no `node20` value.
- **Neither setting models a Vite web app with `"type": "module"` exactly.** `Bundler` can give the wrong type to default imports from some CommonJS packages. `Node20` uses the `node` export condition, which Vite does not use for browser code.
- **cup's web app type-checks without errors under both settings.** Its README documents that it uses `node16` resolution, but gives no reason for choosing it.
- **The article's Node.js options do not work for CommonJS source.** `verbatimModuleSyntax` and `erasableSyntaxOnly` together forbid every typed way to import or export a value there.
- **None of the six type-checking options in our sources is a default in 6 or 7.** `strict` and `noUncheckedSideEffectImports` are, and our sources already leave them out.
- **The article's browser tab omits `erasableSyntaxOnly`, while the shared configs enable it for all code.** This and the other differences are listed in [Differences between our sources](#differences-between-our-sources).

## TypeScript 6 and 7

### State of TypeScript 7

- npm's `latest` tag points to 7.1.2, [released on 2026-12-17](https://github.com/microsoft/TypeScript/releases/tag/v7.1.2). The last 6.x release is [6.0.3](https://github.com/microsoft/TypeScript/releases/tag/v6.0.3), from April 2026.
- Microsoft calls 7.1 ["officially stable and ready for use in all your projects"](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/).
- TypeScript 6.0 was [intended as the last release based on the JavaScript codebase](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/). TypeScript 7 is the port to Go.
- Code that compiles cleanly in 6.0 with `stableTypeOrdering` on and without `ignoreDeprecations` [should compile identically in 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#updates-since-5x-and-new-behaviors-from-60). JavaScript files with JSDoc types are [checked differently in several documented ways](https://github.com/microsoft/TypeScript/blob/v7.1.2/tsc/CHANGES.md).
- 7.1 adds [one stricter check](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/), for distributive type parameters, which can cause new errors in type-level code.

### The compiler API

- [TypeScript 7.0 shipped without an API](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-60).
- [TypeScript 7.1 ships a new one](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/) under separate entry points such as `typescript/sync`, `typescript/async` and `typescript/ast`.
- The old API is gone. Tested: with 7.1.2, `require("typescript")` has two exports and no `createProgram`. With 6.0.3 it has 2248.
- 7.1 also adds [content mappers](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/), the new plugin point for formats such as Vue, Svelte, Astro and MDX.

### What still needs TypeScript 6

| Tool (current version) | Works with only TypeScript 7? | Source |
| --- | --- | --- |
| `tsc` | Yes | Tested |
| oxlint 1.100.0 with oxlint-tsgolint 7.1.2000 | Yes, including type-aware rules | Tested |
| knip 6.59.0 | Yes | Tested on a one-file project |
| Next.js 16.5.3 | Yes, `next build` runs the project's `tsc` | [Docs](https://github.com/vercel/next.js/blob/v16.5.3/docs/01-app/03-api-reference/05-config/02-typescript.mdx) and tested |
| Capacitor CLI 8.6.2 and 9.2.1 | Yes, it loads `capacitor.config.ts` through Node.js type stripping | Tested on Node.js 24.18.0 |
| svelte-check 4.8.2 | From 7.1, according to its peer range | [npm](https://www.npmjs.com/package/svelte-check/v/4.8.2) |
| ts-loader 10.0.1 | Requires 7.1.2 or newer, according to its peer range | [npm](https://www.npmjs.com/package/ts-loader/v/10.0.1) |
| typescript-eslint 8.79.0 | No. It stops with "typescript-eslint does not support TS 7.0" | [FAQ](https://typescript-eslint.io/troubleshooting/faqs/typescript/#can-i-use-typescript-7) and tested |
| Angular 22.3.4 | No, peer range `>=6.0 <6.1` | [npm](https://www.npmjs.com/package/@angular/compiler-cli/v/22.3.4) |
| Volar 2.4.36, ts-jest 29.4.16 | No, peer range below 7 | npm: [Volar](https://www.npmjs.com/package/@volar/typescript/v/2.4.36), [ts-jest](https://www.npmjs.com/package/ts-jest/v/29.4.16) |
| typedoc 0.28.20, @astrojs/check 0.9.12, Nx 24.2.1 | No, peer ranges end at 6 | npm: [typedoc](https://www.npmjs.com/package/typedoc/v/0.28.20), [@astrojs/check](https://www.npmjs.com/package/@astrojs/check/v/0.9.12), [Nx](https://www.npmjs.com/package/nx/v/24.2.1) |
| Own programs that `import ts from "typescript"` | Not without porting them to the new API | Tested, see above |

- typescript-eslint can [use TypeScript 7.1 for type information](https://typescript-eslint.io/blog/native-typescript-backends) since 8.78.0. The option is experimental, still needs TypeScript 6 installed, and is generally not faster yet. Dropping that requirement is [an open issue](https://github.com/typescript-eslint/typescript-eslint/issues/13496).
- Vue's content mapper for TypeScript 7.1 is [published only as an alpha](https://www.npmjs.com/package/@vue/content-mapper).
- A peer range shows what a package accepts, not that it works. vue-tsc 3.4.5 [accepts `>=5.0.0`](https://www.npmjs.com/package/vue-tsc/v/3.4.5), although [an issue in its own repository](https://github.com/vuejs/language-tools/issues/6521) says vue-tsc 3 needs the classic API.

### Installing both side by side

Microsoft's [recommended setup](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-60) uses two npm aliases:

```json
{
  "devDependencies": {
    "@typescript/native": "npm:typescript@^7.0.2",
    "typescript": "npm:@typescript/typescript6@^6.0.2"
  }
}
```

- Tested with `^7.1.2` and pnpm: `tsc` is 7.1.2, `tsc6` is 6.0.3, and `import "typescript"` returns the TypeScript 6 API.
- The alias for TypeScript 6 matters. With plain `typescript@^6.0.3` instead, both packages provide a `tsc` command. In the test `tsc` was 7.1.2 and there was no `tsc6`, but typescript-eslint [warns that it can be unclear which one runs](https://typescript-eslint.io/blog/native-typescript-backends).
- With `@typescript/native` still at 7.0.2, typescript-eslint 8.73.0 and 8.74.0 [fail a pnpm install that uses strict peer dependencies](https://github.com/typescript-eslint/typescript-eslint/issues/13294). The issue is open. Its peer range starts at 7.1 prereleases.

[cup](https://github.com/cup-audio/cup/blob/725582ad670ba361736f4c81d93932d2ee16f9f9/pnpm-workspace.yaml) and [patricktree-homepage](https://github.com/patricktree/patricktree-homepage/blob/e69e0985b35c777f361284d65afad3e47dbd414e/pnpm-workspace.yaml) both use this setup. In cup, two of its own programs import the TypeScript 6 API: [`comment-scan.ts`](https://github.com/cup-audio/cup/blob/725582ad670ba361736f4c81d93932d2ee16f9f9/tooling/comment-ratchet/src/comment-scan.ts) and [`module-mock-isolation.ts`](https://github.com/cup-audio/cup/blob/725582ad670ba361736f4c81d93932d2ee16f9f9/qa/workspace-checks/src/module-mock-isolation.ts). cup lints with oxlint, which does not need it.

**Consequence:** a project without a tool or program that uses the TypeScript 6 API can install only `typescript@^7`. The need for both is a property of a project's tools, and it shrinks as they are ported.

## Module settings

### What each value does

Tested with one small project per combination:

| | `node20` | `nodenext` | `preserve` | `esnext` + `bundler` | `commonjs` |
| --- | --- | --- | --- | --- | --- |
| Implied `moduleResolution` | `node16` | `nodenext` | `bundler` | `bundler` | `bundler` |
| Format of a `.ts` file | From `"type"` in `package.json` | Same | As written | ESM | CommonJS |
| `./util` without extension | Error in ESM files, allowed in CommonJS files | Same | Allowed | Allowed | Allowed |
| JSON import in ESM files | Needs `with { type: "json" }` | Same | Attribute optional | Attribute optional | Not applicable |
| ESM-only package from a CommonJS file | Allowed | Allowed | Not applicable | Not applicable | Allowed |
| Export conditions, besides `types` and `import` or `require` | `node` | `node` | None | None | None |

- `node16` and `node18` differ from `node20` in two tested ways: they reject importing an ESM-only package from a CommonJS file, and they do not enable `resolveJsonModule`.
- `node20` is [a fixed target that is unlikely to change, while `nodenext` floats](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-9.html#support-for---module-node20).
- **Pairing is enforced.** `node20` with `bundler` fails with TS5109. `preserve` or `es2022` with `node16` fails with TS5110. `node20` with `nodenext` is accepted.
- **Setting both options is redundant** for `Node20` with `Node16` and for `Preserve` with `Bundler`. This is visible in the [7.1.2 source](https://github.com/microsoft/TypeScript/blob/v7.1.2/tsc/internal/core/compileroptions.go) and in `tsc --showConfig` for `Node20`.
- `module` matters even with `noEmit`, because [type checking and resolution depend on the format TypeScript would emit](https://www.typescriptlang.org/docs/handbook/modules/reference.html#preserve).

### Node.js ESM

- The handbook calls the `node*` values [the only correct `module` options for code that runs in Node.js](https://www.typescriptlang.org/docs/handbook/modules/reference.html#node16-node18-node20-nodenext), and says [not to use `esnext` for it](https://www.typescriptlang.org/docs/handbook/modules/reference.html#es2015-es2020-es2022-esnext).
- The package needs `"type": "module"`, or `.mts` files. Without it, `node20` treats `.ts` files as CommonJS.
- Node.js behaves differently there. Tested: with no `"type"` field, Node.js 24.18.0 detects ESM syntax and runs the file as ESM with a warning, while TypeScript reports TS1295.

### Node.js CommonJS

- The same `node*` values apply, with `"type": "commonjs"` or `.cts` files. The handbook says you [probably shouldn't use `module: commonjs`](https://www.typescriptlang.org/docs/handbook/modules/reference.html#commonjs).
- `module: commonjs` is not deprecated in 6 or 7. It now implies `bundler` resolution, so it accepts imports according to bundler rules rather than those of Node.js.
- **The article's Node.js options do not fit CommonJS source.** Tested in a `"type": "commonjs"` package:

| Syntax | `verbatimModuleSyntax` only | `erasableSyntaxOnly` only | Both |
| --- | --- | --- | --- |
| `import fs from "node:fs"` and `export const` | Error | Allowed | Error |
| `import fs = require("node:fs")` and `export =` | Allowed | Error | Error |

- With both on, plain `require()` still compiles, but its result is untyped. `import type` works.
- **Consequence:** CommonJS source that `tsc` compiles has to turn off one of the two. CommonJS source that Node.js strips cannot use either import form, because Node.js [does not convert between module systems](https://nodejs.org/docs/latest-v26.x/api/typescript.html#determining-module-system) and rejects `import =`.

### Bundled browser code

- The option reference recommends [`preserve` or `esnext` for bundled code](https://www.typescriptlang.org/tsconfig/#module). The handbook calls `preserve` [the best choice when a bundler reads raw `.ts` files](https://www.typescriptlang.org/docs/handbook/modules/reference.html#bundler), while its [guide for apps](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html#im-using-a-bundler) shows `esnext` with `bundler`. Vite's React template also [uses `esnext` with `bundler`](https://github.com/vitejs/vite/blob/main/packages/create-vite/template-react-ts/tsconfig.app.json).
- **CommonJS default imports.** The handbook advises [against `"type": "module"` in bundler projects](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html#im-using-a-bundler), because some bundlers then follow Node.js interop rules that `bundler` resolution cannot model. [Vite 8 does this](https://vite.dev/guide/migration#consistent-commonjs-interop).
- **Export conditions.** Vite resolves browser code with [`module`, `browser` and `development` or `production`](https://vite.dev/config/shared-options#resolve-conditions). TypeScript adds `node` under `Node20`, and nothing under `Bundler` unless `customConditions` is set.

Tested with Vite 8.4.6 and two small packages, one a CommonJS package with `__esModule` and `exports.default`, one with `node`, `browser`, `module` and `default` conditions in that order:

| | Default import in a `"type": "module"` package | Default import in a `"type": "commonjs"` package | Condition picked |
| --- | --- | --- | --- |
| Vite at run time | Whole `module.exports` object | The function in `exports.default` | `browser` |
| `Preserve` + `Bundler` | Function (**wrong**) | Function (correct) | `default` (**wrong**) |
| `Preserve` + `Bundler` with `customConditions: ["browser"]` | Not tested | Not tested | `browser` (correct) |
| `Node20` + `Node16` | Whole object (correct) | Function (correct) | `node` (**wrong**) |

- With `Node20`, adding `customConditions: ["browser"]` did not help, because `node` came first in the package.
- These cases only matter for packages built this way.
- `Bundler` also accepts `./util` without an extension. That is fine for an app that is only bundled, but not for code Node.js runs too.

### Next.js

- Next.js 16.5.3 does not accept `Node20`. Tested: `next build` rewrote `"module": "Node20"` to `esnext` with `bundler`. It left `Preserve` alone and added nothing else for resolution. Its [list of accepted values](https://github.com/vercel/next.js/blob/v16.5.3/packages/next/src/lib/typescript/writeConfigurationDefaults.ts) contains `nodenext` and `node16`, but not `node20`.
- Next.js requires `"jsx": "react-jsx"` according to the same file.

### Code Node.js runs through type stripping

- Type stripping is on by default since Node.js 22.18.0 and 23.6.0, and [stable since 24.12.0 and 25.2.0](https://nodejs.org/docs/latest-v26.x/api/typescript.html). Node.js 26 removed `--experimental-transform-types`, so only erasable syntax works there.
- Node.js [recommends](https://nodejs.org/docs/latest-v26.x/api/typescript.html#type-stripping) `noEmit` (optional), `target: esnext`, `module: nodenext`, `rewriteRelativeImportExtensions`, `erasableSyntaxOnly` and `verbatimModuleSyntax`. It ignores `tsconfig.json` at run time.
- Import specifiers have to end in `.ts`. Tested: `./u.js` fails at run time when only `u.ts` exists. `./u.ts` and `#src/u.ts` work.
- TypeScript allows `.ts` specifiers with either of two options:
  - `allowImportingTsExtensions` only works together with `noEmit`, `emitDeclarationOnly` or `rewriteRelativeImportExtensions` (TS5096).
  - `rewriteRelativeImportExtensions` also allows emitting JavaScript, but rewrites relative paths only. Tested: `#src/u.ts` is reported as TS2877 and stays unchanged in the output.
- Node.js [does not support `.tsx`](https://nodejs.org/docs/latest-v26.x/api/typescript.html#determining-module-system), and [refuses to strip types in files under `node_modules`](https://nodejs.org/docs/latest-v26.x/api/typescript.html#type-stripping-in-dependencies). Tested: a package symlinked into `node_modules`, as in a pnpm workspace, works.
- Node.js 26 documents `--experimental-strip-private-modules`, which lifts the `node_modules` restriction for packages marked `"private": true`.

### Packages used by both Node.js and a bundler

- The handbook recommends [the strictest settings, meaning a `node*` value](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html#im-writing-a-library), because code that works in Node.js almost always works in bundlers, and not the other way round. Its example uses `node18`. It calls `bundler` "infectious".
- Tested: a library compiled with `preserve` and an extensionless `./t` import fails in Node.js with `ERR_MODULE_NOT_FOUND`.
- **`skipLibCheck` hides the matching type problem.** In the same test, a `node20` consumer with `skipLibCheck` got no error, and the library's types silently became `any`. Without `skipLibCheck`, it got TS2835. All our sources enable `skipLibCheck`.
- `verbatimModuleSyntax` is [recommended for libraries](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html#im-writing-a-library).
- Declarations that keep `.ts` specifiers resolved correctly under both `node20` and `preserve` in a test, including a `#src/*.ts` import mapped to `.d.ts` files.

### Deprecated and removed values

"Deprecated" in 6 means an error that `"ignoreDeprecations": "6.0"` silences. Tested: 7 rejects all of these, and `ignoreDeprecations` does not help. See the announcements of [6.0](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/) and [7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/).

| Option | Values deprecated in 6 and removed in 7 | Replacement |
| --- | --- | --- |
| `module` | `none`, `amd`, `umd`, `system` | `esnext` or `preserve` with a bundler |
| `moduleResolution` | `classic`, `node`, `node10` | `nodenext` or `bundler` |
| `baseUrl` | Every value | Prefixes in `paths` |
| `target` | `es5` | `es2015` or newer |
| `esModuleInterop`, `allowSyntheticDefaultImports`, `alwaysStrict` | `false` | Remove the option |
| `outFile`, `downlevelIteration` | Every value | A bundler; remove the option |

Still accepted in 7.1.2: `commonjs`, `es2015` to `esnext`, `node16`, `node18`, `node20`, `nodenext` and `preserve`. None of our sources uses a removed value.

## Defaults

### Already covered by a default or by another option

| Option in our sources | Status in 6 and 7 |
| --- | --- |
| `strict`, `esModuleInterop`, `forceConsistentCasingInFileNames`, `noUncheckedSideEffectImports` | On by default. They appear only in the article's TypeScript 5.9 tab |
| `moduleResolution` | Implied by `module` in every combination our sources use |
| `resolveJsonModule` | On with `node20`, `nodenext` and `bundler` resolution, so redundant in the `node24`, `next` and `cloudflare-workers` presets |
| `declaration`, `incremental` | Implied by `composite` |
| `isolatedModules` | Implied by `verbatimModuleSyntax` |
| `sourceMap: false`, `emitDeclarationOnly: false`, `noEmit: false`, `declaration: false` | Defaults. They only matter when overriding another preset |
| `DOM.Iterable` in `lib` | [Part of `DOM` since 6.0](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/#the-dom-lib-now-contains-domiterable-and-domasynciterable) |
| `exclude: ["**/node_modules"]` | Redundant with the wildcard `include` patterns we use |

- **Setting `exclude` has a side effect.** By default `outDir` is excluded too. Tested: with an explicit `exclude` and no narrow `include`, declarations in `dist/` became part of the project. Our configs avoid this because they include only folders such as `src`.

### Not a default

These still have to be set: `allowUnreachableCode: false`, `exactOptionalPropertyTypes`, `noFallthroughCasesInSwitch`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noUncheckedIndexedAccess`, `erasableSyntaxOnly`, `verbatimModuleSyntax`, `skipLibCheck`, `declarationMap` and `allowImportingTsExtensions` (`tsc --help --all` for 6.0.3 and 7.1.2, plus a test of the type-checking options).

### Defaults that matter when an option is left out

- **`types`** is `[]`, so Node.js code has to list `"node"`.
- **`rootDir`** is the folder of the `tsconfig.json`. Tested: `outDir` without `rootDir` fails with TS5011 when all sources are in `src/`.
- **`target`** is the newest stable ECMAScript version, and it moved within TypeScript 7: `es2025` in 7.0, `es2026` in 7.1. Leaving it out means the available library types change with a minor update.
- **`module: node20` no longer implies a target.** The [5.9 release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-9.html#support-for---module-node20) say it implies `es2023`. Tested: in 6.0.3 and 7.x, `node20` without a `target` accepts ES2025 library methods, and 7.1.2 accepts ES2026 ones. The handbook's table of implied targets is out of date.
- **`module` without a value** behaves like `es2022`, not `esnext` as the announcements say. Tested: import attributes fail with TS2823 unless `module` is set to `esnext`.
- **`lib` without a value** includes the DOM types. None of our Node.js configs sets `lib`, so `document` type-checks in Node.js code.

## Differences between our sources

Compared versions:

- **Article:** [source](https://github.com/patricktree/patricktree-homepage/blob/e69e0985b35c777f361284d65afad3e47dbd414e/apps/patricktree.me/src/writing/tidbits/sensible-tsconfig-defaults.mdx), and the published [Node.js](https://patricktree.me/tidbits/sensible-tsconfig-defaults?version-tab=TS+6.0%2F7.0+Node.js) and [browser](https://patricktree.me/tidbits/sensible-tsconfig-defaults?version-tab=TS+6.0%2F7.0+Browser) tabs, which show the same configs
- **Skill:** [`typescript-project-setup`](https://github.com/patricktree/agent-stuff/tree/a2c246db3dad1eaf4a6717aef24f2c47fa81da49/skills/typescript-project-setup)
- **Presets:** [`config-typescript`](https://github.com/patricktree/patricktree-stack/tree/4e65c0acd7e45e650f76d3c723695e0069d67e07/tooling/config-typescript) in patricktree-stack
- **cup:** [`cup-audio/cup`](https://github.com/cup-audio/cup/tree/725582ad670ba361736f4c81d93932d2ee16f9f9), which uses that version of the presets

All sources agree on the six type-checking options, `verbatimModuleSyntax` and `skipLibCheck`.

| Topic | Article | Skill | Presets | cup |
| --- | --- | --- | --- | --- |
| TypeScript version | One config for 6 and 7 | Install 7, or stay on 6 | Not stated | Both side by side |
| `module` / `moduleResolution` for browser code | `Preserve` / `Bundler` | No browser config | `web` sets neither, so `Node20` / `Node16` from `defaults` applies. `next` uses `ESNext` / `Bundler` | `Node20` / `Node16` |
| `module` / `moduleResolution` for Cloudflare Workers | Not covered | Not covered | `ES2022` / `bundler` | Mixed, see below |
| `erasableSyntaxOnly` | Node.js tab only | Always | Always, from `defaults` | Always |
| `target` for Node.js | `ES2022` | `ES2022` | `ES2022` in `defaults`, `ES2024` in `node24` | `ES2024` where `node24` is used, otherwise `ES2022` |
| `lib` | Not set | Not set | `web`: `ES2022`, `DOM`, `DOM.Iterable`. `next`: `ESNext` and DOM | From the presets |
| `types` | `["node"]` for Node.js, not set for browser code | `["node"]` | `["node"]` only in `node24` and `cloudflare-workers` | Often set per project. Left unset in 13 configs |
| `resolveJsonModule` | Not set | Not set | Set in `node24`, `next`, `cloudflare-workers` | From the presets |
| JavaScript output | Node.js: yes. Browser: `noEmit` | Yes, or declarations only, depending on the build model | One preset for each | `tsc` emits declarations or nothing. Vite builds the web app |
| `sourceMap` | `true` for Node.js | `true` when compiling to `dist/` | `false`, also in the preset that emits JavaScript | `false` |
| `incremental` or `composite` | `incremental` | `incremental`, or `composite` when referenced | `composite` in both emit presets | `composite` for emitting projects |
| `outDir` | `./dist` | `./dist` or `./dist/types` | `dist/types` for declarations. Not set in the preset that emits JavaScript | `dist/types` |
| Import extensions | Not covered | `.js` when compiling, `.ts` with type stripping | `allowImportingTsExtensions` in the type-stripping preset | `.ts`, except `.js` in the generated route tree |

Notes on the table:

- **cup's web app.** Its [README](https://github.com/cup-audio/cup/blob/725582ad670ba361736f4c81d93932d2ee16f9f9/apps/web-app/README.md) says it type-checks with `node16`, and the router plugin is configured to add `.js` extensions for that reason. No source says why `node16` was chosen. The `web` preset simply does not override `defaults`. Tested in a copy of cup: the web app and its project references build with 0 errors under `Node20`, `Preserve`, and `Preserve` with `customConditions: ["browser", "module"]`, using both 7.0.2 and 7.1.2. The package has `"type": "module"`, so the interop difference described above applies to it.
- **cup's Worker code.** Nine configs use `ES2022` / `bundler` from the `cloudflare-workers` preset. The Worker app's own [`tsconfig.build.json`](https://github.com/cup-audio/cup/blob/725582ad670ba361736f4c81d93932d2ee16f9f9/apps/cloudflare-worker/tsconfig.build.json) extends no environment preset and resolves to `Node20` / `Node16`. Test configs that extend `cloudflare-workers` and then `node24` also end up with `Node20`, because the later preset wins.
- **Import attributes in Worker code.** `module: ES2022` rejects `with { type: "json" }` (TS2823, tested), while `ESNext` and `Preserve` accept it.
- **patricktree-homepage** compiles its packages with `.ts` specifiers and `rewriteRelativeImportExtensions`, for example in [`ui-utils`](https://github.com/patricktree/patricktree-homepage/blob/e69e0985b35c777f361284d65afad3e47dbd414e/packages/ui-utils/tsconfig.build.json). The skill's compile-to-`dist/` model says to use `.js`, so there is a third variant in use that no source describes.
- **The `next` preset** sets `"jsx": "preserve"`, while Next.js 16.5.3 requires `react-jsx`.
- **The skill** says that new projects install TypeScript 7 and that others stay on 6 if a tool needs it. It does not mention installing both, although it names cup, which does, as the reference implementation.

## Open points

- **Angular and TypeScript 7.** An Angular team member [linked a blog post about a compiler powered by TypeScript 7](https://github.com/angular/angular/issues/69719). The page could not be opened, so its plan and dates are not covered here.
- **Next.js editor plugin.** Not checked: whether the `next` entry in `plugins` works in the TypeScript 7 language server.
- **Porting cup's two programs.** Not checked: whether the 7.1 API covers what they need.
- **Runtime effect in cup.** Only type checking was compared. Not checked: whether any of the web app's dependencies has the interop or condition differences shown above.
- **Peer ranges.** Tools without "tested" in the table were judged by their published peer range or documentation only.

## How the experiments were run

All experiments ran on 2026-12-31 on macOS (arm64) with Node.js 24.18.0 in temporary directories, with packages from npm.

- **Compiler options:** small projects compiled with 6.0.3, 7.0.2 and 7.1.2, and with 5.9.3 where older behaviour mattered. Each `module` and `moduleResolution` value was set on its own and in the pairs named above.
- **Module behaviour:** one file per case (extensionless import, directory import, `.ts` import, JSON with and without attributes, top-level `await`, `import.meta`, ESM-only package, conditional exports, CommonJS default import), compiled with `"type"` set to `module` and to `commonjs`. This matrix used 6.0.3 and 7.1.2.
- **Vite:** the conditional-exports and CommonJS packages from the previous point, built with Vite 8.4.6 in library mode and run in Node.js to print what was resolved.
- **Tools:** a pnpm project with TypeScript 7.1.2 as the only version, running each tool on a minimal source file. For Next.js, `next build` on a one-page app.
- **cup:** a fresh clone at the commit above, installed with `--ignore-scripts`. After building the web app's dependencies with TypeScript 7.0.2, `tsc --build` ran on the web app with the original `web` preset and with changed copies.
