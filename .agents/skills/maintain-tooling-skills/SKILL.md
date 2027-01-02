---
name: maintain-tooling-skills
description: Tooling skill changes in `skills/tooling/`, from the issue or idea to the pull request. Use when an issue or idea proposes a change to a guideline, when editing a tooling skill or the shared steps, or when starting a new tooling skill.
metadata:
  internal: true
---

# Maintain the tooling skills

Merging a pull request releases every new version in it, and a release is never changed afterwards. So each pull request is complete: the change, its version and its changelog entry. [`GLOSSARY.md`](../../../GLOSSARY.md) defines the terms used here.

This repository is public, including its issues and pull requests. If a change comes from work in a private repository, explain the problem so that it makes sense on its own, and never mention that repository's name, file paths, links or code.

Every change goes through the four steps below. Two kinds need more:

- **Shared steps**, the text between the `generated-steps` markers in each `SKILL.md`: also follow [Changing the shared steps](#changing-the-shared-steps).
- **A new tooling skill**: read [`NEW-TOOLING-SKILL.md`](NEW-TOOLING-SKILL.md) first. It says what differs in each step.

## 1. Check the claim

Start from the current `main` with all release tags (`git fetch --tags`), because versions are compared with the tags. Read the issue with its comments, if there is one, and the changelog of the skill.

1. Check every claim against primary sources, for the versions the skill's introduction names: the documentation, release notes and source code of the tools involved. Try out behaviour they leave open in a temporary project.
2. Decide whether the reason passes the glossary's test for an **improvement**.

Done when each claim has a source or a reproduced result, and you can say why the reason passes or fails the test. Tell the user your verdict and wait for their agreement, because the next step is a public answer or a change to the advice.

## 2. Change the guideline, or close the issue

**Rejected:** comment on the issue with the reason and its sources, close it as not planned, and stop here. An idea without an issue ends with your verdict.

**Accepted:** edit the guideline as the `writing-for-agents` skill describes, in the [format of a guideline](#format-of-a-guideline). Then search all of `skills/tooling/` for the ID and the settings you changed, and correct what no longer fits. Each decision belongs to one skill, and skills that touch the same field must not contradict each other: how pnpm is pinned in `package.json` belongs to the pnpm skill, which `exports` paths the declarations need to the TypeScript skill.

Done when every accepted point is in the text and nothing in the tooling skills contradicts it.

## 3. Version and changelog

1. Choose the level for each changed skill by [Major, minor or patch](#major-minor-or-patch). Several changes in one pull request share one version, and the highest level wins.
2. Raise `metadata.version` in the frontmatter, counted from the latest release tag.
3. Write the [changelog entry](#changelog-entry).
4. Run `pnpm generate`, commit, then run `pnpm validate`, which runs all checks of the CI and packs the releases from the last commit. Fix the source of each problem, and run `generate` again after every change to a frontmatter or the shared steps.

Done when `pnpm validate` passes and you have settled what it cannot judge: whether the level is right, and whether the entry tells an agent everything it needs in a repository it has never seen.

## 4. Open the pull request

Write the body with the `pr` skill. Add `Closes #<number>` if there is an issue, the sources from step 1, and for each skill the new version with the reason for its level.

Done when the pull request is open and its checks pass. Leave the merge to the user, because it is the release.

## Format of a guideline

Divide advice as the glossary defines a **guideline**, not by setting or file.

- The heading is ``### `<id>`: <Title>``. The ID is short and names the subject, not the advice, so that it survives a change of the advice. An ID that ever appeared in the changelog keeps its meaning forever; choose a different one for something new.
- `**Do:**` with its reasons is required. `**Avoid:**` and `**Consider otherwise:**`, both with reasons, and `**See also:**` appear only when they have something to say.
- Show settings in one of two ways:
  - **A few fields of a file** are the normal case, such as `exports` in `package.json`: "Do" names the file and shows only those fields, because the rest of the file belongs to the repository or to other skills.
  - **A complete file**, such as the shared preset `tsconfig.base.json`, is a code block with its whole content. Use it only if the file belongs entirely to the skill's topic, several configs reuse it, and the tool can extend it.
- Keep each reason or exception that could change what an agent does. Leave the history of rejected alternatives in the issue.

## Major, minor or patch

Test a change against the glossary's definition of a **major change**, as if the new version were applied from scratch. If it fits for any repository, the level is major, however small the change is.

| Change | Level |
| --- | --- |
| Guideline added, renamed, removed, split or merged | major |
| "Do" or "Avoid" advises something else, including a fix to a wrong setting | major |
| "Consider otherwise" added or changed so that a repository could decide differently | major |
| Existing state files must be converted | major |
| New tool version that changes the advice | major |
| Notable addition that needs no action, such as a new way to use the skill | minor |
| Anything else, such as a better reason for the same advice, clearer wording or a new title | patch |

When in doubt, choose major: an unnecessary comparison costs little, while a missed change stays unnoticed.

## Changelog entry

The new version goes on top. Use only the groups that have changes.

```md
## 2.0.0

### Major Changes

- **`<id>`: changed.** <What is different now>, because <reason>. Before, <the old advice>.

  - **Applies to:** repositories that <something the agent can check>.
  - **Clean up:** remove `<setting>` if it is present.
  - **Required step:** <conversion>.
  - **Verify:** `<command>` <expected result>.

### Patch Changes

- `<id>` explains more clearly why <reason>.
```

**Major changes** get one entry per affected guideline. The kind is `added`, `changed`, `removed`, `renamed`, `split` or `merged`. A change to the skill itself starts with a plain title in bold instead.

- The opening sentences summarise the difference; the full advice stays in the guideline. Quote the old advice exactly, except for an added guideline: agents replace a setting without asking only if the changelog shows that it is the old advice.
- For `renamed`, `split` and `merged`, name the old and the new IDs, so that agents can carry recorded decisions over. For `removed`, say whether to undo the setting.
- **Applies to** appears only if some repositories are unaffected.
- **Clean up** is required whenever something is dropped or replaced, if only to say that nothing needs cleaning up. Write it as a condition, so that it works from any older version.
- **Required step** is for the rare step that following the current `SKILL.md` cannot reproduce, such as converting a file.
- **Verify** appears only for a specific check. Agents run the repository's own checks anyway.

**Minor and patch changes** are plain sentences, which agents skip when updating.

**Published entries** stay as they are, even if a later version reverses them. Edit one only to fix a mistake in the entry itself. That is a patch, unless repositories may already have done something wrong because of it; then a new major version tells them how to repair it.

## Changing the shared steps

The source is [`templates/shared-steps.md`](../../../templates/shared-steps.md), where `{{skill}}` stands for the skill's name. `pnpm generate` writes it into every tooling skill, so the change releases all of them:

- In step 2, keep the guarantees in [section 3 of the spec](https://github.com/patricktree/skills/issues/21), or get the user's agreement to change one. The new steps must also work with state files that older versions wrote.
- In step 3, raise the version of **every** tooling skill and add the entry to each changelog. This change has the same level everywhere, but each skill counts from its own latest release.
