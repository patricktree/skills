# Tooling skills

Guidelines for the tooling of TypeScript projects, such as pnpm, Turborepo and TypeScript itself. This is one of the collections in [patricktree/skills](../../README.md).

Each skill covers one topic, such as a tool. They work independently of each other, so install only those you need.

- [`tooling-guidelines-pnpm`](tooling-guidelines-pnpm/SKILL.md): pinning pnpm and Node.js, peer dependencies, build scripts, trust policy and catalogs. For pnpm 12.
- [`tooling-guidelines-turborepo`](tooling-guidelines-turborepo/SKILL.md): task names, cache inputs and outputs, environment variables, old build output and imports between packages. For Turborepo 2.11.
- [`tooling-guidelines-typescript`](tooling-guidelines-typescript/SKILL.md): `tsconfig.json` files, type checking, project references, build output and import specifiers. For TypeScript 7.1.

They contain guidelines, not rules: each one says what to do and why, and your repository may skip or adapt any of them.

## Install

Run this in the root of your repository, select the skills you want, and choose the "Project" scope:

```sh
npx skills add patricktree/skills/skills/tooling
```

If your repository blocks npm, `npx` fails there. Use `pnpm dlx` instead, also for the other `npx` commands below:

```sh
pnpm dlx skills add patricktree/skills/skills/tooling
```

The [skills CLI](https://github.com/vercel-labs/skills) puts the skills into your repository. Commit them, so that everyone works with the same version. This is also the way to install them for Pi Roam.

For Claude Code and Codex, you can [install plugins](#plugins-for-claude-code-and-codex) instead.

## Apply

Ask your agent, for example: "Apply the skill tooling-guidelines-pnpm to this repository."

The agent compares your repository with all guidelines and asks about conflicts before it changes anything. It then records the result in files that you commit:

- `.agents/skill-state/<skill>.md` in the repository root holds the applied version and the decisions for the whole repository, such as a skipped guideline and the reason.
- The same path inside a package holds decisions for that package only.

Later, agents read these files and respect your decisions.

## Update

```sh
# See whether there are updates
npx skills check

# Update all installed skills, or only one
npx skills update
npx skills update tooling-guidelines-pnpm
```

`check` and `update` without a skill name cover all skills that the skills CLI installed in your repository, not only those from here.

Each skill has its own version and changelog. The version number tells you whether there is something to do:

- **Major:** your repository may need changes. Ask your agent to apply the update. It compares your repository with all current guidelines, not only the changed ones, and again asks first. Put the updated skill and the resulting changes into the same pull request.
- **Minor and patch:** nothing to do.

To get tooling skills that were added here later, repeat the `add` command.

Do not pin a skill to a Git tag: the CLI then never reports a new version. To hear about new versions, watch the [releases](https://github.com/patricktree/skills/releases) of this repository.

## Plugins for Claude Code and Codex

Each skill is also available as a plugin. Choose one route, not both:

- **The skills CLI** commits the skill to the repository, so everyone who works there has the same version.
- **A plugin** is installed on your machine, and the repository does not contain the skill. Everyone installs and updates it on their own, so versions can differ.

The files in `.agents/skill-state/` belong in the repository either way.

### Claude Code

```sh
# Install
claude plugin marketplace add patricktree/skills
claude plugin install tooling-guidelines-pnpm@patricktree

# Update: both commands are needed, the second one for each skill
claude plugin marketplace update patricktree
claude plugin update tooling-guidelines-pnpm@patricktree
```

Restart Claude Code after an update.

### Codex

```sh
# Install
codex plugin marketplace add patricktree/skills
codex plugin add tooling-guidelines-pnpm@patricktree

# Update all installed skills from here
codex plugin marketplace upgrade patricktree
```
