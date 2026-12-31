---
name: tooling-guidelines-typescript
description: "TypeScript guidelines: tsconfig presets, compiler options, module settings, project references, build models and import specifiers. Use when setting up TypeScript, changing a tsconfig or how TypeScript is built, or when applying or updating these guidelines."
metadata:
  version: "1.0.0"
---

# Tooling guidelines: TypeScript

Recommendations for TypeScript 7.1, not rules: a repository may skip or adapt any of them.

## Which case applies

Compare `metadata.version` above (the installed version) with `applied` in the root state file, `.agents/skill-state/tooling-guidelines-typescript.md`.

| Situation | Do |
| --- | --- |
| You are here for another task, such as adding a dependency or changing a setting | [Everyday work](#everyday-work) |
| Installed is older than `applied` | Use none of the guidelines and leave the state file alone. Tell the person to update the skill. Continue with work that does not need the guidelines. If that work deviates from what the repository applied, say that the deviation is not recorded yet. |
| No state file | [First use](#first-use) |
| Installed has a newer major version than `applied` | [Major update](#major-update) |
| Same major version | Change nothing, not even `applied`, unless the person asks for a [full check](#full-check). |

Check the "older than `applied`" row first, also for everyday work.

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
2. Make the changes. Create the root state file with the installed version as `applied`, and the recorded decisions.
3. [Finish](#finish).

## Full check

1. [Compare with all guidelines](#compare-with-all-guidelines), then ask.
2. Make the agreed changes, also to recorded decisions. Leave `applied` as it is.
3. [Finish](#finish).

## Major update

Aim for the combined result; do not replay each version. Steps 1 to 3 only read; edit nothing before the person has answered.

1. In [`CHANGELOG.md`](CHANGELOG.md), read the major changes after `applied`, oldest first. Collect ID changes, cleanups and required steps.
2. [Compare with all guidelines](#compare-with-all-guidelines), not only those with entries, reading recorded decisions under their new IDs.
3. Ask.
4. Update the state files: remove quoted recommendations, carry over decisions on renamed, split and merged guidelines, and delete those on removed guidelines and those the advice now matches.
5. Run the required steps, in version order.
6. Make the changes, and do the cleanups that still apply and do not contradict the current guidelines.
7. Set `applied` to the installed version, then [finish](#finish).

## Compare with all guidelines

Go through every guideline and compare settings, not text. Also look for the repository's own checks and comments that give a reason for a setting. Change nothing here yet; to try something out, use a temporary copy. Done when each guideline and each recorded decision has an outcome. The first row that fits wins:

| What you find | What to do |
| --- | --- |
| The repository agrees, or the guideline does not apply | Nothing |
| A recorded decision explains the difference | Test its reason where possible. Keep the decision if the reason holds, otherwise ask |
| A check or comment in the repository gives a reason of its own for the difference | Test its reason where possible, then ask |
| The setting is missing, or the changelog shows it is the old advice | Change it |
| The setting has another value, or the repository does it another way | Ask: follow the guideline, or record a decision with a reason? |

Ask all questions together, each with your recommendation.

In files with other content, such as `package.json`, change only the settings a guideline names, and keep other content, comments and order. If the repository already has a place for a kind of file, use it instead of the default path.

## Finish

1. Run the repository's own checks. If one fails only because it enforces the old advice, change or remove it and say so. If it has a reason of its own, or the reason is unclear, treat that as a deviation and ask. Never weaken a check just to make it pass.
2. After a first use, full check or major update, look for [improvements](#improvements) among the recorded decisions.
3. Summarise for the pull request: what changed, and which decisions were added, kept, changed or deleted. The skill update, the changes and `applied` belong in one pull request.

## Everyday work

- Read the root state file and that of the affected package before following a guideline, so that you do not undo a deliberate deviation.
- Change only what the task needs, and leave `applied` as it is.
- If the task makes the repository deviate from a guideline, record the decision in the same change.
- If the installed major version is newer than `applied`, mention it, but do not start the update.
- If you deviated from a guideline or added something for this tool that the skill does not mention, check for an [improvement](#improvements).

## Improvements

A difference is an improvement if **its reason would also hold in other repositories that use this tool**. Propose it to the person. Do not bring up differences with a purely local reason. Do not propose a decision again that has an `Upstream:` line; you may still question it for this repository.

1. Search the issues of `patricktree/skills`. If an open one matches, offer a comment there. Otherwise draft a new issue, and link a closed one that matches.
2. Draft the text and show it exactly as it would be published. Write it as if this repository were private: no names of repositories, companies, packages or people, no internal paths or links, no copied code. Include only the skill, its version and the guideline ID (or "not covered yet"); the proposed difference, showing only the tool's own settings; the reason in general terms; and how it was checked.
3. Publish only after the person agrees. Without a working `gh`, give them the text.
4. Record the issue link, or `declined`, as `Upstream:` in the decision.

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
