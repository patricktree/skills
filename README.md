# skills

Agent skills with opinionated defaults for setting up and maintaining TypeScript projects: pnpm, TypeScript, Turborepo, Vitest, Playwright and more.

> [!NOTE]
> This repository is just getting started and has no skills yet. The first one will be `tooling-guidelines-typescript`.

## Guidelines, not rules

Each `tooling-guidelines-<tool>` skill recommends what to do, what to avoid and why. A project may depart from any guideline, and it records that decision with its reason.

## Versions and updates

Every skill is standalone and has its own semantic version and changelog. A new major version means that projects using the skill may have something to change; minor and patch versions need no action.

A project keeps track of what it has applied in files it owns and commits:

- `.agents/skill-state/<skill>.md` in the repository root holds the last applied version and the decisions for the whole repository.
- `.agents/skill-state/<skill>.md` inside a package holds the decisions for that package only, so they disappear together with the package.

After a major update, an agent works through the changelog entries since the applied version, proposes the changes and rechecks the recorded decisions.

## License

[MIT](LICENSE)
