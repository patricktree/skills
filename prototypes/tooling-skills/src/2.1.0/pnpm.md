---
name: tooling-guidelines-pnpm
description: "pnpm guidelines: version pinning, pnpm-workspace.yaml settings, build scripts and catalogs. Use when setting up pnpm, changing its configuration or replacing npx, or when applying or updating these guidelines."
metadata:
  version: "2.1.0"
---

# Tooling guidelines: pnpm

Recommendations for pnpm 12, not rules: a repository may skip or adapt any of them.

{{steps}}

## Guidelines

These rely on pnpm's defaults for `strictDepBuilds` and `blockExoticSubdeps`, so neither is set.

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

**Do:** set these in `pnpm-workspace.yaml`. A version published with weaker evidence than earlier ones can be a sign of a stolen account. After 90 days, such an attack would likely be known; some went unnoticed for more than 30.

```yaml
trustPolicy: no-downgrade
trustPolicyIgnoreAfter: 129600 # 90 days, in minutes
```

**Consider otherwise:** if it blocks legitimate updates too often.

### `build-scripts`: Allow build scripts only when needed

**Do:** in `allowBuilds`, set a package to `false` unless something the repository uses breaks without its build script. A build script runs foreign code on every machine that installs.

### `version-catalogs`: Share related versions through named catalogs

**Do:** in a monorepo, use named catalogs in `pnpm-workspace.yaml` for related dependencies that several packages use, such as React and its types, so that they are updated together. For example:

```yaml
catalogs:
  react:
    react: ^19.3.0
    "@types/react": ^19.3.0
```

### `release-age`: Wait three days before installing a new version

**Do:** set `minimumReleaseAge: 4320` (in minutes) in `pnpm-workspace.yaml`. Most malicious versions are found and removed within days. Setting it also makes the limit strict.
