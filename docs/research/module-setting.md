# Which `module` setting to recommend

Research as of 2026-12-31 for TypeScript 7.1.2 and Node.js 24. It builds on [Facts behind the TypeScript guidelines](https://github.com/patricktree/skills/blob/research/typescript-facts/docs/research/typescript-facts.md) and corrects two points there.

The proposal under test: "Use `module: Node20` for both Node.js code and shared packages, leave out `moduleResolution` because `module` implies it, and use `module: Preserve` only for code that exclusively a bundler processes."

Claims marked "Tested" come from the experiments in [How the experiments were run](#how-the-experiments-were-run).

## Verdict

| Part of the proposal | Verdict |
| --- | --- |
| A `node*` value for Node.js code | Holds |
| `Node20` rather than `NodeNext` | **Weakened.** `Node20` is not a complete model of Node.js 24, and the official sources we checked recommend `NodeNext` for current Node.js |
| A `node*` value for shared packages | Holds as the best default, but it is **not a guarantee**. Code that passes can fail in every bundler tested |
| `Preserve` only for bundler-only code | Holds, including for shared packages that only bundled code uses |
| Leave out `moduleResolution` | Holds for `Node20` and `Preserve`, with three exceptions listed [below](#leaving-out-moduleresolution) |

Suggested wording:

> Use `module: NodeNext` for code that Node.js runs and for packages that both Node.js and bundled code use. Use `module: Preserve` for code that only a bundler processes. Leave out `moduleResolution`, unless a tool or an inherited config makes it necessary. For packages used on both sides, also run `tsc --noEmit --module preserve`.

`Node20` remains a reasonable choice for someone who values a fixed meaning over support for newer Node.js features. The choice between the two is a judgement. The differences below are facts.

## Node.js code: `Node20` or `NodeNext`

### What differs in 7.1.2

Tested with the same `target` for all values:

| | `node16` | `node18` | `node20` | `nodenext` |
| --- | --- | --- | --- | --- |
| Implied `moduleResolution` | `node16` | `node16` | `node16` | `nodenext` |
| Subpath imports starting with `#/` | Error | Error | **Error (TS2307)** | Allowed |
| `import source x from "./m.wasm"` | Error | Error | **Error (TS18113)** | Allowed |
| `require` of an ES module | Error | Error | Allowed | Allowed |
| JSON import with `with { type: "json" }` | Error | Needs `resolveJsonModule` | Allowed | Allowed |
| `import defer` | Error | Error | Error | Error |

- **`#/` imports are the practical difference.** Node.js supports them [since 24.14.0](https://github.com/nodejs/node/blob/v24.x/doc/api/packages.md#subpath-imports). TypeScript supports them [only under `nodenext` and `bundler` resolution](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/). Tested: Node.js 24.18.0 runs `import "#/u.ts"`, and `module: node20` rejects it. `#src/u.ts` works under every value.
- This gap looks unintended. Andrew Branch, who works on TypeScript's module support, said that selecting `--module node20` ["should enable this"](https://github.com/microsoft/TypeScript/pull/62844#issuecomment-3627779295) through a future `--moduleResolution node20`. The [team's meeting notes](https://github.com/microsoft/TypeScript/issues/62868) say the same. That value does not exist in 7.1.2.
- The restriction on `import source` is visible in the [7.1.2 source](https://github.com/microsoft/TypeScript/blob/v7.1.2/tsc/internal/core/compileroptions.go). Tested: Node.js 24.18.0 runs such an import.
- When `node20` was added, its author described it as [an alias for `nodenext` that differs only in the implied `target`](https://github.com/microsoft/TypeScript/pull/61805). That is no longer true: the implied `target` is now the same, and the two rows above differ.
- `module: node20` with `moduleResolution: nodenext` is accepted and allows `#/`. Tested.

### What the sources recommend

| Source | Recommendation |
| --- | --- |
| [TypeScript handbook, code compiled for Node.js](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html#im-compiling-and-running-the-outputs-in-nodejs) | `nodenext` |
| [TypeScript handbook, libraries](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html#im-writing-a-library) | `node18` in the example |
| [TypeScript 5.8 release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-8.html#support-for-require-of-ecmascript-modules-in---module-nodenext) | `nodenext` for Node.js 22 and newer. `node16` or `node18` for library authors and older Node.js. Written before `node20` existed |
| [TypeScript 5.9 release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-9.html#support-for---module-node20) | Describe `node20` as stable and "unlikely to have new behaviors", without saying who should use it |
| `tsc --init` in 7.1.2 | Writes `nodenext` (tested) |
| [Node.js 24 docs](https://github.com/nodejs/node/blob/v24.x/doc/api/typescript.md#type-stripping), type stripping | `nodenext` |
| [`tsconfig/bases`](https://github.com/tsconfig/bases/tree/4dc2ad8519c1ff7e46056047b5930bfb6b937e1e/bases) for Node.js 20, 24 and 26 | `nodenext`, [changed on the advice of the 5.8 release notes](https://github.com/tsconfig/bases/pull/301) |

- The Node.js docs do not explain why they chose `nodenext`. It is the value that follows the current Node.js release, which fits a feature that only recent versions have. That reason is our inference.
- We found no official source that recommends `node20` over `nodenext`.
- The bases for Node.js 20 and 24 combine `module: nodenext` with `moduleResolution: node16`. TypeScript accepts the pair, but it brings back the `#/` limitation.

### The case for `Node20`

- `nodenext` [changes as soon as Node.js introduces new module behaviour](https://github.com/microsoft/TypeScript/pull/61805), so a TypeScript update can cause new errors. This has happened: JSON imports began to need an attribute in 5.7, and import assertions were rejected from 5.8 ([overview](https://github.com/microsoft/TypeScript/pull/60761)).
- `node20` is the safer check for a published library that supports Node.js versions without `#/` imports.
- For an application or internal package with a lockfile, `nodenext` only moves when the project updates TypeScript, which already brings other new checks. The advantage of `node20` is small there.

`node16` and `node18` have no advantage for Node.js 24. They reject valid `require` calls of ES modules.

## Shared packages

### Does code that passes under `node*` work in bundlers?

Usually, but not always. The handbook says it ["almost always works in bundlers as well"](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html#im-writing-a-library). Branch's [article on this exact question](https://blog.andrewbran.ch/is-nodenext-right-for-libraries-that-dont-target-node-js/) calls `nodenext` "the right option for authoring libraries", and adds that no TypeScript option enforces maximum portability and that "it's definitely possible to construct examples that break".

Tested: every row below type-checks under both `node20` and `nodenext`, in a package with `"type": "module"`, except that `node20` rejects `#/`. The two `#` rows are for packages that are only read as source, because `tsc` does not rewrite their `.ts` extension when compiling (TS2877). "Compiled" means the bundler reads `dist/*.js`, "source" means it reads `src/*.ts`.

| Code in the shared package | Node.js | Vite, esbuild, Wrangler | Next.js with Turbopack | Next.js with webpack | Caught by `--module preserve` |
| --- | --- | --- | --- | --- | --- |
| `f.default()` on a CommonJS package with `__esModule` | Works | Works | **Fails** | Compiled works, source **fails** | Yes |
| `f.default()` on a package with CommonJS in `main` and ESM in `module` | Works | **Fails** | **Fails** | **Fails** | Yes |
| Named import from the same kind of CommonJS package | Works | Works | Works | Works | Not needed |
| Named import that only the `node` export condition offers | Works | **Build fails** | **Build fails** | Compiled **fails**, source passed | Yes |
| Package with only a `node` export condition | Works | **Build fails** | **Build fails** | **Build fails** | Yes |
| `import x = require("...")`, compiled | Works | esbuild and Vite **fail**, Wrangler works | **Build fails** | **Build fails** | No, but `erasableSyntaxOnly` rejects it |
| JSON import with `with { type: "json" }` | Works | Works | Works | Works | Not needed |
| `./u.ts`, both compiled with rewriting and as source | Works | Works | Works | Works | Not needed |
| `./u.js` in source, when only `u.ts` exists | **Fails** | Works | **Build fails** | **Build fails** | No |
| `#/u.ts` in source (`nodenext` only) | Works | Works | Works | **Build fails** | No |
| `#src/u.ts` in source | Works | Works | Works | Works | Not needed |

- **Default imports from CommonJS have no portable form.** Bundlers disagree with each other, so neither `node*` nor `Preserve` is right everywhere. Vite 8 [follows Node.js when the importing package has `"type": "module"`](https://vite.dev/guide/migration#consistent-commonjs-interop). Turbopack did not in this test. Named imports worked everywhere.
- Having to write `.default()` on a default import is the warning sign, as [Branch's article](https://blog.andrewbran.ch/is-nodenext-right-for-libraries-that-dont-target-node-js/) also says.
- The export-condition cases need a package that offers a different API per condition. Branch calls that "terrible practice" and had not seen it in a real package.
- **`./u.js` in source is the most likely failure in practice**, because TypeScript accepts it under every setting. It is fine for compiled packages. Packages read as source should use `./u.ts`.

### A second check closes most of the gap

Branch suggests running `tsc --noEmit` [under different `module` options](https://blog.andrewbran.ch/is-nodenext-right-for-libraries-that-dont-target-node-js/). Tested: `tsc --noEmit --module preserve` reported all four interop and export-condition problems above, and accepted the portable files.

- It reports `f.default()` even where Vite would accept it. For a package that Next.js also uses, that report is right.
- It needs a config without an explicit `moduleResolution`. With `"moduleResolution": "node16"` in the file, the command fails with TS5110.
- It replaces neither a build nor a runtime test.

### Why not the other way round

Under `Preserve`, TypeScript accepts `./t` without an extension, and compiled output with that import fails in Node.js. The handbook calls `bundler` resolution ["infectious"](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html#im-writing-a-library) for this reason.

### What monorepo tools recommend

| Source | Setting for internal packages |
| --- | --- |
| [Turborepo TypeScript guide](https://github.com/vercel/turborepo/blob/5398129dc4d246e3bcadab0a606509a68a35e168/apps/docs/content/docs/guides/tools/typescript.mdx) | `NodeNext` in the shared base config |
| [Turborepo `basic` example](https://github.com/vercel/turborepo/tree/5398129dc4d246e3bcadab0a606509a68a35e168/examples/basic/packages/typescript-config) | `NodeNext` in the base, `ESNext` and `Bundler` for Next.js |
| [Turborepo `with-vite` example](https://github.com/vercel/turborepo/tree/5398129dc4d246e3bcadab0a606509a68a35e168/examples/with-vite/packages/typescript-config) | `ESNext` and `Bundler` for everything |
| [Nx workspace tutorial](https://github.com/nrwl/nx/blob/930e4e5bc0c4138bd95d61b042ff635ae72a9cbf/astro-docs/src/content/docs/getting-started/Tutorials/crafting-your-workspace.mdoc) | `nodenext` in the shared base config |
| [Nx library generator](https://github.com/nrwl/nx/blob/930e4e5bc0c4138bd95d61b042ff635ae72a9cbf/packages/js/src/generators/library/library.ts) | `nodenext`, except `esnext` and `bundler` for libraries built with Rollup |
| [Nx migration guide](https://github.com/nrwl/nx/blob/930e4e5bc0c4138bd95d61b042ff635ae72a9cbf/astro-docs/src/content/docs/kb/switch-to-workspaces-project-references.mdoc) | `bundler` when moving off `node`, with `nodenext` as a later step |
| [pnpm TypeScript page](https://pnpm.io/typescript) | No recommendation |

None of them uses `node20`.

### Declarations or source

It matters, because TypeScript checks `.ts` files with the options of the project that includes them. Tested:

| Consumer reads | Which settings check the package |
| --- | --- |
| `.d.ts` files, no project reference | The package's own settings check its code. The consumer's settings resolve the imports inside its declarations |
| `.ts` source, no project reference | **The consumer's settings check the package's code** as well. `skipLibCheck` does not help, because it only covers declaration files |
| Either, with a project reference | The package's settings, also when `exports` points to source |

For packages read as source without a project reference:

- A `Node20` consumer rejects extensionless imports in a `Preserve` package (TS2835). A `Preserve` consumer accepts them.
- Every consumer needs `allowImportingTsExtensions` when the package uses `.ts` specifiers (TS5097).
- The package still needs its own `node*` check. Otherwise a `Preserve` app is the only thing checking code that Node.js also runs.

### Packages used only by bundled code

`Preserve` fits, because no Node.js process loads the code. The handbook calls it [the best choice when a bundler reads raw `.ts` files](https://www.typescriptlang.org/docs/handbook/modules/reference.html#bundler). Two limits:

- "Only bundled" includes tests and scripts. A package that `node --test` or a build script imports directly is a shared package.
- `Preserve` types default imports from CommonJS wrongly for Vite in `"type": "module"` packages. It matched Turbopack in this test.

## Mixed setups

Tested with `tsc --build` and composite projects. The two settings can be combined, and TypeScript reports no mismatch between them. Each direction has a problem.

### `Preserve` app that references a `Node20` package

This works, except for **a known compiler bug with dependencies that ship separate ESM and CommonJS types**. If the app and the package both use such a dependency, TypeScript resolves it to the ESM types in the app and to the CommonJS types inside the package's declarations. Correct code then fails with TS2322.

- The bug is [TypeScript issue 57553](https://github.com/microsoft/TypeScript/issues/57553), open since 2024. It was first seen with `@bufbuild/protobuf`. Branch [confirmed it for the Go version](https://github.com/microsoft/TypeScript/issues/57553#issuecomment-3444885275).
- Tested: it still occurs in 7.1.2, in our own fixture and in the [reproduction from the issue](https://github.com/haines/typescript-dual-package-esnext-bundler-nodenext). `Node20` and `NodeNext` are both affected.
- It only shows when the two sets of types are incompatible, for example classes with private members.
- It did not occur without the project reference, or with the same setting on both sides.

### `Node20` app that references a `Preserve` package

This builds, and that is the problem. Tested with an extensionless import in the package, which makes Node.js fail with `ERR_MODULE_NOT_FOUND`:

| Setup | Result in the `Node20` app |
| --- | --- |
| Project reference, with or without `skipLibCheck` | **No error**, and the types are correct |
| No reference, `skipLibCheck: false` | TS2835 |
| No reference, `skipLibCheck: true` | No error, and the types become `any` |

This refines the earlier findings: with a project reference, turning off `skipLibCheck` does not reveal the problem. The package's own setting is the only protection, so a package that Node.js loads must not use `Preserve`.

## Leaving out `moduleResolution`

`module` implies the right value in the [compiler](https://github.com/microsoft/TypeScript/blob/v7.1.2/tsc/internal/core/compileroptions.go). For `Node20` and `Preserve`, no tested tool needs it explicitly.

| Tool | Result without `moduleResolution` | Basis |
| --- | --- | --- |
| esbuild 0.28.2 | Same output. Its [parser](https://github.com/evanw/esbuild/blob/f6058f8364fe7ab91ca57a83e02577ed74c9cae4/internal/resolver/tsconfig_json.go) does not read the option | Tested and source |
| Vite 8.4.6, with its own `tsconfigPaths` | Same output | Tested |
| vite-tsconfig-paths 6.1.1 | Same output. It does [not read the option](https://github.com/aleclarson/vite-tsconfig-paths/blob/5e2fa07620acffdb3213d42a8970405baccb7f35/src/resolver.ts) | Tested and source |
| tsx 4.23.18 | Same output | Tested |
| Wrangler 4.177.0 | Same output | Tested with `--dry-run` |
| oxlint 1.100.0 with type-aware rules | Same report | Tested |
| knip 6.59.0 | Same report | Tested |
| TanStack Router CLI 1.168.4 | Same route tree | Tested |
| shadcn CLI 4.24.1 | Same target paths, `tsconfig.json` unchanged | Tested with `add --dry-run` |
| get-tsconfig 4.14.8 | Fills in `node16` or `bundler` | Tested |
| Next.js 16.5.3 with `Preserve` | Builds, and adds no `moduleResolution` | Tested and [source](https://github.com/vercel/next.js/blob/v16.5.3/packages/next/src/lib/typescript/writeConfigurationDefaults.ts) |

### Exceptions

1. **Next.js with `NodeNext`.** Tested: without `moduleResolution`, `next build` writes `"moduleResolution": "bundler"` next to `"module": "NodeNext"` and then fails with TS5109 and TS5095. With `"moduleResolution": "NodeNext"` it builds. `Preserve` avoids this.
2. **An inherited config that sets it.** Tested: `module: Preserve` on top of a base with `moduleResolution: node16` fails with TS5110. The [`node20` and `node24` bases](https://github.com/tsconfig/bases/blob/4dc2ad8519c1ff7e46056047b5930bfb6b937e1e/bases/node24.json) set it. A base without `moduleResolution` can be overridden with `module` alone, which is a point in favour of leaving it out.
3. **`Node20` with `#/` imports.** These need `moduleResolution: nodenext`, as described above.

Two related details:

- The earlier finding that Next.js replaces `Node20` applies only to a `tsconfig.json` without `extends` or `references`. Next.js [skips the rewrite](https://github.com/vercel/next.js/blob/v16.5.3/packages/next/src/lib/typescript/writeConfigurationDefaults.ts) for the others. Tested: with `Node20` in an extended base, `next build` left the files alone and reported a planted type error.
- For `module: esnext` without `moduleResolution`, get-tsconfig reports the removed value `classic`, while TypeScript 7 uses `bundler`. The tested tools behaved the same anyway.

## Not covered

- **Runtime in browsers and in Cloudflare's runtime.** Bundles from Vite, esbuild and Wrangler were run in Node.js. For Next.js, only the prerendered HTML of a client component was checked.
- **webpack and the `node` condition.** The source variant passed in the prerendered HTML. Its browser bundle was not checked.
- **How common the failing packages are.** The interop and condition tests used small packages made for this purpose.
- **Development servers, editors and declaration bundlers.** Only builds and command-line checks were run.
- **Cloudflare's own `module` recommendation.** We did not find one on its [TypeScript page](https://developers.cloudflare.com/workers/languages/typescript/).
- **Completeness of the source search.** No general web search was available. The sources were official docs, repositories, issues and Branch's blog, so other statements by TypeScript team members may exist.

## How the experiments were run

All experiments ran on 2026-12-31 on macOS (arm64) with Node.js 24.18.0 and TypeScript 7.1.2 in temporary directories. Packages were installed with `--ignore-scripts`.

- **Values:** one file per feature, checked with each `module` value and `target: esnext`. The `#/`, JSON and `import source` files were also run in Node.js through type stripping.
- **Shared package:** one `"type": "module"` package with a file per case, compiled with `module: node20`. Each case was run in Node.js and built with Vite 8.4.6, esbuild 0.28.2 (`platform: browser`), Wrangler 4.177.0 and Next.js 16.5.3 with Turbopack and webpack, once from `dist` and once from source. Next.js type errors were ignored for these builds, to see the bundler's behaviour.
- **Project references:** two composite packages linked through `node_modules`, for the combinations of `node20`, `nodenext`, `preserve` and `esnext` relevant to each direction, with `skipLibCheck` on and off. The declarations test included a planted type error to detect types that became `any`.
- **Tools:** one project with a `paths` alias, run with `node20`, `preserve` and `esnext`, each with and without the matching `moduleResolution`.
