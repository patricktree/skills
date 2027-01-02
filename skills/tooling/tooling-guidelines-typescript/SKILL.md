---
name: tooling-guidelines-typescript
description: "TypeScript guidelines. Use when setting up or upgrading TypeScript, changing a tsconfig, how TypeScript is built or how modules are imported, or when applying or updating these guidelines."
metadata:
  version: "1.0.0"
---

# Tooling guidelines: TypeScript

Recommendations for TypeScript 7.1, not rules: a repository may skip or adapt any of them.

<!-- generated-steps:start -->

## Which case applies

Compare `metadata.version` above (the installed version) with `applied` in the root state file, `.agents/skill-state/tooling-guidelines-typescript.md`. The first row that fits wins:

| Situation | Do |
| --- | --- |
| Installed is older than `applied` | Use none of the guidelines and leave the state file alone. Tell the user to update the skill. Continue with work that does not need the guidelines. If that work deviates from what the repository applied, say that the deviation is not recorded yet. |
| You are here for another task, such as adding a dependency or changing a setting | [Everyday work](#everyday-work) |
| No state file | [First use](#first-use) |
| Installed has a newer major version than `applied` | [Major update](#major-update) |
| Same major version | Change nothing, not even `applied`, unless the user asks for a [full check](#full-check). |

## Several tooling skills at once

Include only the skills the user asked for. If another one has a major update pending, mention it, but do not start it.

Each skill follows its own case and keeps its own state file, but do the work together:

1. Compare for all skills before editing anything. Judge each guideline against the planned result of the other skills, such as a newer Node.js version.
2. Ask the questions of all skills together.
3. Edit skill by skill, starting with one whose result another relies on.
4. Finish once for all: one pull request, with one commit per skill where the changes separate cleanly, and a summary grouped by skill. If the user wants separate pull requests, update and finish each skill on its own.

If one skill cannot be finished, undo its edits, its update and its `applied`, and say that it is pending. Check the others again without it. If they rely on it, they wait too.

## State files

The root state file records what this repository decided. Package state files hold decisions about one package, at the same relative path inside that package, with the heading but without the frontmatter and the note. Where the two contradict each other, the package's decision wins for that package.

```md
---
applied: 1.0.0
---

<!-- Decisions of this repository about the skill tooling-guidelines-typescript. If the skill is no longer installed, delete this file and the package files at the same relative path. -->

# Decisions about tooling-guidelines-typescript

## `guideline-id`: adapted

What is different here, without quoting the recommended value, which can change.

Why: the reason.

Recheck: outdated once … (optional)

Upstream: issue link or `declined` (optional, see "Improvements")
```

Each section is `skipped`, `adapted` or `answered` (an answer the repository's contents cannot give). List nothing else: any other guideline was followed or does not apply.

## First use

1. [Compare with all guidelines](#compare-with-all-guidelines), then ask.
2. [Make the changes](#make-the-changes). Create the root state file with the installed version as `applied`, and the recorded decisions.
3. [Finish](#finish).

## Full check

1. [Compare with all guidelines](#compare-with-all-guidelines), then ask.
2. [Make the changes](#make-the-changes), also to recorded decisions. Leave `applied` as it is.
3. [Finish](#finish).

## Major update

Aim for the combined result; do not replay each version. Steps 1 to 3 only read; edit nothing before the user has answered.

1. In [`CHANGELOG.md`](CHANGELOG.md), read the major changes after `applied`, oldest first. Collect ID changes, cleanups and required steps.
2. [Compare with all guidelines](#compare-with-all-guidelines), not only those with entries, reading recorded decisions under their new IDs.
3. Ask.
4. Update the state files: remove quoted recommendations, carry over decisions on renamed, split and merged guidelines, and delete those on removed guidelines and those the advice now matches.
5. Run the required steps, in version order.
6. [Make the changes](#make-the-changes), and do the cleanups that still apply and do not contradict the current guidelines.
7. Set `applied` to the installed version, then [finish](#finish).

## Compare with all guidelines

Go through every guideline and compare settings, not text. Also look for the repository's own checks and comments that give a reason for a setting. Change nothing, not even a state file, before the user has answered; to try something out, use a temporary copy. Done when each guideline and each recorded decision has an outcome. The first row that fits wins:

| What you find | What to do |
| --- | --- |
| The repository agrees, or the guideline does not apply | Nothing |
| A recorded decision explains the difference | Test its reason where possible. Keep the decision if the reason holds, otherwise ask |
| A check or comment in the repository gives a reason of its own for the difference | Test its reason where possible, then ask |
| The setting is missing, or the changelog shows it is the old advice | Change it |
| The setting has another value, or the repository does it another way | Ask: follow the guideline, or record a decision with a reason? |

Ask all questions together, each with your recommendation. Done when the user has answered every one.

## Make the changes

In files with other content, such as `package.json`, change only the settings a guideline names, and keep other content, comments and order. If the repository already has a place for a kind of file, use it instead of the default path. Done when every outcome of the comparison is carried out, and every skipped, adapted or answered guideline is in a state file.

## Finish

1. Run the repository's own checks. If one fails only because it enforces the old advice, change or remove it and say so. If it has a reason of its own, or the reason is unclear, treat that as a deviation and ask. Never weaken a check just to make it pass.
2. After a first use, full check or major update, look for [improvements](#improvements) among the recorded decisions.
3. Summarise for the pull request: what changed, and which decisions were added, kept, changed or deleted. The skill update, the changes and `applied` belong in one pull request.

Done when the checks pass or the user knows why one still fails, every difference is resolved or recorded, and the summary is written.

## Everyday work

- Read the root state file and that of the affected package before following a guideline, so that you do not undo a deliberate deviation.
- Change only what the task needs, and leave `applied` as it is.
- If the task makes the repository deviate from a guideline, record the decision in the same change.
- If the installed major version is newer than `applied`, mention it, but do not start the update.
- If you deviated from a guideline or added something on this skill's topic that it does not mention, check for an [improvement](#improvements).

## Improvements

A difference is an improvement if **its reason would also hold in other repositories that could use this skill**. Propose it to the user. Do not bring up differences with a purely local reason. Do not propose a decision again that has an `Upstream:` line; you may still question it for this repository.

1. Search the issues of `patricktree/skills`. If an open one matches, offer a comment there. Otherwise draft a new issue, and link a closed one that matches.
2. Draft the text and show it exactly as it would be published. Write it as if this repository were private: no names of repositories, companies, packages or people, no internal paths or links, no copied code. Include only the skill, its version and the guideline ID (or "not covered yet"); the proposed difference, showing only settings on the skill's topic; the reason in general terms; and how it was checked.
3. Publish only after the user agrees. Without a working `gh`, give them the text.
4. Record the issue link, or `declined`, as `Upstream:` in the decision.

<!-- generated-steps:end -->

## Guidelines

### `typescript-version`: Use TypeScript 7.1

**Do:** depend on `typescript@^7.1.0`. Version 7 checks and builds much faster than version 6, and 7.0 lacks the compiler API that some tools need.

**Avoid:** keeping `typescript.tsdk` in the VS Code settings when only TypeScript 7 is left. It no longer ships the files that setting needs.

**Consider otherwise:** install TypeScript 6 as well if a tool or an own program needs the old compiler API, which the one in 7.1 is incompatible with. Signs: typescript-eslint, Angular, `import ts from "typescript"`. Use Microsoft's aliases, so that `import "typescript"` gets the old API, `tsc` is version 7 and `tsc6` is version 6. With plain `typescript@6`, both packages provide a `tsc` command.

```json
{
  "devDependencies": {
    "@typescript/native": "npm:typescript@^7.1.0",
    "typescript": "npm:@typescript/typescript6@^6.0.2"
  }
}
```

### `strict-type-checking`: Check more than `strict`

**Do:** set these six options, all part of the `base` preset. `strict` itself is on by default.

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
- `Node20` for Vitest tests, because they run in Node.js and get a package's `node` export condition.
- `Preserve` for bundled code, because it does not pick the `node` export condition and accepts the extensionless imports that generated code often has.

Neither setting models default imports from CommonJS packages reliably: `Preserve` can give them the wrong type, and code that passes under `Node20` can still fail in a bundler. Having to call `.default()` on a default import is the warning sign. Prefer the package's named imports, which work everywhere.

A `Preserve` app with a project reference to a `Node20` package can get false errors, such as TS2345, TS2322 or TS2719, for a dependency whose ESM and CommonJS types are incompatible ([TypeScript #57553](https://github.com/microsoft/TypeScript/issues/57553)). Through the reference, TypeScript picks the CommonJS types for the package's imports, but the ESM types for the app's own. Remove the reference between the packages, as `project-references` recommends, instead of changing the code.

**Avoid:** setting `moduleResolution`. `module` implies the right one, and a config that overrides only `module` fails with TS5110 if its base sets it.

**Consider otherwise:**

- `Preserve` for tests that do not run in Node.js, such as Vitest's browser mode or the Workers pool.
- `Node20` for a bundled app that already passes with it.
- An explicit `moduleResolution` if an inherited config that the repository does not control sets a conflicting one.

### `commonjs-source`: Write ESM

**Do:** write ESM, because Node.js can then run the source after only stripping its types, and bundlers read the same syntax. For existing CommonJS source, keep `erasableSyntaxOnly`, and set `verbatimModuleSyntax: false` and `isolatedModules: true` in the package's own config, not in a preset.

- With `verbatimModuleSyntax` and `erasableSyntaxOnly` both on, CommonJS source has no typed way to import or export a value. Without the first, it can use normal `import` and `export` syntax, which also makes a later move to ESM easy.
- `isolatedModules` is otherwise implied by `verbatimModuleSyntax`.
- Compile such source with `emit-js-and-declarations`, even in a private package: Node.js strips types but does not convert `import` to `require`.

### `erasable-syntax`: Allow only syntax that can be stripped

**Do:** set `erasableSyntaxOnly` and `verbatimModuleSyntax` for all other code, including browser code, so that code can move between packages. Both are part of the `base` preset.

### `language-target`: Set `target` to what the oldest supported environment can run

**Do:** always set `target`, to the newest ECMAScript version that every supported environment implements. Without it, a minor TypeScript update can change it, as 7.1 did. Keep the ECMAScript part of `lib` in line with it.

- **Node.js:** go by the oldest supported version, such as `ES2024` for Node.js 24.
- **Browsers:** go by the browsers the repository supports, for example from its Browserslist config. If it doesn't say, keep the existing `target`. If there is none, ask the user.

### `ambient-types`: List ambient types explicitly

**Do:** list `types` in each config, such as `["node"]`, because TypeScript includes none by default. For Node.js production code and scripts, also set `lib` without the DOM, such as `["ES2024"]`; otherwise `document` and `window` type-check there. `fetch`, `URL` and other web APIs that Node.js implements still work, because `@types/node` declares them itself.

**Avoid:** leaving out the DOM in tests. It mostly gives false alarms, for example for browser code inside end-to-end tests.

**Consider otherwise:** include the DOM in `lib`, such as `["ES2022", "DOM", "DOM.Iterable"]`, for a package that provides code that might run in both Node.js and the browser and uses browser globals on purpose.

### `skip-lib-check`: Skip checking declaration files

**Do:** set `skipLibCheck`, part of the `base` preset. It avoids errors the repository cannot fix. It can also hide a broken import in a package's declarations, whose types then silently become `any`; turn it off temporarily when an imported type is unexpectedly `any`.

### `project-references`: One config per environment

**Do:** a `tsconfig.json` that only lists references, even if there is just one. TypeScript calls this a ["solution-style" `tsconfig.json`](https://devblogs.microsoft.com/typescript/announcing-typescript-3-9/#solution-style-tsconfig):

```json
{
  "files": [],
  "references": [{ "path": "./tsconfig.build.json" }, { "path": "./tsconfig.tests.json" }]
}
```

Keep `"files": []`. Without it, `tsconfig.json` also includes every source file itself, and each config it lists must be `composite` and emit declarations. With it, the list can also contain configs that can't, such as those that use `check-only`.

Next to it, add one config for each group of source files that runs in a different environment or needs different types. Which ones, and their names, depend on the package. For example:

- A library with tests and build scripts: `tsconfig.build.json`, `tsconfig.tests.json` (including `vitest.config.ts`) and `tsconfig.scripts.json`.
- A web app with a service worker: `tsconfig.build.json` and `tsconfig.service-worker.json`.

For all of them:

- Every source file belongs to exactly one config. The editor, linter and `tsc --build` then use the same options for it, and production code stays free of the types only its tests need.
- A config references every other config of the same package whose files it imports. For example, `tsconfig.tests.json` references `tsconfig.build.json`, because the tests import the source files. Without the reference, the tests config silently checks imported source files a second time with the test options.
- A config that another one references must be `composite` and emit declarations (TS6306, TS6310), so it extends `emit-declarations` or `emit-js-and-declarations`, not `check-only`. Only the list in `tsconfig.json` is exempt, because of its `"files": []`.

Standalone tool configs, such as `oxlint.config.ts` or `next.config.js`, need no tsconfig.

**Avoid:**

- References between packages. The build system, such as Turborepo or `pnpm -r`, already takes the order from the dependencies in `package.json`, and references would repeat them.
- A name for the solution-style config other than `tsconfig.json`. For an open source file, editors such as VS Code look for exactly this name in its folder and the folders above, and follow the references from there to the config that includes the file.

### `shared-presets`: Share options through three groups of presets

**Do:** extend one preset per group: base, environment, output. Each option appears in only one group, so the order cannot change the result. `lib`, `types` and `jsx` stay in each config, because they differ between production code, tests, Workers and browser apps. Create only the presets the repository uses.

```json
{
  "extends": [
    "@<scope>/config-typescript/tsconfig.base.json",
    "@<scope>/config-typescript/tsconfig.node.json",
    "@<scope>/config-typescript/tsconfig.emit-declarations.json"
  ],
  "compilerOptions": { "lib": ["ES2024"], "types": ["node"] },
  "include": ["src"]
}
```

Default location: in a monorepo, a private workspace package `tooling/config-typescript` that the packages list as a dev dependency, so that a build cache rebuilds them when a preset changes. In a single package, a `tsconfig/` folder, extended by relative path; with only one config besides `tsconfig.json`, put the options directly into it.

**Base:** `tsconfig.base.json`

```json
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
```

**Environment:** `tsconfig.node.json`. In all three environment presets, `target` is an example; `language-target` says how to choose it.

```json
{ "compilerOptions": { "module": "Node20", "target": "ES2024" } }
```

**Environment:** `tsconfig.bundler.json`

```json
{ "compilerOptions": { "module": "Preserve", "target": "ES2022" } }
```

**Environment:** `tsconfig.browser-package.json`, for shared packages that run in browsers

```json
{ "compilerOptions": { "module": "Node20", "target": "ES2022" } }
```

**Output:** `tsconfig.emit-declarations.json`

```json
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
```

**Output:** `tsconfig.emit-js-and-declarations.json`, with source maps so that stack traces can point to the source

```json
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
```

**Output:** `tsconfig.check-only.json`, which writes a `*.tsbuildinfo` file next to the config; git-ignore it

```json
{ "compilerOptions": { "noEmit": true, "incremental": true, "allowImportingTsExtensions": true } }
```

`incremental` lets `tsc --build` skip the check when nothing has changed. The other two output presets get it from `composite`.

### `build-model`: Strip types, compile only what goes to npm

**Do:** choose by where the code runs:

- **Apps and private packages:** type stripping, which needs no build step to run code. Use `emit-declarations`, or `check-only` if neither another package nor another config of the same package, such as the tests, imports the files.
- **Packages published to npm:** compile to `dist/` with `emit-js-and-declarations`, because Node.js refuses to strip types from files under `node_modules`. Include `src/` in the published files, so that "Go to Definition" leads to the source.

**Consider otherwise:**

- A repository that already compiles everything can stay with that.
- Compile private packages that end up as copies inside `node_modules`, because Node.js refuses to strip those too. Packages the workspace only symlinks are fine. With pnpm, copies come from:
  - `pnpm deploy`.
  - `injectWorkspacePackages` or `dependenciesMeta.*.injected`. By default, pnpm still symlinks such a package where it can, and copies it only for dependents with different peer dependency versions. So it can fail in one app and work in another.
- If a published package leaves out `src/`, turn off `declarationMap`.

### `clean-build-output`: Remove old output before building

**Do:** remove the output folder, including the build info in it, before every `tsc --build`. `tsc` never deletes the output of a removed source file, and `--clean` does not either. An old declaration then hides the error in code that still imports the deleted file, and old JavaScript stays runnable. This applies only to configs that write output; a Next.js `dist/` is not `tsc` output.

### `import-extensions`: End imports with the extension of the file that runs

**Do:** end imports in `.js` when compiling to `dist/`, because `tsc` leaves the endings as they are and Node.js needs the real file name. End them in `.ts` or `.tsx` everywhere else, including bundled apps, because Node.js runs the source files directly and does not look for a `.ts` file behind `.js`. Bundled apps do the same, so that code can move between packages.

**Avoid:** `rewriteRelativeImportExtensions`, which does not rewrite `#src/…`.

**Consider otherwise:** a bundled app whose bundler already resolves `.js` can keep it.

### `subpath-imports`: Use `#src/…` instead of `paths`

**Do:** use `#src/…` through `imports` in `package.json` instead of `paths` in `tsconfig.json`, which Node.js ignores. Where it points depends on the output preset:

- **`check-only`:** `"#src/*": "./src/*"`.
- **`emit-js-and-declarations`:** `"#src/*": "./dist/*"`. TypeScript finds the source through `rootDir` and `outDir`. It also accepts `./src/*`, but the compiled code then fails, because `src/` contains no `.js` files.
- **`emit-declarations`:** two manifests, because the emitted declarations keep their `#src/…` imports, and the nearest `package.json` resolves them.

With two manifests, `package.json` always points to source files:

```json
{
  "exports": { ".": { "types": "./types/dist/index.d.ts", "default": "./src/index.ts" } },
  "imports": { "#src/*": "./src/*", "#test/*": "./tests/*" }
}
```

`types/package.json` is checked in and always points to declarations. The `.tsx` entry is only for packages with `.tsx` files:

```json
{
  "type": "module",
  "imports": {
    "#src/*.ts": "./dist/*.d.ts",
    "#src/*.tsx": "./dist/*.d.ts"
  }
}
```

Keep `types/package.json` outside `types/dist/`, because clearing the output would delete it. `types/dist/` is git-ignored, and a build cache must store `types/dist/**`.

**Avoid:**

- A single manifest with `emit-declarations`:
  - If it points to the source, packages that import this one check its source with their own options. They can then report errors that this package doesn't have, and an export without an explicit type becomes `any` if its type is inferred from something that doesn't resolve there.
  - If it points types to the declarations, an old declaration hides the error in source and tests after a file is deleted.
- `#/…` with `Node20`: TypeScript rejects it (TS2307), even though newer Node.js versions run it.

**Consider otherwise:** `#/…` for code that uses only `Preserve`, if its bundler supports it.

### `nextjs`: Point Next.js to the build config

**Do:** set `typescript.tsconfigPath` to `tsconfig.build.json` in the Next.js config. Otherwise `next build` checks the `tsconfig.json` that only lists references, and misses type errors. In `tsconfig.build.json`:

- Keep at least one `extends`, such as the presets. Next.js rewrites a config without one.
- Set `jsx` to `react-jsx`, which Next.js requires.
- Include `next-env.d.ts`, `.next/types/**/*.ts` and `.next/dev/types/**/*.ts` next to the source. Next.js adds them only to a config it rewrites.
- With `emit-declarations`, for example because tests import the app's files, set `"rootDir": "."`. The generated files are outside `src/` (TS6059). In `types/package.json`, the declarations are then under `./dist/src/`.

**Avoid:** `typescript.ignoreBuildErrors: true`, even if the build script runs `tsc` first. Next.js generates its route types during `next build`, so an earlier `tsc` can miss errors such as an invalid export in a page.

### `cloudflare-workers`: Use the generated Worker types

**Do:** generate the types with `wrangler types`, and list the generated file in `types`, such as `["./worker-configuration.d.ts"]`. They match the Worker's compatibility date, flags and bindings, which the package `@cloudflare/workers-types` cannot know. Generate them again after each change to the Wrangler config; `wrangler types --check` finds outdated ones.

- With the `nodejs_compat` flag, also install `@types/node` and list `node`, because the generated types do not contain the Node.js APIs.
- Set `lib` without the DOM, such as `["ES2022"]`. Otherwise `document` type-checks, although Workers do not have it.
- Extend `bundler`, and `check-only` or `emit-declarations`. Wrangler bundles the source itself, so JavaScript from `tsc` would be unused.

**Consider otherwise:** `@cloudflare/workers-types` for a shared package that has no Wrangler config of its own to generate types from.
