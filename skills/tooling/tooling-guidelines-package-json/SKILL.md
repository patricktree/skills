---
name: tooling-guidelines-package-json
description: "package.json guidelines. Use when creating a package, changing what a package exports, publishes or depends on, moving code or dependencies between packages, or applying or updating these guidelines."
metadata:
  version: "1.0.0"
---

# Tooling guidelines: package.json

Recommendations for the `package.json` files of projects that use Node.js 24 or newer and pnpm 12, not rules: a repository may skip or adapt any of them.

<!-- generated-steps:start -->

## Which case applies

Compare `metadata.version` above (the installed version) with `applied` in the root state file, `.agents/skill-state/tooling-guidelines-package-json.md`. The first row that fits wins:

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

<!-- Decisions of this repository about the skill tooling-guidelines-package-json. If the skill is no longer installed, delete this file and the package files at the same relative path. -->

# Decisions about tooling-guidelines-package-json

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

Some advice depends on whether a package is published to a registry, public or internal. Signs of a published package are a release workflow, `publishConfig`, or a version of it in the registry that comes from this repository. Ask the user if it stays unclear.

Three kinds of `package.json` files are special:

- **Apps for a store**, such as VS Code extensions: they count as unpublished, but their packaging tool reads fields such as `name`, `version` and `files`. What the tool needs wins over these guidelines.
- **Files without a `name`**, such as one that only sets `type` and `imports` for a folder: they are not packages, and only `module-type` applies.
- **Packages that belong to another repository**, such as those in a Git submodule: leave them alone.

### `private`: Mark unpublished packages as private

**Do:** set `"private": true` in every package that is not published, including the root of a monorepo. npm and pnpm then refuse to publish it. Without it, one wrong command can make internal code public.

### `package-name`: Give workspace packages a scope

**Do:** name every package in a monorepo with a scope, such as `@acme/web-app`. Use the scope the repository already has. If there is none, ask the user, and suggest one they own on npm. The root package needs no scope, because nothing depends on it.

Many plain names, such as `web-app`, also exist on npm. If a dependency on such a package lacks `workspace:`, pnpm installs the stranger's package without a warning. With a scope the user owns, the install fails instead.

When renaming a package, also change its name in imports, dependencies, `--filter` arguments, CI and configuration files.

**Consider otherwise:** keep the name of a package that is already published. For its users, a new name is a different package.

### `package-version`: Leave out unused versions

**Do:** leave out `version` in unpublished packages. `workspace:*` works without it, and a version that nothing reads only goes stale.

**Consider otherwise:** keep it if something reads it, such as a release tool, or a program that prints the version from this field.

### `module-type`: Always set `type`

**Do:** set `"type": "module"` in every package with JavaScript or TypeScript files. In a package whose `.js` or `.ts` files are CommonJS, set `"type": "commonjs"` instead. Without the field, Node.js has to guess: it prints a warning for an ES module that it runs directly, and parses the file twice. TypeScript treats the files as CommonJS with `"module": "Node20"`, and can reject their `import` and `export` (TS1295).

After adding `"module"` to an existing package, check its `.js` configuration files too. Those with `require` or `module.exports` need the ending `.cjs` or a rewrite.

### `exports-field`: List all entry points in `exports`

**Do:** list the entry points of every package in `exports`. Node.js, TypeScript and bundlers then reject imports of all other files, so that the package can change them freely.

```json
{ "exports": { ".": "./dist/index.js" } }
```

The path is an example: point to the file that runs, which can also be a source file such as `./src/index.ts`. Keep existing conditions such as `types`. Before adding the field, search the repository for imports of the package's files, because each one not listed breaks.

In packages that offer nothing to import, such as most apps, set `"exports": {}`. Otherwise other packages in the workspace can import their internal files. An `exports` that lists only `./package.json` blocks them just as well and can stay. The root of a monorepo needs no `exports`, because nothing depends on it.

**Avoid:** entries that block paths, such as `"./*": null`, unless a pattern in `exports` would otherwise allow them. Every path that is not listed is already blocked.

**Consider otherwise:** in a published package without `exports`, adding it breaks users who import other files. List every path they may use, including `./package.json`, or wait for the next major version.

### `single-entry-point`: Export production code only through `.`

**Do:** make `.` the only entry point for production code, usually an `index` file that re-exports what other packages may use. Everything the package offers is then visible in one place, and callers need not know its files. Use other entry points, such as `./testing` or `./vite`, for what production code does not import: test helpers, build configuration and assets. Packages that contain only tests or development tools can have any entry points.

**Consider otherwise:** add a subpath for production code if some callers cannot or should not load everything behind `.`. Examples are schemas for the browser next to code that runs only on the server, and a published package with an optional part that needs a large dependency. In a published package, keep existing subpaths until a major version.

### `published-files`: List the contents of published packages

**Do:** in published packages, list what users need in `files`. Everything else stays out, such as tests and `.env` files. `package.json`, the README and the license are always included, but other legal files such as `NOTICE` are not.

```json
{ "files": ["dist", "src", "!dist/.tsbuildinfo"] }
```

The entries are examples. `src` is there for source maps and declaration maps that point to it: ship both the maps and `src`, or neither, unless the maps contain the source code. Exclude the build info file if the build writes it into a listed folder. Check the result with `pnpm pack --dry-run`, after a build.

In unpublished packages, leave `files` out. `pnpm deploy` and injected workspace packages follow it too, so an outdated list drops files without an error, and the program fails only when it starts.

**Consider otherwise:** keep `files` in an unpublished package if it deliberately limits what `pnpm deploy` or another packaging tool copies. Check the result with that tool, because not all of them read patterns the same way: `vsce`, for example, can pack nearly everything if the list contains a pattern with `!`. Without such a pattern, it leaves out `node_modules`, so list `node_modules/**` too if the extension needs its dependencies at runtime.

### `engines-node`: Tell users which Node.js versions work

**Do:** in published packages that run in Node.js, set `engines.node` to the versions the package supports, for example `">=24"`. Package managers then warn users with an older version, or refuse the install if it is configured strictly. Go by the oldest version the CI tests and by what the dependencies support, or for a plugin by the Node.js version of the oldest supported host program. If that does not settle it, ask the user. Raising the minimum later is a breaking change.

Leave it out in unpublished packages. The repository sets its own Node.js version elsewhere, such as in `devEngines.runtime` or `.nvmrc`, and a second copy can contradict it.

**Consider otherwise:** keep it in an unpublished package if the hosting platform reads it. Vercel, for example, lets it override the version in the project settings.

### `dependency-groups`: Separate production from development

**Do:** put what the package needs in production in `dependencies`, and everything else, such as test, build and lint tools, in `devDependencies`. `pnpm deploy --prod` and `pnpm install --prod` leave out `devDependencies`, so a wrong entry there fails only in production. Where nobody installs without `devDependencies`, such as in the root, in end-to-end tests and often in bundled apps, the groups only tell readers what is used where. Sort new entries correctly there, but existing ones need no change.

For published packages, users get only `dependencies`:

- A package whose types appear in the published declarations also belongs there, such as `@types/react`, or in `peerDependencies`. Otherwise users get an error, or with `skipLibCheck` silently `any`.
- A package that the build bundles into the output belongs in `devDependencies`, because users would otherwise install it a second time. This does not hold if the declarations still import its types.

**Consider otherwise:** keep types in `devDependencies` if the program that loads the package provides the module, such as `vscode`, and every user already has the types.

### `shared-instances`: Let the app provide libraries that must exist only once

**Do:** some libraries break when they are loaded twice, because each copy keeps its own state. Examples are React, and libraries that are set up once for the whole app. In a package that other packages import, list them in both groups:

```json
{
  "peerDependencies": { "react": "^19.0.0" },
  "devDependencies": { "react": "^19.2.0" }
}
```

- The peer entry makes the app provide the library, so that both use the same one. Its range covers every version the package supports.
- The dev entry is for the package's own tests and type checks. In a workspace, the package also needs it when an app uses it: pnpm links the package's folder, and Node.js looks for the library from there, not from the app.
- For the same reason, use the same version in the dev entry as in the apps of the workspace, for example through a pnpm catalog. With different versions, the app loads the library twice.

**Consider otherwise:** a plain entry in `dependencies` also works in an unpublished package, as long as the whole workspace resolves the library to one copy. `pnpm why -r <library>` shows the versions. pnpm can also install one version several times, if its own peer dependencies differ.

### `undeclared-dependencies`: Declare each dependency where it is imported

**Do:** declare every imported package in the `package.json` of the package that imports it. In the root of a monorepo, keep only what the root itself uses, such as the formatter, and command-line tools that people or scripts in other packages call. Packages can import root dependencies without declaring them, even with pnpm's strict `node_modules`. The code then breaks when the root drops the dependency, when the package is deployed alone, or for users of a published package.

To find missing entries, run this in the root:

```sh
pnpm dlx knip --strict --include unlisted
```

Check each finding before changing anything. Without `--strict`, [Knip](https://knip.dev) accepts dependencies that only the root declares. With it, Knip also reports imports that `devDependencies` cover, for example in stories and build configuration, and modules that the host program provides, such as `vscode`. Those are fine.

Knip does not reliably find root dependencies that nothing uses. Go through them one by one and search for their use, including in scripts, configuration files and CI. Remove unused ones together with their patches and other settings. Ask first if one could have a purpose you cannot check, such as a workaround for another platform.
