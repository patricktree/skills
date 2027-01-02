---
name: tooling-guidelines-turborepo
description: "Turborepo guidelines. Use when setting up or configuring Turborepo, adding or changing a task in turbo.json or a package script that Turborepo runs, debugging a wrong cache hit or an unexpected cache miss, or applying or updating these guidelines."
metadata:
  version: "1.0.0"
---

# Tooling guidelines: Turborepo

Recommendations for Turborepo 2.11 in a monorepo, not rules: a repository may skip or adapt any of them.

<!-- generated-steps:start -->

## Which case applies

Compare `metadata.version` above (the installed version) with `applied` in the root state file, `.agents/skill-state/tooling-guidelines-turborepo.md`. The first row that fits wins:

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

<!-- Decisions of this repository about the skill tooling-guidelines-turborepo. If the skill is no longer installed, delete this file and the package files at the same relative path. -->

# Decisions about tooling-guidelines-turborepo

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

The examples show the root `turbo.json` unless they name another file. Put a task that only one package needs, or a setting that only applies there, into that package's own `turbo.json`. An array there replaces the inherited one, unless it starts with `"$TURBO_EXTENDS$"`. The examples use the task names from `task-names`; if the repository skips that guideline, use its own names.

A wrong cache hit is worse than a miss, because an old success then hides a failure. To check a change to `inputs`, `env` or `dependsOn`, compare the task's `hash` in `turbo run <task> --filter=<package> --dry=json` before and after changing what should count.

### `task-names`: Prefix the tasks Turborepo runs

**Do:** in each package, name the scripts that Turborepo runs `turbo:<name>`, and let the plain name start Turborepo:

```json
{ "scripts": { "build": "turbo run turbo:build", "turbo:build": "tsc --build" } }
```

In the package's folder, `pnpm run build` then builds only this package and what it depends on, and uses the cache. The root script is also `turbo run turbo:build`, and builds everything.

When renaming existing tasks, also change `turbo.json`, CI, documentation and every script that calls the old name.

**Avoid:** `"build": "turbo run build"` in a package. The script starts itself again and again.

**Consider otherwise:** keep plain names if nobody runs Turborepo through the scripts of a single package. They save a second script for each task.

### `clean-task`: Remove old output before every build, also on a cache hit

**Do:** give each package that caches output folders an uncached task that deletes them, and let the task that writes them depend on it.

```json
{
  "tasks": {
    "turbo:clean": { "cache": false, "inputs": ["package.json"] },
    "turbo:build": { "dependsOn": ["turbo:clean", "^turbo:build"], "outputs": ["types/dist/**"] }
  }
}
```

In the package's `package.json`:

```json
{ "scripts": { "turbo:clean": "del-cli types/dist", "turbo:build": "tsc --build" } }
```

On a cache hit, Turborepo skips the package's script and restores the cached files, but leaves all others in place. The declaration of a deleted source file then hides the error in code that still imports it, and a deployment can contain files of earlier builds. The clean task always runs, and the cache then restores the current files.

- **Inputs:** keep `"inputs": ["package.json"]`. Otherwise every changed file in the package, even one the build ignores, changes the hash of the clean task, and with it that of the build.
- **What to delete:** exactly what the `outputs` of the tasks that depend on it contain, including a `.tsbuildinfo` file for this output. Nothing else would come back from the cache. An existing `clean` script that deletes more, such as caches or reports, stays separate.
- **Build script:** remove a step that only deletes the same output, because the clean task has already done it.
- **Same package:** a task that reads its own package's output, such as a test that runs `dist/`, must depend on the build. Otherwise it can run while the output is missing.
- **Not needed** for a single output file with a fixed name, which each run overwrites.

**Avoid:**

- Cleaning only in the build script, which a cache hit skips.
- Cleaning only in the root scripts. A direct `turbo run` and `turbo watch` bypass them. The build of a dependent package can then wrongly pass, and this success is cached, so it stays even after the old output is gone.
- `futureFlags.watchUsingTaskInputs`. With it, the old output stays after a source file is deleted during `turbo watch`.
- Two builds at the same time in one checkout. One can delete files the other is reading.

**Consider otherwise:** if starting one more process per package takes too long, delete the output in the root scripts, and run Turborepo only through them.

### `outside-inputs`: Count files outside the package

**Do:** make everything a task reads part of its hash. By default, that is only the package's own files that Git does not ignore, and the hashes of the tasks it depends on. Anything else can change while an old success is replayed.

- **Files elsewhere in the repository,** such as a page in `docs/` that a test checks: add them with `$TURBO_ROOT$`.
- **Files that Git ignores,** such as `.env.local`: name them in `inputs`.
- **Shared config packages,** such as TypeScript or lint presets: list them as dev dependencies, and let every task that uses them depend on `^turbo:build`. The dev dependency alone does not change the hash. The config package needs no build script for this.
- **Tests that read the whole repository,** such as a check of every `package.json`: set `"cache": false`.

In the package's `turbo.json`:

```json
{
  "extends": ["//"],
  "tasks": {
    "turbo:test": {
      "inputs": ["$TURBO_EXTENDS$", "$TURBO_ROOT$/docs/schema.md", ".env.local"]
    }
  }
}
```

`$TURBO_EXTENDS$` adds to the inherited `inputs`. If the task inherits none, write `$TURBO_DEFAULT$` instead, or the package's own files no longer count.

**Avoid:** `globalDependencies` for a file that only some tasks read. A change to it reruns every task.

### `environment-variables`: Hash `CI` and other variables that change a result

**Do:** list each variable that can change a task's result in its `env`. Check `CI` in particular: Vitest and many Playwright configs reject `it.only` and `test.only` only when it is set.

```json
{ "tasks": { "turbo:test": { "env": ["CI"] } } }
```

Turborepo hides most undeclared variables from tasks, so a missing one is usually noticed. But it passes some through without hashing them, among them `CI`, `TZ`, `NODE_OPTIONS`, `GITHUB_*` and `VERCEL_*`. A local success with `it.only` is then replayed in CI.

Put variables that cannot change the result, such as the path of an SDK or a debug switch, into `passThroughEnv`. They then reach the task without causing cache misses.

### `toolchain-key`: Hash the version of installed tools

**Do:** if the result of a cached task depends on a tool outside the lockfile, such as a Docker image, Xcode or the Android SDK, let an uncached task write its version to a file that Git ignores. Hash this file with `"mode": "jit"`, which means right before the task runs:

```json
{
  "tasks": {
    "turbo:e2e:toolchain": { "cache": false },
    "turbo:e2e": {
      "dependsOn": ["^turbo:build", "turbo:e2e:toolchain"],
      "inputs": ["$TURBO_DEFAULT$", { "mode": "jit", "globs": [".toolchain/versions.json"] }]
    }
  }
}
```

Turborepo knows nothing about these tools, and would otherwise replay a success from before an update. Let the toolchain task fail if it cannot read a version, so that no success is cached under an unknown one.

**Avoid:**

- Listing the file as a normal input. It is then hashed before the toolchain task has written it, so the first run after an update still replays the old success.
- `turbo run --only` for such a task, because it skips the toolchain task.

**Consider otherwise:** set `"cache": false` if the task is fast or rarely runs twice with the same inputs.

### `fix-tasks`: Do not cache tasks that change source files

**Do:** set `"cache": false` for tasks that change the files they read, such as `lint:fix` or a formatter.

```json
{ "tasks": { "turbo:lint:fix": { "cache": false } } }
```

On a cache hit, only the files in `outputs` are fixed. With `"outputs": ["src/**"]`, for example, a problem in `vitest.config.ts` stays, although the task succeeds.

### `cached-outputs`: Keep secrets and local paths out of the cache

**Do:** exclude these from `outputs`, because the cache stores them and restores them elsewhere. All Git worktrees of a repository share the local cache, and a remote cache shares it between machines.

- **Files with secrets.** Some build tools copy them into the output. The Cloudflare Vite plugin, for example, writes `.dev.vars` into `dist/`: exclude it with `"!dist/**/.dev.vars"`.
- **Files with absolute paths,** such as test reports and traces. In another checkout, they point to the wrong files.

### `markdown-inputs`: Do not rebuild for documentation

**Do:** exclude the Markdown files at the top of each package from tasks that do not read them, which usually means build, lint and test. A change to a README then causes no cache miss.

```json
{ "tasks": { "turbo:build": { "inputs": ["$TURBO_DEFAULT$", "!*.md"] } } }
```

**Avoid:** `"!**/*.md"`, which also excludes Markdown that the code reads, such as the content of a website.

### `boundaries`: Check imports between packages

**Do:** run `turbo boundaries` together with the repository's other checks. It reports imports of packages that are missing in `package.json`, and of files in other packages. Turborepo takes the order and the hashes from `package.json`, so it does not know about such an import: the build order can be wrong, and a change to the imported file can go unnoticed.

Add the missing dependency, or import through the other package's `exports`. For a deliberate exception, put `// @boundaries-ignore <reason>` above the import. The command is still experimental, so it can change in a minor version.

### `cache-size`: Limit the local cache

**Do:** set a limit, because by default the local cache grows forever. At the start of each run, Turborepo then deletes the oldest entries above it.

```json
{ "cacheMaxSize": "10GB" }
```

10 GB is a starting point. Choose more if the entries of a few days do not fit.

### `update-notifier`: Turn off the update notice

**Do:** set `"noUpdateNotifier": true`. The repository chooses its version in `package.json`, so the notice is noise.
