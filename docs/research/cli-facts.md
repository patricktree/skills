# What the skills CLI supports for versions and updates

Research for [issue 3](https://github.com/patricktree/skills/issues/3), done on 2026-12-31. It reports facts and their consequences; the decisions belong to later tickets.

## Summary

- **Pinning works:** a skill can be installed at a tag, a branch or a full commit SHA. `skills update` then stays on that ref: a fixed tag or SHA never moves to a newer version, a branch does.
- **Updates compare content, not versions:** the CLI hashes the files of the skill. It never reads, shows or compares `metadata.version` for a skill from a Git repository.
- **The lock records the commit that was cloned:** `commit` in `skills-lock.json` is the head of the cloned ref, not the last commit that touched the skill and not a version. An update overwrites it.
- **Old files can be fetched:** `skills use <repo>#<sha> --skill <name>` writes a skill as of any commit to a temporary directory. The recorded `applied` version alone does not name a commit, so something has to map one to the other.
- **State outside the skill directory is safe:** files in `.agents/skill-state/` survived every command tested. Inside the skill directory, extra files and local edits are deleted without a prompt.
- **There is no standard for versions:** the Agent Skills specification only shows `metadata.version` as an example. `gh skill` uses Git tags and releases, and Claude Code plugins have a real `version` field.

## How this was tested

The current release is `skills` 1.13.1, published on 2026-12-29 ([npm](https://www.npmjs.com/package/skills/v/1.13.1), [release](https://github.com/vercel-labs/skills/releases/tag/v1.13.1)). Source links below point to its commit, `d39719a`.

The experiments ran `pnpm dlx skills@1.13.1` on macOS with Git 2.54.0, `CI=1`, `DISABLE_TELEMETRY=1` and a temporary home directory, always at project level. "Fixture" means a small local Git repository with two skills, reached through an `https://….git` URL that Git's `insteadOf` setting mapped to the local path. "Real repository" means [`mattpocock/skills`](https://github.com/mattpocock/skills) on GitHub. For [`patricktree/agent-stuff`](https://github.com/patricktree/agent-stuff), only `add --list` was run.

## Installing one skill at a tag, branch or commit

It is supported, and one skill can be selected with `--skill`. The ref is stored as `ref` in `skills-lock.json`, next to the resolved `commit`.

| Source syntax | Result |
| --- | --- |
| `owner/repo@v1.3.0` | Ref. Only version-like tags with at least one dot, or a full SHA, count ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/sources/parser.ts#L385-L390)); tested on the real repository |
| `owner/repo@v2` or `owner/repo@some-name` | Skill name, not a ref (same source) |
| `<repo>.git#<ref>` | Ref: tag, branch or full SHA, also with a slash such as `demo/v1.0.0`; tested on the fixture |
| `owner/repo#<ref>@<skill>` | Ref and skill in one argument; tested on the real repository |
| `https://github.com/owner/repo/tree/<ref>` | Ref; tested on the real repository |
| Short SHA (`#b8155139b9`) | Fails: `Remote branch b8155139b9 not found` (fixture) |

**Tags that contain `@` need care.** After `#`, an `@` separates the ref from the skill name ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/sources/parser.ts#L338-L363)). For a tag named `demo@1.0.0`:

- `#demo@1.0.0` failed, because the CLI looked for a ref called `demo`. `#demo%401.0.0` worked (fixture).
- `mattpocock/skills@mattpocock-skills@1.0.0 --skill tdd` **silently installed the default branch**, without a `ref` in the lock. Without `--skill` it failed with `No matching skills found` (real repository).
- A tag such as `demo/v1.0.0` worked unescaped after `#`.

There is no version range and no "latest release". Without a ref, the CLI clones the default branch ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/sources/git.ts#L1028)). Both are requested in the open [versioning RFC](https://github.com/vercel-labs/skills/issues/11).

### What `skills update` does afterwards

It checks the recorded `ref` again and never looks for a newer tag ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/commands/update/update.ts#L2347-L2351)). Tested on the fixture, after the default branch had moved to 2.0.0:

| Installed at | `skills update` |
| --- | --- |
| No ref | Installs the newest content of the default branch |
| Tag or full SHA | "All project skills are up to date", although 2.0.0 exists |
| Branch | Follows the branch |
| Tag that was moved | Installs the new content of the tag |
| Tag that was deleted | Fails with exit code 1; files and lock stay as they were |

To move a pinned skill, run `skills add` with the new ref, or edit `ref` in the lock and run `skills update`. `skills add` without a ref removes the pin. All three worked on the fixture.

**Consequence:** a consumer pinned to a version tag gets no signal from the CLI that a new version exists. An unpinned consumer gets every change on the default branch, released or not.

## How an update is detected, and which commit is recorded

For project skills, the CLI works in two steps:

1. If every locked skill of that source and ref has the same `commit`, the files on disk match their hashes, and `git ls-remote` still reports that commit, nothing is fetched ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/commands/update/update.ts#L2149-L2191)).
2. Otherwise it clones the ref and hashes the skill's files. The skill counts as changed when its hash differs from `computedHash` or its path in the repository moved ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/commands/update/update.ts#L1998-L2014)).

`computedHash` is a SHA-256 over the paths and contents of the skill's files; the [README](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/README.md#lock-file-content-hash) specifies it. Any content change therefore counts, including a typo fix, and with or without a version bump. A commit elsewhere in the repository does not count (both tested on the fixture).

`commit` is the head of the clone at the time of the write ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/commands/update/update.ts#L2546-L2547)). On the fixture and the real repository:

- It is **not** the last commit that changed the skill. In a repository with several skills it can be an unrelated commit.
- `skills update` advances it only when the skill's content changed. After an unrelated upstream commit it stayed the same.
- `skills add` rewrites it each time, even when the content is identical.
- For an annotated tag it is the commit the tag points to, not the tag object.

`skills install` restores exactly this commit, even when the branch has moved on ([README](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/README.md#lock-file-content-hash); confirmed on the fixture). It fails if the Git host no longer serves the commit.

`skills check` lists available updates without changing files, and exits with 1 if there are any. With `--json` it adds a GitHub compare link between the locked and the new commit ([docs](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/docs/commands.md#skills-check); confirmed on the real repository). That link covers the whole repository, not only the skill.

## Whether the CLI uses a version

**Not for skills from Git.** In the source, the only key of `SKILL.md` metadata that changes behaviour is `metadata.internal`, which hides a skill ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/skills/discovery.ts#L53-L56)). In the fixture, whose skills set `metadata.version`, no version appeared in the output of `add`, `list`, `list --json`, `check`, `check --json` or `update`, nor in the lock. The only use of a frontmatter version found is copying a top-level `version` through when `SKILL.md` is rewritten for the Eve agent ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/agents/definitions.ts#L230-L232)).

**For skills shipped in npm packages, it records the package version.** `skills sync` links skills from `node_modules` and stores the package's `version` in the lock. With a frozen lockfile, a different package version is an error: `demo comes from version 2.0.0, skills-lock.json has 1.4.0` (experiment with a hand-made package; [source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/lock/local.ts#L310-L328)). The package manager then controls the version, and `skills update` ignores these skills. The version belongs to the package, so skills only have separate versions if each has its own package.

**Consequence:** a version in `SKILL.md` or a changelog is only visible to agents and people reading the files. The comparison with `applied` has to be done by the skill's own instructions.

## Fetching a skill as it was at the last applied version

**It works once the commit or tag is known.** This was tested on the fixture and on the real repository with a full SHA:

```bash
pnpm dlx skills use "mattpocock/skills#558baad362af1352fb24c7998d758ba15ed8d581" --skill tdd
```

The command installs nothing. It copies the skill to a temporary directory that stays on disk, and prints that path together with `SKILL.md` ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/commands/use.ts#L216-L248)). The output starts with "You are being given a Skill to execute for the user's next request", so an agent that only wants to compare versions should be told to ignore that line.

**The missing piece is the way from a version to a commit.** Three routes exist:

| Route | Works when | Limit |
| --- | --- | --- |
| A tag for each skill version | The publisher tags every release | The tag name must be derivable from skill and version |
| `commit` in an older revision of the consumer's `skills-lock.json` | The lock is tracked in Git | `skills update` overwrites the current value, so the old one is only in the Git history; it says what was installed, not what was applied |
| The consumer's own Git history of the skill directory | The installed files are committed, not ignored | Needs the consumer's revision in which that version was applied |

The first two depend on the publishing repository keeping its history: for an unknown SHA, the restore failed with `not our ref` (fixture).

A changelog shipped inside the skill needs none of this, because the update installs it along with the new files.

## Which files are copied, and the risk to local files

The whole skill directory is copied, including hidden files, nested directories, `README.md`, `CHANGELOG.md`, `node_modules` and executable bits (fixture). The exceptions are:

- **`metadata.json`**, `.git`, `__pycache__` and `__pypackages__` are skipped at every level, without a message ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/skills/hash.ts#L8-L18)). They are also left out of the hash, so changing only `metadata.json` upstream does not count as an update (fixture).
- Symbolic links are replaced by the files they point to. Broken links and links that leave the repository are skipped with a warning ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/agents/installer.ts#L524-L589)).

**Consequence:** a skill must not keep its version or other data in a file called `metadata.json`.

### What can be lost

The CLI deletes the target directory and copies the new files into it ([source](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/src/agents/installer.ts#L191-L200)). This is not atomic: there is no backup if copying fails halfway. Tested on the fixture:

- `skills update` deleted an extra file and a local edit without a prompt when upstream had changed. When upstream had not changed, both stayed.
- `skills add` and `skills install` deleted an extra file even though upstream had not changed.
- With `-y`, `skills add` also replaced **a handwritten skill of the same name** that was not in the lock. It replaced a real `.claude/skills/<name>` directory with a link to `.agents/skills/<name>`.
- `skills check` and `skills list` report local changes beforehand, as `has local changes` and `modified`.

If a skill disappears upstream, `skills update` keeps the local copy when it cannot ask. With `--prune` it removes the copy, but only if it is unmodified ([docs](https://github.com/vercel-labs/skills/blob/d39719a60cc463f507bec94c362b15b2bdd08a4e/docs/commands.md#skills-update); confirmed on the fixture). A skill moved to another folder under the same name was followed.

### What is safe

Files at `.agents/skill-state/demo.md` and `packages/a/.agents/skill-state/demo.md` survived `add`, `install --force`, `update`, `sync`, `migrate --all`, `remove` and `remove --all`. Other directories and files next to the skill in `.agents/skills/` survived an update. `remove` leaves the state file behind, so a removed skill keeps an orphaned state file.

## Other installers and the specification

### Agent Skills specification

The [specification](https://agentskills.io/specification) defines no version, update or lock. `metadata` is a free map from strings to strings, and `version: "1.0"` appears only as an example. It recommends reasonably unique key names. A top-level `version` field is not part of the format.

Contributors have said that `metadata` is ["just informational"](https://github.com/agentskills/agentskills/issues/46#issuecomment-3739512592) for versions, and that versions fit better [in the distribution mechanism](https://github.com/agentskills/agentskills/issues/46#issuecomment-3802150790). An open [proposal](https://github.com/agentskills/agentskills/issues/727) from 2026-12-21 would define `metadata.version` as dotted numbers. It is not accepted.

**Consequence:** a quoted string such as `metadata.version: "1.0.0"` fits the specification today and that proposal.

### GitHub CLI

`gh skill` was tested with `gh` 2.106.1 on the real repository. It differs from the skills CLI in ways that matter here:

- **Default version:** it installs the repository's latest GitHub release, and the default branch only if there is none ([manual](https://cli.github.com/manual/gh_skill_install), [source](https://github.com/cli/cli/blob/9171e63e7e6028db976bd064d9f65ce62c93d2ff/internal/skills/discovery/discovery.go#L370-L393)). The release is looked up for the whole repository, not per skill.
- **Pinning:** `--pin <tag or SHA>` is respected, and `gh skill update` skips pinned skills with a notice.
- **Tracking:** it writes `github-ref`, `github-tree-sha` and similar keys into the `metadata` of the installed `SKILL.md`, and keeps other keys ([source](https://github.com/cli/cli/blob/9171e63e7e6028db976bd064d9f65ce62c93d2ff/internal/skills/frontmatter/frontmatter.go#L72-L104)). It wrote no `skills-lock.json`.
- **Detection:** it compares the Git tree SHA of the skill's directory, not a version ([manual](https://cli.github.com/manual/gh_skill_update)).
- **Local files:** an update deleted an extra file in the skill directory, as the [source](https://github.com/cli/cli/blob/9171e63e7e6028db976bd064d9f65ce62c93d2ff/pkg/cmd/skills/update/update.go#L459-L470) says it should. The manual says that `--force` does not remove extra files; that flag was not tested.

**Consequence:** if this repository publishes GitHub releases per skill, a `gh skill` user gets every skill as of whichever release GitHub calls the latest. Without releases, they get the default branch, like users of the skills CLI.

### Claude Code plugins

A plugin has a `version` in its manifest. If it is set, users stay on the installed copy until the string changes, however many commits follow. If it is not set, the commit SHA serves as the version ([docs](https://code.claude.com/docs/en/plugins/loading#versions-and-updates)). This version belongs to the plugin, not to a skill in it. For a standalone skill, Claude Code [does not act on `metadata`](https://code.claude.com/docs/en/skills).

### Well-known discovery

The [discovery draft 0.2.0](https://github.com/cloudflare/agent-skills-discovery-rfc), for skills served from a website, identifies each skill by a SHA-256 `digest`. It removed the earlier `version` field for the index in favour of `$schema`, and defines no version per skill.

## Open points

- **Not tested:** global installs, Windows, GitLab, private repositories, and `gh skill update --force`.
- **Moving target:** the CLI had seven npm releases in December 2026 ([npm](https://www.npmjs.com/package/skills?activeTab=versions)). Its behaviour should be checked again before the spec relies on details. For example, a [comment from October](https://github.com/vercel-labs/skills/issues/11) reports that `owner/repo@v1.3.1` installed the default branch in 1.7.2; in 1.13.1, the same source recorded the commit of the tag.
- **How long GitHub serves commits that no branch or tag reaches** was not established. It matters only if history is rewritten or a locked branch commit is dropped.
