---
name: tooling-guidelines-typescript
description: "TypeScript guidelines: tsconfig presets, compiler options, module settings, project references, build models and import specifiers. Use when setting up TypeScript, changing a tsconfig or how TypeScript is built, or when applying or updating these guidelines."
metadata:
  version: "1.0.0"
---

# Tooling guidelines: TypeScript

Recommendations for TypeScript 7.1, not rules: a repository may skip or adapt any of them.

{{steps}}

## Guidelines

### `typescript-version`: Use TypeScript 7.1

**Do:** depend on `typescript@^7.1.0`.

**Consider otherwise:** add TypeScript 6 next to it, through Microsoft's npm alias (`npm:@typescript/typescript6`), if a tool or an own program needs the old compiler API. Signs: typescript-eslint, Angular, `import ts from "typescript"`. The compiler API in 7.1 is incompatible with the old one.

**Avoid:** keeping `typescript.tsdk` in the VS Code settings when only TypeScript 7 is left. It no longer ships the files that setting needs.

### `strict-type-checking`: Check more than `strict`

**Do:** set these six options, all part of the `base` preset:

- `allowUnreachableCode: false`: unreachable code is usually a mistake, and by default only the editor hints at it.
- `exactOptionalPropertyTypes`: a missing property and one set to `undefined` behave differently, for example with `in` and object spread.
- `noFallthroughCasesInSwitch`: a forgotten `break` is hard to see in review.
- `noImplicitOverride`: renaming a method in a base class otherwise leaves a method behind that no longer overrides anything.
- `noPropertyAccessFromIndexSignature`: bracket access shows that a key is not known to exist, so typos stand out.
- `noUncheckedIndexedAccess`: an array element or record entry may be missing.

### `module-setting`: Choose `module` by who processes the code

**Do:** `Node20` for code Node.js runs, for shared packages and for Vitest tests. `Preserve` for code only a bundler processes, such as browser apps, Workers and Next.js.

- `Node20` and not `NodeNext`, whose meaning changes with TypeScript updates.
- `Node20` for shared packages, because `Preserve` accepts extensionless imports that crash in Node.js.
- `Preserve` for bundled code, because it does not pick a package's `node` export condition and accepts the imports generated code often has.

**Avoid:** setting `moduleResolution`. `module` implies the right one, and a config that overrides only `module` fails with TS5110 if its base sets it.

**Consider otherwise:** `Preserve` for tests that do not run in Node.js, such as Vitest's browser mode. `Node20` for a bundled app that already passes with it.

### `commonjs-source`: Write ESM

**Do:** write ESM. For existing CommonJS source, drop `verbatimModuleSyntax`, keep `erasableSyntaxOnly` and set `isolatedModules`. With both options on, CommonJS source has no typed way to import or export a value.

### `erasable-syntax`: Allow only syntax that can be stripped

**Do:** set `erasableSyntaxOnly` and `verbatimModuleSyntax` for all other code, including browser code, so that code can move between packages. Both are part of the `base` preset.

### `language-target`: Always set `target`

**Do:** `ES2024` if Node.js 24 is the oldest supported version, `ES2022` for older versions and browsers. Without `target`, a minor TypeScript update can change it. Keep the ECMAScript part of `lib` in line with it.

**Consider otherwise:** a lower target if the repository supports older browsers.

### `ambient-types`: List ambient types explicitly

**Do:** list `types` in each config. For Node.js production code and scripts, set `lib` without the DOM, such as `["ES2024"]`; otherwise `document` and `window` type-check there. `fetch` and `URL` still come from `@types/node`.

**Avoid:** leaving out the DOM in tests. It mostly gives false alarms, for example for browser code inside end-to-end tests.

### `skip-lib-check`: Skip checking declaration files

**Do:** set `skipLibCheck`, part of the `base` preset. It avoids errors the repository cannot fix. It can also hide a broken import in a package's declarations, whose types then silently become `any`.

### `project-references`: One config per environment

**Do:** a `tsconfig.json` that only lists references, even if there is just one, plus `tsconfig.build.json`, `tsconfig.tests.json` (including `vitest.config.ts`) and `tsconfig.scripts.json` as needed. Every source file belongs to exactly one config. A config references every other config of the same package whose files it imports, and the referenced config is `composite`. Between packages, the build system provides the order.

Standalone tool configs, such as `oxlint.config.ts` or `next.config.js`, need no tsconfig.

The editor, linter and `tsc --build` then use the same options for a file. Without the reference, the tests config checks imported source files a second time with the test options.

### `shared-presets`: Share options through three groups of presets

**Do:** extend one preset per group: base, environment, output. Each option appears in only one group, so the order cannot change the result. `lib`, `types` and `jsx` stay in each config. Create only the presets the repository uses.

The environments are `node`, `bundler`, and `browser-package` for shared packages that run in browsers.

Default location: in a monorepo, a private workspace package `tooling/config-typescript` that the packages list as a dev dependency. In a single package, a `tsconfig/` folder; with only one config besides `tsconfig.json`, put the options directly into it.

```jsonc
// tsconfig.base.json
{
  "compilerOptions": {
    "allowUnreachableCode": false,
    "exactOptionalPropertyTypes": true,
    "noFallthroughCasesInSwitch": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noUncheckedIndexedAccess": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true
  }
}

// environment: tsconfig.node.json
{ "compilerOptions": { "module": "Node20", "target": "ES2024" } }

// environment: tsconfig.bundler.json
{ "compilerOptions": { "module": "Preserve", "target": "ES2022" } }

// environment: tsconfig.browser-package.json
{ "compilerOptions": { "module": "Node20", "target": "ES2022" } }

// output: tsconfig.emit-declarations.json
{
  "compilerOptions": {
    "composite": true,
    "declarationMap": true,
    "emitDeclarationOnly": true,
    "allowImportingTsExtensions": true,
    "rootDir": "${configDir}/src",
    "outDir": "${configDir}/types/dist",
    "tsBuildInfoFile": "${configDir}/types/dist/.tsbuildinfo"
  }
}

// output: tsconfig.emit-js.json
{
  "compilerOptions": {
    "composite": true,
    "declarationMap": true,
    "sourceMap": true,
    "rootDir": "${configDir}/src",
    "outDir": "${configDir}/dist",
    "tsBuildInfoFile": "${configDir}/dist/.tsbuildinfo"
  }
}

// output: tsconfig.check-only.json
{ "compilerOptions": { "noEmit": true, "incremental": true, "allowImportingTsExtensions": true } }
```

### `build-model`: Strip types, compile only what goes to npm

**Do:** type stripping for apps and private packages (`emit-declarations`, or `check-only` if nothing imports them). Compile to `dist/` (`emit-js`) for packages published to npm, because Node.js refuses to strip types from installed packages. Stripping needs no build step to run code.

**Consider otherwise:** a repository that already compiles everything can stay with that.

### `clean-build-output`: Remove old output before building

**Do:** remove the output folder, including the build info in it, before every `tsc --build`. `tsc` never deletes the output of a removed source file, and `--clean` does not either. An old declaration then hides the error in code that still imports the deleted file. This applies only to configs that write output; a Next.js `dist/` is not `tsc` output.

With a build cache such as Turborepo, also remove the output folders of all packages in the root scripts, before the cache tool starts:

```json
{ "scripts": { "build": "del-cli \"packages/*/types/dist\" && turbo run build" } }
```

On a cache hit, Turborepo does not run the package's script. It writes the cached files into the output folder but does not remove others, so the old declaration stays. After the removal, the files come back from the cache.

### `import-specifiers`: Import with extensions and `#src/…`

**Do:** end imports in `.js` when compiling to `dist/`, and in `.ts` or `.tsx` everywhere else, including bundled apps. Use `#src/…` through `imports` in `package.json` instead of `paths`.

**Avoid:** `rewriteRelativeImportExtensions`, which does not rewrite `#src/…`. `#/…` with `Node20`, which TypeScript rejects (TS2307).

**Consider otherwise:** a bundled app whose bundler already resolves `.js` can keep it.

### `workspace-declarations`: Resolve `#src/…` separately for source and declarations

**Do:** for packages with type stripping, keep two manifests. Emitted declarations keep their `#src/…` imports, and the nearest `package.json` resolves them.

```jsonc
// package.json: always points to source files
{
  "exports": { ".": { "types": "./types/dist/index.d.ts", "default": "./src/index.ts" } },
  "imports": { "#src/*": "./src/*", "#test/*": "./tests/*" }
}

// types/package.json: checked in, always points to declarations
{
  "type": "module",
  "imports": {
    "#src/*.ts": "./dist/*.d.ts",
    "#src/*.tsx": "./dist/*.d.ts" // only if the package has .tsx files
  }
}
```

`types/dist/` is git-ignored, and a build cache must store `types/dist/**`.

**Avoid:** one mapping for both. After a file is deleted, its old declaration hides the error in source and tests.

### `nextjs`: Point Next.js to the build config

**Do:** set `typescript.tsconfigPath` to `tsconfig.build.json`, and `jsx` to `react-jsx`. Otherwise `next build` checks the `tsconfig.json` that only lists references, and misses type errors.

### `cloudflare-workers`: Use the generated Worker types

**Do:** use the types Wrangler generates, and `Preserve`. `tsc` emits nothing or only declarations.
