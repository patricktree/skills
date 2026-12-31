# Start a new tooling skill

A new tooling skill goes through the four steps in [`SKILL.md`](SKILL.md), with these differences.

## Step 1: Review the tooling history once

Practices for a tool without a skill are not collected anywhere; they are only in the Git history of the maintainer's repositories.

1. Ask the user which repositories to review.
2. In each one, go through the current configuration of the tool and every commit that changed it. Note each practice with its reason, and where repositories disagree.
3. Check each practice as in step 1 of `SKILL.md`. Drop those with a purely local reason, and settings that only repeat the tool's default.
4. Propose the list of guidelines, with an ID, the advice and the reason for each. Give your recommendation where repositories disagree.

Done when every repository on the list is reviewed, each practice found is either in the proposal or dropped with a reason, and the user has agreed to the list.

## Step 2: Write the skill

Create `skills/tooling/tooling-guidelines-<tool>/` with only `SKILL.md` and `CHANGELOG.md`. `SKILL.md` has this order, because the checks read everything after `## Guidelines` as guidelines:

1. The frontmatter with `name`, `description` and `metadata.version`. The version is a quoted string and appears nowhere else.
2. A short introduction with the supported version of the tool.
3. The two markers, which `pnpm generate` fills with the shared steps:

   ```md
   <!-- generated-steps:start -->
   <!-- generated-steps:end -->
   ```

4. `## Guidelines` with all guidelines.

The skill must work on its own, without another tooling skill installed. If it takes over a setting from another tooling skill, that skill gets a new major version in the same pull request.

Let an agent complete a first use in a copy of a real repository, including that repository's own checks. Fix what it stumbles over in the skill, and repeat with a fresh copy and a fresh agent.

Done when every guideline from the agreed list is in the skill, and a first use finishes without a problem that the skill causes.

## Step 3: Version 1.0.0

The version is `1.0.0`, and its changelog entry only says that it is the first version. `pnpm generate` also adds the skill to the marketplace.

Done when step 3 of `SKILL.md` is done and the marketplace lists the skill.

## Step 4: README

Add the skill to the README in the same pull request, wherever it lists the tooling skills.

Done when step 4 of `SKILL.md` is done and the README names the skill in each of those places.
