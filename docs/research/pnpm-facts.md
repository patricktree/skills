# Facts behind the pnpm guidelines

Research for [Gather the facts behind the pnpm guidelines](https://github.com/patricktree/skills/issues/5), as of 2026-12-31. It reports facts and consequences and leaves the decisions to the maintainer.

## Summary

- The current major version is pnpm 12 (`latest` is 12.31.0). None of the seven settings in the `pnpm` skill is redundant in pnpm 12: each differs from its default.
- `dedupePeerDependents: false` is needed in pnpm 12 for strict peer checks, but pnpm 13 removes the setting. In a project that pins pnpm 13, it makes `pnpm install` fail. pnpm 12 gives no warning about the value `false`.
- Several supply-chain protections are already defaults: a release age of one day, failing on unreviewed build scripts, and blocking exotic transitive dependencies. The default release age is lenient. Setting `minimumReleaseAge` explicitly, even to the default value, makes it strict.
- `packageManager` alone pins and downloads pnpm. `engines.pnpm` adds only a check, which matters when the pin is ignored. `devEngines.packageManager` can replace `packageManager`, but Corepack before 0.36 does not accept a range there.
- `devEngines.runtime` with `"onFail": "download"` makes pnpm provide Node.js. npm treats `download` as an error, so even `npm view` fails in such a repository when the shell's Node.js does not match.
- Since 12.15, a config dependency can supply settings declaratively. It enforces values centrally. A repository cannot override a single value without taking over that setting, and it gets no reasoning or record of decisions.

## Method and versions

- Defaults come from the [pnpm docs](https://pnpm.io/settings/peer-dependencies), which currently describe 12.x, and were compared with [`settings.rs`](https://github.com/pnpm/pnpm/blob/v12.31.0/pnpm/crates/config/src/settings.rs) and [`defaults.rs`](https://github.com/pnpm/pnpm/blob/v12.31.0/pnpm/crates/config/src/defaults.rs) at the tag `v12.31.0`.
- Experiments ran on macOS arm64 in temporary directories with an empty home directory, using the native pnpm executables. Unless stated otherwise the version is 12.31.0. "pnpm 13" means [13.0.0-alpha.1](https://github.com/pnpm/pnpm/releases/tag/v13.0.0-alpha.1), published on 2026-12-30, so its behaviour can still change.
- The shell had Node.js 24.18.0, npm 11.16.0 and Corepack 0.35.0.
- The compared sources are the [`pnpm` skill](https://github.com/patricktree/agent-stuff/blob/34ce900976b2dce25328b0408ac2bdb590b1a9a0/skills/pnpm/SKILL.md) and cup's [`pnpm-workspace.yaml`](https://github.com/cup-audio/cup/blob/725582ad670ba361736f4c81d93932d2ee16f9f9/pnpm-workspace.yaml) and [`package.json`](https://github.com/cup-audio/cup/blob/725582ad670ba361736f4c81d93932d2ee16f9f9/package.json). cup pins pnpm 12.21.0.
- The `nodejs-package-json` skill contains no pnpm settings and refers to the `pnpm` skill for them.

## Which recommended settings are defaults, renamed or removed?

### Settings in both the skill and cup

| Setting | Value used | pnpm 12 default | pnpm 13 |
| --- | --- | --- | --- |
| [`engineStrict`](https://pnpm.io/settings/cli#enginestrict) | `true` | `false` | Kept |
| [`autoInstallPeers`](https://pnpm.io/settings/peer-dependencies#autoinstallpeers) | `false` | `true` | Kept |
| [`dedupePeerDependents`](https://pnpm.io/settings/peer-dependencies#dedupepeerdependents) | `false` | `true`, deprecated | [Removed, no replacement](https://pnpm.io/13.x/migration#settings-deprecated-in-pnpm-12-are-removed) |
| [`strictPeerDependencies`](https://pnpm.io/settings/peer-dependencies#strictpeerdependencies) | `true` | `false` | Kept |
| [`resolvePeersFromWorkspaceRoot`](https://pnpm.io/settings/peer-dependencies#resolvepeersfromworkspaceroot) | `false` | `true` | Kept |
| [`updateNotifier`](https://pnpm.io/settings/other#updatenotifier) | `false` | `true` | Kept |
| [`workspaceConcurrency`](https://pnpm.io/workspaces#workspaceconcurrency) | `0` | The smaller of 4 and the number of cores | Kept |

"Kept" means that pnpm 13.0.0-alpha.1 accepted the setting in an experiment with cup's settings. Only `dedupePeerDependents` was rejected.

### `engineStrict`

The skill's comment says that `engineStrict` enforces "specific Node.js and pnpm version". That is only partly true:

- An incompatible `engines.pnpm` of the project fails the install [regardless of `engineStrict`](https://pnpm.io/settings/cli#enginestrict). Experiment: `engines.pnpm: 12.30.0` without `engineStrict` failed with `ERR_PNPM_UNSUPPORTED_ENGINE`.
- For Node.js it checks `engines.node`, in the project and in its dependencies. Neither the skill's example nor cup's root `package.json` declares `engines.node`, so there it has an effect only through dependencies.
- Experiment: with `nodeVersion: 12.22.0` and `del-cli@8.0.1`, the install failed with `engineStrict: true` and only printed a notice without it.

### Peer dependency settings

In pnpm 12, a missing peer is reported reliably only when all four settings are combined. The experiment used a workspace in which project `a` depends on `react-dom` but not on its required peer `react`, while project `b` depends on `react`.

| Settings | Result |
| --- | --- |
| `strictPeerDependencies: true` alone | Passes, because pnpm installs the missing peer automatically |
| Plus `autoInstallPeers: false` and `resolvePeersFromWorkspaceRoot: false` | Passes in pnpm 12, because `a` gets `react` from `b`. `pnpm peers check` prints a declaration warning. |
| Plus `dedupePeerDependents: false` | Fails with `ERR_PNPM_PEER_DEP_ISSUES` |
| The second row in pnpm 13 | Fails with `ERR_PNPM_PEER_DEP_ISSUES`, without `dedupePeerDependents` |

- With `react` only in the workspace root, the install passed by default and failed with `resolvePeersFromWorkspaceRoot: false`.
- In pnpm 13 a project gets peers [only from its own dependencies or the workspace root](https://pnpm.io/13.x/migration#peers-come-only-from-the-project), so the behaviour that `dedupePeerDependents: false` asks for becomes the only one.
- pnpm 12 warns that `dedupePeerDependents: true` is deprecated, but [deliberately leaves out the value `false`](https://github.com/pnpm/pnpm/blob/v12.31.0/pnpm/crates/config/src/workspace_yaml/validation.rs). Both were confirmed by experiment.
- In pnpm 13, the setting fails the install with `ERR_PNPM_UNRECOGNIZED_WORKSPACE_SETTINGS` if the project pins the running version, and prints a warning otherwise. Both were confirmed by experiment.
- `strictPeerDependencies` checks only when pnpm resolves dependencies. An install from an up-to-date lockfile, the normal case in CI, [does not run the check](https://pnpm.io/settings/peer-dependencies#strictpeerdependencies). `pnpm peers check` does.

### `updateNotifier` and `workspaceConcurrency`

- The update check runs at most once a day on `pnpm install` and `pnpm add`, and is [skipped in CI](https://pnpm.io/settings/other#updatenotifier).
- `workspaceConcurrency: 0` [means the number of available cores](https://pnpm.io/cli/recursive#--workspace-concurrency), as the skill says. It affects tasks that pnpm runs across the workspace, not tasks scheduled by another runner such as Turborepo.

### Further settings that cup uses

- [`allowBuilds`](https://pnpm.io/settings/build#allowbuilds) is the current name in pnpm 12. It replaced `onlyBuiltDependencies`, `neverBuiltDependencies` and `ignoredBuiltDependencies` in pnpm 11. pnpm 13 still applies it but deprecates it [in favour of `permissions.<package>.build`](https://pnpm.io/13.x/migration#pnpm-saves-build-approvals-under-permissions). pnpm before 12.11 does not read `permissions`.
- `catalog`, `catalogs`, `packageExtensions`, `patchedDependencies` and `minimumReleaseAgeExclude` are current in pnpm 12. `packageExtensions`, `allowBuilds` and `minimumReleaseAgeExclude` were accepted by pnpm 13 in the experiment. The other three were not part of it.
- cup's `minimumReleaseAgeExclude` lists six package versions in four entries. Only `@cloudflare/unenv-preset@2.16.2` is still in its lockfile.

### Unknown settings

pnpm 12 turned the warning about unrecognized settings into [an error when the project pins a pnpm version that the running pnpm satisfies](https://pnpm.io/migration-v11#unrecognized-settings-fail). With the exact pin the skill recommends, a removed setting therefore breaks the install at the major update instead of being ignored.

## Which newer settings matter for a baseline?

### Supply-chain protections

| Setting | pnpm 12 default | Effect |
| --- | --- | --- |
| [`minimumReleaseAge`](https://pnpm.io/settings/dependency-resolution#minimumreleaseage) | `1440` (one day) | New versions are not picked until they are old enough |
| [`minimumReleaseAgeStrict`](https://pnpm.io/settings/dependency-resolution#minimumreleaseagestrict) | `true` only if `minimumReleaseAge` is set explicitly | Decides between failing and falling back to a version that is too new |
| [`minimumReleaseAgeExcludePrune`](https://pnpm.io/settings/dependency-resolution#minimumreleaseageexcludeprune) | `false` | Removes exclusions that the lockfile no longer uses |
| [`strictDepBuilds`](https://pnpm.io/settings/build#strictdepbuilds) | `true` | Fails the install if a dependency has an unreviewed build script |
| [`blockExoticSubdeps`](https://pnpm.io/settings/dependency-resolution#blockexoticsubdeps) | `true` | Blocks git and tarball URLs in transitive dependencies |
| [`trustPolicy`](https://pnpm.io/settings/dependency-resolution#trustpolicy) | `off` | `no-downgrade` rejects versions with weaker publishing evidence than earlier ones |
| [`trustLockfile`](https://pnpm.io/settings/dependency-resolution#trustlockfile) | `false` | The lockfile is checked against these policies |

- **Release age, lenient default.** Experiment: a dependency pinned to a version published 17 hours earlier was installed, and pnpm added that version to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`.
- **Release age, explicit.** With `minimumReleaseAge: 1440` written out, the same install failed with `ERR_PNPM_NO_MATURE_MATCHING_VERSION`.
- **Release age and the pnpm pin.** An exact `packageManager` pin on a pnpm version of the same age was downloaded and run in both cases, so the release age did not protect an exact pnpm pin.
- **Build scripts.** Experiment: an install with an unreviewed `esbuild` failed with `ERR_PNPM_IGNORED_BUILDS` without any configuration. An allowlist is therefore needed only for packages that have build scripts, and `false` entries record a refusal.
- **Trust policy on a real lockfile.** Experiment with pnpm 12.21.0 on a copy of cup's lockfile (1,358 entries): `trustPolicy: no-downgrade` rejected one entry, `undici-types@6.21.0`. With [`trustPolicyIgnoreAfter: 43200`](https://pnpm.io/settings/dependency-resolution#trustpolicyignoreafter) (30 days) all entries passed.
- **What pnpm itself uses.** [pnpm's own repository](https://github.com/pnpm/pnpm/blob/v12.31.0/.config/pnpm/policies.yaml) sets `minimumReleaseAge: 1440`, `trustPolicy: no-downgrade`, `trustPolicyIgnoreAfter: 10080`, and prunes both exclusion lists. It also excludes `undici-types@6.21.0`.
- **pnpm 13** adds the grouped forms [`agePolicy`](https://pnpm.io/13.x/settings/dependency-resolution#agepolicy) and a `trustPolicy` mapping. The flat names still work.

### Catalogs

- [`catalogMode`](https://pnpm.io/catalogs#catalogmode) defaults to `manual`. `strict` saves every added dependency to the default catalog and rejects a version outside an existing entry. `prefer` does the same but falls back to `package.json` with a warning.
- `catalogMode` controls only `pnpm add`. Experiment: with `strict`, a hand-written range in `package.json` that conflicts with the catalog installed without an error.
- With `strict`, adding a package that was not in the catalog created an entry, so even a dependency with one consumer lands there. No mode restricts the catalog to shared dependencies.
- With `manual`, `pnpm add` still wrote `catalog:` for a package that the catalog already lists.
- [`catalog.unused: prune`](https://pnpm.io/settings/other#catalogentries-and-catalogunused) removes unused entries. The default is `ignore`. The older `catalogPrune` and `cleanupUnusedCatalogs` are deprecated and removed in pnpm 13.

### Other defaults worth knowing

- [`verifyDepsBeforeRun`](https://pnpm.io/settings/build#verifydepsbeforerun) defaults to `install`: `pnpm run` first installs if `node_modules` is outdated.
- [`autoDedupe`](https://pnpm.io/settings/dependency-resolution#autodedupe) is `false` in pnpm 12 and `true` in pnpm 13.
- pnpm 13 changes further defaults that affect a baseline: [the global virtual store, the lockfile format, `addMissingPeerTypes` and `saveTypes`](https://pnpm.io/13.x/migration#behavior-changes).

## How do the version fields interact?

### What each field does in pnpm 12

| Field | Accepts | What pnpm does |
| --- | --- | --- |
| [`packageManager`](https://pnpm.io/package_json#packagemanager) | Exact version | Downloads and runs that version, as set by [`pmOnFail`](https://pnpm.io/settings/cli#pmonfail) (default `download`) |
| [`devEngines.packageManager`](https://pnpm.io/package_json#devenginespackagemanager) | Version or range | The same, and records the resolved version in `pnpm-lock.yaml` |
| [`engines.pnpm`](https://pnpm.io/package_json#engines) | Version or range | Checks only. A mismatch fails the install. |
| [`devEngines.runtime`](https://pnpm.io/package_json#devenginesruntime) | Version or range | With `"onFail": "download"`, installs Node.js, locks its version, and runs scripts with it |

### Experiments on the pnpm version

| Setup, run with pnpm 12.31.0 | Result |
| --- | --- |
| `packageManager: pnpm@12.30.0` | Switches to 12.30.0 and records it in the lockfile |
| The same with `pmOnFail: error` | Fails with `ERR_PNPM_BAD_PM_VERSION` |
| The same with `pmOnFail: ignore` and `engines.pnpm: 12.30.0` | Fails with `ERR_PNPM_UNSUPPORTED_ENGINE` |
| `packageManager` 12.30.0, `engines.pnpm` 12.31.0 | Switches to 12.30.0, then fails |
| `packageManager` 12.30.0, `devEngines.packageManager` 12.31.0 | Uses 12.31.0, without a message about the conflict |
| `devEngines.packageManager` 12.30.0 without `onFail` | Switches to 12.30.0, like `download` |
| `devEngines.packageManager: ^12.20.0` | Records 12.31.0. pnpm 12.21.0 then switches to 12.31.0. |

- `engines.pnpm` is redundant while `packageManager` is honoured. It catches a different pnpm version only when the switch is turned off.
- The duplicate does not have to drift: [`pnpm self-update`](https://pnpm.io/cli/self-update#in-a-project-that-pins-pnpm) updates `engines.pnpm` together with the pin [since 12.19.0](https://github.com/pnpm/pnpm/releases/tag/v12.19.0), confirmed by experiment. An update tool that edits only one field breaks the install.
- [`pnpm init`](https://pnpm.io/cli/init#--init-package-manager) writes both `devEngines.packageManager` and `packageManager`, and does so for Corepack.

### Other tools that read these fields

- **Corepack:** the pnpm docs say [not to use Corepack](https://pnpm.io/continuous-integration#installing-pnpm), and it is [not distributed with Node.js 25 and later](https://github.com/nodejs/corepack/blob/8dd7b42c562746e1b12ce73f771baab807b67375/README.md#default-installs). It resolves a range in `devEngines.packageManager` only [since 0.36.0](https://github.com/nodejs/corepack/releases/tag/v0.36.0). Experiment: Corepack 0.35.0, with only `^12.0.0` declared there, failed with "expected a semver version".
- **Turborepo:** needs one of the two fields, unless its check is disabled. Its docs recommend [`devEngines.packageManager` and call `packageManager` legacy](https://turborepo.com/docs/getting-started/add-to-existing-repository). Experiment with turbo 2.11.11: `^12.0.0` was accepted, while `>=12` was rejected because a range must stay within one major version.
- **GitHub Actions:** [`pnpm/setup`](https://github.com/pnpm/setup) reads the pnpm version [from either field](https://pnpm.io/continuous-integration#github-actions). `actions/setup-node` can read `devEngines.runtime` [from `package.json`](https://github.com/actions/setup-node/blob/ebcb37d84df9ac7f6d8499870d7b519060d3c7f1/docs/advanced-usage.md).

### Node.js

- Experiment: with `devEngines.runtime` set to `^26.0.0` and `"onFail": "download"`, `pnpm run` and `pnpm exec` used Node.js 26.15.1 while the shell had 24.18.0. This also applied to a workspace package without its own declaration.
- Without `onFail`, pnpm installed nothing and the script ran with 24.18.0, without a warning.
- `node` called directly in the shell keeps using the shell's version, unless [Node.js was installed globally with pnpm 12](https://pnpm.io/migration-v11#global-nodejs-follows-the-project).
- `engines.node` is a separate statement about compatibility. pnpm checks it [against the pinned runtime](https://pnpm.io/package_json#engines) when there is one. Experiment: `engines.node: ^24` with a `^26.0.0` runtime and `engineStrict` failed the install.
- The newest LTS version is [26.15.1](https://nodejs.org/dist/index.json). cup uses `^24.22.3`.

### npm fails on `"onFail": "download"`

npm [converts `download` to `error`](https://github.com/npm/npm-install-checks/blob/b3d48313b0513544d2a1e40dd328484a3ae3474b/lib/dev-engines.js). Experiment with npm 11.16.0:

- With a `devEngines.runtime` range that the shell's Node.js does not satisfy, `npm install` and `npm view` both failed with `EBADDEVENGINES`. With `warn` they printed a warning, and with `ignore` they passed.
- With `devEngines.packageManager` naming pnpm and `onFail: download`, both failed as well, whatever the version.
- With only `packageManager` and `engines.pnpm`, `npm install` succeeded.

The skill tells the agent to run `npm view pnpm version`. In a repository that already follows the skill, this fails whenever the shell's Node.js is out of range. It happened in cup during this research.

### Which fields are needed?

- To pin pnpm: one of `packageManager` and `devEngines.packageManager`. An exact `packageManager` is accepted by every tool covered here.
- To provide Node.js through pnpm: `devEngines.runtime` with `"onFail": "download"`.
- `engines.pnpm` is not needed for either. It is an extra check for setups that ignore the pin.

## What can pnpm share between repositories itself?

### Mechanisms

1. **Declarative settings from a config dependency**, [since 12.15.0](https://pnpm.io/config-includes#settings-from-config-dependencies). An npm package names a YAML file in `pnpm.config`. The repository lists the package in `configDependencies` and names each delegated setting in `include`.
2. **A plugin with an `updateConfig` hook.** A [config dependency named `pnpm-plugin-*`](https://pnpm.io/config-dependencies) loads its pnpmfile automatically and can change settings, including catalogs. This runs code.
3. **Shared files**, such as [patches](https://pnpm.io/config-dependencies#loading-patch-files) or hooks, referenced from `node_modules/.pnpm-config`.
4. **Agent skills in packages**, [since 12.11.0](https://pnpm.io/agent-skills). pnpm links the skills of an approved direct dependency into directories such as `.agents/skills`.

Config dependencies [must come from an npm registry](https://pnpm.io/config-dependencies), so the first three need a published package.

### Experiment with declarative settings

A test package was published to a local registry and delegated three settings:

- The values applied, and `pnpm config get` showed them.
- Setting a delegated value in the repository as well failed with `ERR_PNPM_DUPLICATE_SETTING`. To deviate, a repository must take the setting off the `include` list. But a package that defines a setting that is not delegated fails with `ERR_PNPM_SETTING_NOT_DELEGATED`.
- Together these rules mean that a repository cannot skip one setting of the package on its own. The package would have to stop defining it, or be split.
- A new package version that changed a value applied it on update without any change to `pnpm-workspace.yaml` settings. A new version that added a setting failed until the repository delegated it.
- `'*'` is not allowed for a config dependency.
- A package published minutes earlier was rejected with `ERR_PNPM_BAD_CONFIG_DEP` under the default release age. [`bootConfig.minimumReleaseAge: 0`](https://pnpm.io/config-includes#bootconfig) allowed it.
- Some settings [cannot be delegated](https://pnpm.io/config-includes#settings-from-config-dependencies), among them `packages`, `configDependencies` and `pnpmfile`. `package.json` fields such as `packageManager` and `devEngines` are not settings, so this mechanism does not cover them.

### Comparison with a skill that edits `pnpm-workspace.yaml`

| Aspect | Config dependency | Skill that edits the file |
| --- | --- | --- |
| Where values live | In the package, invisible in the repository's file | In the repository's file |
| Changing a value everywhere | Update one version number | An agent applies the changelog entry in each repository |
| Skipping or adapting one guideline | Not possible for a single setting without changing the package | Possible, and can be recorded as a decision |
| Reasoning | Only comments in the package | In the skill, and comments in the file |
| `package.json` fields | Not covered | Covered |
| Consistency over time | Enforced by pnpm whenever it loads its settings | Depends on a full check |
| Requirements | A published npm package and pnpm 12.15 or later | An agent |

The two do not exclude each other: a skill can also recommend a config dependency for values that should be enforced.

### Skills delivered by pnpm

- Experiment: a package with `skills/tooling-demo/SKILL.md` and the entry `permissions: { '<package>': { skills: true } }` was linked into `.agents/skills/tooling-demo`, and pnpm wrote a `.gitignore` there. The link points into `node_modules`, so the skill is not tracked in git and exists only after an install.
- The version would be fixed by `pnpm-lock.yaml` instead of `skills-lock.json`.
- [Git dependencies are supported](https://pnpm.io/agent-skills#approving-skills), and pnpm looks for skills in `skills/<name>/SKILL.md`, the planned layout of this repository. This was not tested, because `patricktree/skills` has no `skills/` directory yet.

## Open points

- pnpm 13 has no stable release or announced date that this research found. Its behaviour is taken from an alpha and its preview docs.
- Whether Renovate or Dependabot update `packageManager`, `engines.pnpm`, `devEngines` and config dependencies together was not researched.
- The peer dependency settings were tested with a minimal workspace, not with a full resolution of cup.
- `trustPolicy` was tested on one lockfile. How often it rejects legitimate updates over time is unknown.
- It was not established why cup's outdated `minimumReleaseAgeExclude` entries exist. pnpm can add such entries itself.
- Editor and Windows behaviour was not tested.
