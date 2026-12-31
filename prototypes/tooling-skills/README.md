# PROTOTYPE: drafts of the tooling skills

Throwaway drafts for [Try applying and updating both skills in a real repository](https://github.com/patricktree/skills/issues/13), which holds the result. Do not install them and do not merge this branch.

- `src/1.0.0`: the drafts as tested first.
- `src/2.0.0` and `src/2.1.0`: invented changes to test updates. They are not real advice.
- `src/revised`: 1.0.0 with what the test changed. `skills/tooling/` contains this version, so use it as the starting point for the real skills.
- `results/`: what agents changed in throwaway copies of `patricktree/patricktree-homepage`, without lockfiles and skill files. The person's answers were invented for the test.

`node prototypes/tooling-skills/gen.mjs <folder in src>`, run from the root of the repository, writes that version to `skills/tooling/` and `.claude-plugin/marketplace.json`.
