---
name: tooling-guidelines-pnpm
description: "pnpm guidelines: version pinning, pnpm-workspace.yaml settings, build scripts and catalogs. Use when setting up pnpm, changing its configuration or replacing npx, or when applying or updating these guidelines."
metadata:
  version: "1.0.0"
---

# Tooling guidelines: pnpm

Recommendations for pnpm 12, not rules: a repository may skip or adapt any of them.

## Which case applies

Compare `metadata.version` above (the installed version) with `applied` in the root state file, `.agents/skill-state/tooling-guidelines-pnpm.md`.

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

<!-- Decisions of this repository about the skill tooling-guidelines-pnpm. If the skill is no longer installed, delete this file and the package files at the same relative path. -->

# Decisions about tooling-guidelines-pnpm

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

These rely on pnpm's defaults for `strictDepBuilds`, `blockExoticSubdeps` and the release age, so none of them is set.

### `pnpm-version`: Pin pnpm and block npm

**Do:** pin the exact version in `package.json`.

```json
{ "devEngines": { "packageManager": { "name": "pnpm", "version": "<exact version>", "onFail": "download" } } }
```

It pins pnpm and makes npm and npx fail in the repository. Take the newest 12.x from `pnpm view pnpm dist-tags.latest-12`; an existing pnpm 12 pin keeps its version.

Make sure the repository tells people and agents to use pnpm: in its agent instruction file (`AGENTS.md`, `CLAUDE.md`; create `AGENTS.md` if there is none), and in the README's setup instructions if it has any. An existing instruction that says the same is enough.

**Avoid:** also setting `packageManager` or `engines.pnpm`. They repeat the version, and `packageManager` alone does not block npm.

### `node-version`: Let pnpm provide Node.js

**Do:** pin a caret range on the newest LTS version in `package.json`. An existing pin stays if its line is still LTS.

```json
{ "devEngines": { "runtime": { "name": "node", "version": "^<version>", "onFail": "download" } } }
```

pnpm then installs that Node.js and runs scripts with it. Suggest once, but never run, `pnpm runtime set node lts -g` with pnpm's global bin directory before nvm's in `PATH`: plain `node` then follows the pin too.

### `one-off-commands`: Use `pnpm dlx` and `pnpm view`

**Do:** use `pnpm dlx` instead of `npx`, and `pnpm view` instead of `npm view`, because npm is blocked here.

### `peer-dependencies`: Handle peer dependencies strictly

**Do:** set all four in `pnpm-workspace.yaml`. Only together do they reliably report a missing peer in a workspace.

```yaml
autoInstallPeers: false
dedupePeerDependents: false
strictPeerDependencies: true
resolvePeersFromWorkspaceRoot: false
```

Correct a package's wrong peer declaration with `packageExtensions`.

**Avoid:** loosening these settings to silence one package.

### `dependency-engines`: Reject dependencies that do not support the Node.js version

**Do:** set `engineStrict: true` in `pnpm-workspace.yaml`.

### `trust-policy`: Refuse versions with weaker publishing evidence

**Do:** set these in `pnpm-workspace.yaml`. A version published with weaker evidence than earlier ones can be a sign of a stolen account. After 30 days, such an attack would likely be known.

```yaml
trustPolicy: no-downgrade
trustPolicyIgnoreAfter: 43200 # 30 days, in minutes
```

**Consider otherwise:** if it blocks legitimate updates too often.

### `build-scripts`: Allow build scripts only when needed

**Do:** in `allowBuilds`, set a package to `false` unless something the repository uses breaks without its build script. Remove entries for packages that have no build script or are no longer installed. A build script runs foreign code on every machine that installs.

### `catalogs`: Share related versions through named catalogs

**Do:** in a monorepo, use named catalogs in `pnpm-workspace.yaml` for related dependencies that several packages use, such as React and its types, so that they are updated together. An existing default catalog can stay next to them.

### `update-notifier`: Turn off the update notice

**Do:** set `updateNotifier: false` in `pnpm-workspace.yaml`. With a pinned pnpm, the notice is noise.
