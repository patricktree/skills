# Start a new tooling skill

A new tooling skill goes through the four steps in [`SKILL.md`](SKILL.md), with these differences.

## Step 1: Collect what the repositories already do

Practices for a topic without a skill are not collected anywhere, so start from the maintainer's own repositories.

1. Ask the user which repositories to look at.
2. Compare how they currently handle the topic. Use the Git history where the reason for a setting is unclear, or where repositories disagree.
3. Check each practice as in step 1 of `SKILL.md`. Drop those with a purely local reason, and settings that only repeat a default.
4. Leave out decisions that another tooling skill already covers, even if they concern the same file.
5. Propose the list of guidelines, with an ID, the advice and the reason for each. Give your recommendation where repositories disagree.

Done when the user has agreed to the list.

## Step 2: Write the skill

Create `skills/tooling/tooling-guidelines-<topic>/` with only `SKILL.md` and `CHANGELOG.md`. `SKILL.md` has this order, because the checks read everything after `## Guidelines` as guidelines:

1. The frontmatter with `name`, `description` and `metadata.version`. The version is a quoted string and appears nowhere else.
2. A short introduction that says what the skill covers and what its advice depends on, such as the supported version of the tool. For `package.json`, that can be the Node.js versions that read it.
3. The two markers, which `pnpm generate` fills with the shared steps:

   ```md
   <!-- generated-steps:start -->
   <!-- generated-steps:end -->
   ```

4. `## Guidelines` with all guidelines.

The skill must work on its own, without another tooling skill installed. If it takes over a decision from another tooling skill, that skill gets a new major version in the same pull request.

Let an agent complete a first use in a copy of a real repository, including that repository's own checks. Fix what it stumbles over in the skill, and repeat with a fresh copy and a fresh agent.

Done when every guideline from the agreed list is in the skill, and a first use finishes without a problem that the skill causes.

## Step 3: Version 1.0.0

The version is `1.0.0`, and its changelog entry only says that it is the first version. `pnpm generate` also adds the skill to the marketplace.

Done when step 3 of `SKILL.md` is done and the marketplace lists the skill.

## Step 4: README

Add the skill to [the README of the tooling collection](../../../skills/tooling/README.md) in the same pull request, wherever it lists the tooling skills. The README in the root describes only the collections.

Done when step 4 of `SKILL.md` is done and the README names the skill in each of those places.
