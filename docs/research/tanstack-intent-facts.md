# What TanStack Intent offers for the tooling skills

Research for [issue 14](https://github.com/patricktree/skills/issues/14), done on 2026-12-31. It reports facts and how well each part fits; the decisions belong to later tickets.

## Summary

- **What it is:** a CLI for library maintainers to ship Agent Skills inside npm packages, and for projects to discover and load them. It is at version 0.5.7 and labelled alpha.
- **One version per npm package:** Intent shows the package's version and ignores `metadata.version`. Separate versions per skill need one package per skill. A package that holds only skills works.
- **No update signal:** a new version arrives through the package manager. Intent does not say that a skill changed, or that the repository must act. It has no "last applied" version and no changelog support.
- **Its best idea for us is the maintainer review:** it hashes a skill together with its declared sources, flags the skill when either changes, and accepts "checked, no change needed" with a reason. It ran on a repository laid out like ours, but it cannot watch sources outside the repository.
- **No feedback channel:** a feature that sent agent feedback to the author as GitHub issues was removed in June 2026 as unused.
- **It can run next to our design:** it wrote to `package.json`, `AGENTS.md`, agent hook settings and `.intent/`, and never touched `.agents/skill-state/`.

| Topic | Assessment |
| --- | --- |
| Shipping skills as npm packages | Could adopt, as an additional route; the npm package matters, Intent itself is optional |
| Consumer commands (`install`, `list`, `load`, hooks) | Does not fit |
| Telling a repository to act on an update | Nothing to adopt |
| `maintainer review` | Borrow the idea; could adopt for sources kept in this repository |
| `maintainer stale` | Does not fit |
| `maintainer validate` | Could adopt in part; it enforces a 500-line limit |
| Feedback to the author | Borrow the idea from the removed feature |
| State in the consuming repository | Does not fit as a replacement; can coexist |

"Could adopt" means that it works technically, not that it is recommended.

## How this was examined

The current release is `@tanstack/intent` 0.5.7, published on 2026-12-04 ([npm](https://www.npmjs.com/package/@tanstack/intent/v/0.5.7)). Source and documentation links point to its commit, `ecfcc5a`. The [website](https://tanstack.com/intent/latest) renders the documentation from `main`, which was three fixes ahead at `9347a87`; they concern `list` and `load` in workspaces, hooks and how skill text is cleaned, not the findings here.

Statements are marked by their evidence:

- **Documented:** in Intent's documentation.
- **Source:** read in the code at `ecfcc5a`.
- **Tested:** run with 0.5.7 on macOS, Node.js 24.18.0, pnpm 12.31.0 and `CI=1`, in throwaway projects with a temporary home directory. The skill packages were small local fixtures unless a real package is named.

## What it is, how mature it is, and who it is for

The documentation calls it "a CLI for shipping and consuming Agent Skills as package artifacts" ([documented](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/overview.md)). Its authors are library maintainers. Its consumers are projects that install those libraries, so that an agent gets guidance matching the installed version.

- **Alpha:** the [project page](https://tanstack.com/intent/latest) carries that label. The first npm release was on 2026-03-03. Since then, commands have been renamed or removed, for example `scaffold` and `maintainer adopt` in 0.5 ([announcement](https://tanstack.com/blog/intent-0.5-skills-you-can-maintain)).
- **Active:** the repository was last pushed to on 2026-12-30 and had 370 stars. Two people wrote most of the commits ([contributors](https://github.com/TanStack/intent/graphs/contributors)).
- **Used:** npm counted 2.36 million downloads from 2026-12-01 to 2026-12-30 ([npm API](https://api.npmjs.org/downloads/point/2026-12-01:2026-12-30/@tanstack/intent)). Automated runs are included, so this is not a number of users. An npm search for the `tanstack-intent` keyword found 897 packages, among them `@reduxjs/toolkit`, `@trpc/server` and `@apollo/client` ([search](https://www.npmjs.com/search?q=keywords:tanstack-intent)).
- **JavaScript only:** a maintainer called other languages "definitely possible", but they are not supported ([discussion](https://github.com/TanStack/intent/discussions/107)).

## Packaging, versions, releases and discovery

### An npm package is required

Consumers get skills only from installed or workspace packages. A `git:` source is reserved in the configuration but rejected ([documented](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/concepts/configuration.md#source-entries); tested). Skills in the project's own `skills/` or `.agents/skills/` directory were not listed either (tested from the root of a project).

A package needs a `skills/` directory, a name, and a `repository` field or an explicit `intent` block ([source](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/packages/intent/src/discovery/register.ts#L184-L231)). Without `repository`, the fixture was skipped with a warning. The npm registry itself is not needed: a tarball and a Git dependency such as `git+file://…#tooling-guidelines-pnpm/v1.0.0` both worked (tested).

The `tanstack-intent` keyword matters only for the [public registry](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/registry.md#how-discovery-works), which searches npm for it. Local discovery does not check the keyword (source and tested).

### Skills that belong to no library work

Nothing requires the package to contain code. A package with only `skills/`, a changelog and a config file was discovered and loaded (tested). Published examples exist: [`@capgo/capgo-skills`](https://www.npmjs.com/package/@capgo/capgo-skills/v/1.2.1) holds 56 skills, and [`@arcjet/skills`](https://www.npmjs.com/package/@arcjet/skills/v/1.17.0) holds five. Intent listed both (tested).

### The version is the package's version

`list` and `load --json` report the `version` from `package.json`. A fixture with package version 1.4.0 and `metadata.version: "9.9.9"` was reported as 1.4.0, without a warning. The other value was only visible in the loaded text (tested).

- **Several skills in one package share one version.** A tag for one skill, used as a Git dependency, still installs the whole package; `intent.skills` can then limit what the agent sees (tested).
- **`metadata.library_version` is something else:** it says which version of the library the guidance describes. A release step can set it with `maintainer validate --set-version` ([documented](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/cli/intent-validate.md#set-the-library-version)).
- **Releasing is left to the author.** The documentation refers to "the library's normal release process" ([documented](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/registry.md#4-publish)). Intent itself uses Changesets, and its repository has both `@tanstack/intent@0.5.7` and `v0.5.7` as [tags](https://github.com/TanStack/intent/tags).

### Other distribution routes

`maintainer setup --distribution repo` generates plugin manifests for Claude Code and Cursor, and prints commands for `npx skills add` and `gh skill add`. The generated commands [pin no revision](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/cli/intent-maintainer.md#releases-and-updates), and consumers manage updates through the installer they chose (documented). For users of the skills CLI, Intent therefore adds nothing to versions or updates.

**Assessment: could adopt npm packages as an additional route.** One package per skill would give each skill a real version that package managers understand. Tools other than Intent can read such packages too: `skills sync` and pnpm's skill linking, both covered in earlier research. The price is a `package.json` for each skill and a publishing step. A single package for all skills does not fit the decision that each skill has its own version.

## Installing and updating in a consuming repository

### Setup

`intent install` asks which packages may supply skills, stores the answer in `package.json` under `intent.skills`, and writes a block into `AGENTS.md`. The block tells agents to run `intent list` and `intent load` before substantial edits (tested). It does not copy skills into `.agents/skills/`.

- **The first run needs a terminal.** Without saved permissions, a non-interactive run failed with exit code 1 and changed nothing. With permissions in `package.json`, it worked (tested).
- **The CLI must be installed in the project.** The generated block used `pnpm exec intent` (tested). The [documentation](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/cli/intent-install.md#default-output) says that it uses `@tanstack/intent@latest`, which 0.5.7 does not do ([source](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/packages/intent/src/shared/command-runner.ts#L6-L19)).
- **Hooks are optional.** `intent hooks install` gives the agent a skill catalog at session start. The documentation says that it also blocks edits until the agent has run `list` or `load`, but in the [source](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/packages/intent/src/hooks/install.ts#L159-L174) the start of a session already counts as `list`. The hooks support Claude Code, Codex and, at user level, GitHub Copilot CLI ([documented](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/cli/intent-hooks.md#hook-support)).

`load` prints `SKILL.md` only. It rewrites relative links to paths under `node_modules`, so an agent can still open a changelog or config file beside it (tested).

### Updates

Skills change when the dependency is updated: "Update the library through your project's dependency-update workflow" ([documented](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/getting-started/quick-start-consumers.md#4-keep-skills-up-to-date)). Intent has no update command.

**Nothing tells the repository that a skill changed or that it must act.** The documentation says that Intent "does not yet track or notify you about those changes" ([documented](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/concepts/trust-model.md#explicit-sources)). After an update from 1.0.0 to 2.0.0, `list` showed the new number, `install` reported no changes, and `stale` said "All skills up-to-date" (tested). Changing the installed text without a new version was not reported either (tested). A design for reviewing changed content is [open](https://github.com/TanStack/intent/issues/235).

A user asked for [changelogs inside skills](https://github.com/TanStack/intent/discussions/216), so that agents can clean up workarounds after an update. A maintainer liked the idea but worried that a changelog would fill the agent's context, and suggested an "upgrade" skill instead. No such feature was found.

One library ships its upgrade steps that way: `@tanstack/react-table` 9.3.8 has a `migrate-v8-to-v9` skill with a list of things to audit, details loaded only when needed, and steps to verify the result ([file](https://unpkg.com/@tanstack/react-table@9.3.8/skills/migrate-v8-to-v9/SKILL.md)). It covers one major step, not a chain of versions.

**Assessment: the consumer side does not fit.** It adds a dependency and an extra loading step to a skill that agents can already load themselves, and it does not answer the question that `applied` and the changelog answer. The audit, change and verify structure of that migration skill is an idea to borrow for changelog entries.

## Detecting outdated skills

Intent has two separate checks, both meant for the author.

### `maintainer stale`: compares version numbers

It compares `metadata.library_version` with the version of **the package that contains the skill**, not with the tool named in `metadata.library` ([source](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/packages/intent/src/staleness/check.ts#L587-L606)). For us, that has these effects:

- A skill with `library: typescript` was compared with the version of our fixture package, not with TypeScript (tested).
- Without a `package.json`, as in this repository today, it looked up an npm package that happens to be called `unknown` and compared the skill with version 0.2.6 of it (tested; [source](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/packages/intent/src/staleness/check.ts#L170-L178)).
- It does not compare the contents of sources ([documented](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/cli/intent-stale.md#notes)). An [open pull request](https://github.com/TanStack/intent/pull/385) would base the check on the recorded review instead.

**Assessment: does not fit.** Our skills describe tools from other repositories.

### `maintainer review`: compares contents

A skill lists its evidence in a top-level `sources` array in the frontmatter. Intent hashes the skill's files and the matching source files. When a hash changes, the skill is pending until someone records an outcome with a reason and evidence ([documented](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/cli/intent-review.md)).

| Outcome | Meaning |
| --- | --- |
| `updated` | The guidance was corrected and checked |
| `no-change` | The guidance was checked and is still right |
| `out-of-scope` | The change does not concern the guidance |
| `unresolved` | Evidence or a decision is missing; stays pending |

The outcomes are stored in `.intent/review-state.json` in the author's repository. `--check` exits with an error while anything is pending, so it can run in CI.

Tested in a repository with `skills/tooling-guidelines-typescript/`, `skills/tooling-guidelines-pnpm/` and `docs/research/`, without a `package.json`:

- **It works on that layout.** Changing `docs/research/pnpm.md` flagged only the pnpm skill. After recording `no-change`, the check passed again.
- **Sources outside the repository fail.** `microsoft/TypeScript:src/…` and a URL to the TypeScript documentation both gave `Source belongs to an unverified repository`, and such an item cannot be recorded. The documentation says that external repositories [need manual review](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/cli/intent-review.md#source-mappings).
- **The full workflow needs more.** `maintainer setup` failed without a `package.json`. With one, it added three planning files, a CI workflow and a block in `AGENTS.md`.

`sources` belongs to the whole skill. With all guidelines in one `SKILL.md`, a changed source points to the skill, not to the guideline it concerns. Any edit to the skill's own files also reopens its review ([source](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/packages/intent/src/review/review.ts#L669-L727)).

`sources` is also not a field of the Agent Skills specification; Intent [accepts it in addition](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/cli/intent-validate.md#field-rules).

**Assessment: borrow the idea; adopting it is possible for sources in this repository.** The useful parts are naming the evidence for a piece of guidance, and recording "checked, still right" so that the same question does not come back. Intent cannot notice that TypeScript or pnpm released a new version or changed a default. Research files in this repository can serve as sources, but they change only when someone updates them.

### `maintainer validate`: checks the files

It checks the frontmatter, relative links, and TypeScript and JavaScript examples ([documented](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/cli/intent-validate.md)). It passed on the two fixture skills without a `package.json` (tested). Three limits matter here:

- **`SKILL.md` may have at most 500 lines.** A file with 512 lines failed (tested; [source](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/packages/intent/src/commands/validate.ts#L753-L760)).
- **JSON and YAML examples are not checked,** and most of our examples will be in those formats.
- **It does not know our rules,** such as unique guideline IDs or a changelog entry that matches the version.

**Assessment: could adopt in part,** for frontmatter and links.

## Feedback to the author

**Version 0.5.7 has none.** Until June 2026, Intent shipped a skill called `feedback-collection`. [Pull request 165](https://github.com/TanStack/intent/pull/165) removed it and described it as unused. It worked like this ([last version](https://github.com/TanStack/intent/blob/267630263126d318df06db6ec74345aef4fe5711%5E/packages/intent/meta/feedback-collection/SKILL.md)):

1. At the end of a session, the agent collected where a skill was silent, where it was wrong, and where a person had to correct it.
2. It asked the person up to four questions.
3. It searched for an existing issue, then commented there or opened a new one with `gh`.
4. For a private project, it removed project details and asked the person to confirm the text before sending it.

It was used at least on Intent's own skills, for example in [issue 32](https://github.com/TanStack/intent/issues/32). How often it was used elsewhere is unknown.

It reported problems with a skill. It did not compare a consumer's configuration with the skill, or port an improvement back. For [issue 12](https://github.com/patricktree/skills/issues/12), Intent therefore offers no ready answer.

**Assessment: borrow parts.** The privacy step matters most, because this repository is public and some consumers are private. That the feature was removed as unused is a warning about feedback that depends on an extra step at the end of a session.

## State in the consuming repository

| What | Where | Content |
| --- | --- | --- |
| Permissions | `package.json`, `intent.skills` and `intent.exclude` | Which packages and skills are allowed |
| Guidance | A marked block in `AGENTS.md` or a similar file | How to find and load skills |
| Hooks, optional | `.claude/settings.json`, `.codex/hooks.json`, `.intent/hooks/` | Session catalog and edit gate |

All three were observed in tests. None of them records an applied version, or a decision with its reason. `intent.exclude` works on whole skills, not on a single guideline.

**Our state files are not affected.** `.agents/skill-state/tooling-guidelines-demo.md` stayed the same through `install`, `hooks install` and a package update (tested). `.intent/` is [reserved for Intent](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/docs/cli/intent-review.md#saved-state), so our files should stay out of it.

**It works next to the skills CLI.** `skills sync` 1.13.1 linked the same package into `.agents/skills/` and stored version 2.0.0 in `skills-lock.json`, while `intent list` kept working (tested). This route differs from `skills add` in one way that matters: the installed skill is a link into `node_modules`, and `skills sync` added it to `.gitignore`. An update then shows up in Git only as a changed version and lock file, not as changed skill files.

### Recorded choices are being discussed

Two open pull requests would let a project answer a skill's questions once:

- [356](https://github.com/TanStack/intent/pull/356), a draft by a maintainer: a skill declares questions, choices and defaults in `options.json`. Intent uses the recorded answer, else one detected from the dependencies, else the default. Answers go into `package.json` under `intent.options`.
- [348](https://github.com/TanStack/intent/pull/348), by a contributor and meant as a basis for discussion: a script in the skill asks the questions and stores the answers.

Both resemble the `answered` entries in our state files. Neither describes a place for the reason or for a condition to check again, and neither is released.

**Assessment: does not fit as a replacement, but can coexist.** The order "recorded, detected, default" is an idea to borrow: ask a person only what the repository does not answer.

## What this means for earlier decisions

No finding contradicts the decisions in issues [2](https://github.com/patricktree/skills/issues/2), [3](https://github.com/patricktree/skills/issues/3) and [6](https://github.com/patricktree/skills/issues/6). These points touch them or open tickets:

- **Layout (issue 6):** keeping all guidelines in `SKILL.md` conflicts with `maintainer validate` once the file exceeds 500 lines.
- **Version (issue 6):** if a skill is also published to npm, `package.json` holds a second version that has to match `metadata.version`.
- **Tool version (issues 6 and 7):** `library_version` records which version of the tool the guidance was checked against. Our format has no place for that so far.
- **Changelog (issue 7):** Intent defines no entry format and does not say which skill changes are major. Its maintenance skill sorts source changes into [no impact, version bump only, content update and breaking change](https://github.com/TanStack/intent/blob/ecfcc5a541873c5b0dd95413967cf4ead8f4167c/packages/intent/meta/skill-staleness-check/SKILL.md#step-2--evaluate-each-candidate). That describes the effect on the skill, not on a repository that applied it.
- **Context size (issue 7):** the maintainer's concern about long changelogs also applies to a repository that is several major versions behind.
- **Release (issue 8):** separate versions through npm need one package per skill.
- **Config files (issue 9):** Intent leaves config files in the package. It has no way to copy them, or to merge them with local edits.

## Open points

- **Not tested:** publishing to npm, the registry on tanstack.com, the interactive setup, whether agents follow the `AGENTS.md` block or the hooks, the generated CI workflow, Windows, Yarn and Bun.
- **Unknown:** when the open pull requests will be released, and whether update notifications are planned beyond issue 235.
- **Moving target:** as an alpha, Intent should be checked again before the spec relies on its details.
