import { spawnSync } from "node:child_process";

import { toolingSkillsFolder } from "./tooling-skills.ts";
import { compareVersions, parseVersion } from "./version.ts";

export function releaseTag(skill: string, version: string): string {
  return `${skill}/v${version}`;
}

/** The released versions of a skill, highest first. */
export function readReleasedVersions(root: string, skill: string): string[] {
  return readVersions(root, skill);
}

/** Like `readReleasedVersions`, but only the releases that the current commit contains. */
export function readContainedVersions(root: string, skill: string): string[] {
  return readVersions(root, skill, "--merged=HEAD");
}

function readVersions(root: string, skill: string, ...filter: string[]): string[] {
  const prefix = tagRef(skill, "");
  return git(root, "for-each-ref", "--format=%(refname)", ...filter, `refs/tags/${skill}/`)
    .split("\n")
    .filter((ref) => ref.startsWith(prefix))
    .flatMap((ref) => {
      const text = ref.slice(prefix.length);
      const version = parseVersion(text);
      return version === undefined ? [] : [{ text, version }];
    })
    .toSorted((a, b) => compareVersions(b.version, a.version))
    .map(({ text }) => text);
}

/** The files in the skill's folder that differ from a release, whether or not they are committed. */
export function readChangedFiles(root: string, skill: string, version: string): string[] {
  const folder = `${toolingSkillsFolder}/${skill}`;
  const changed = git(
    root,
    "diff",
    "--name-only",
    "--no-renames",
    "-z",
    tagRef(skill, version),
    "--",
    folder,
  );
  const untracked = git(root, "ls-files", "--others", "--exclude-standard", "-z", "--", folder);
  const files = (changed + untracked).split("\0").filter((file) => file !== "");
  return [...new Set(files)].map((file) => file.slice(folder.length + 1)).toSorted();
}

export function readReleasedSkillFile(root: string, skill: string, version: string): string {
  return git(root, "show", `${tagRef(skill, version)}:${toolingSkillsFolder}/${skill}/SKILL.md`);
}

/** The full name of a tag, which cannot be mistaken for a branch or a file. */
function tagRef(skill: string, version: string): string {
  return `refs/tags/${releaseTag(skill, version)}`;
}

function git(root: string, ...args: string[]): string {
  const { status, stdout, stderr, error } = spawnSync("git", args, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: Infinity,
  });
  if (status !== 0) {
    throw new Error(`git ${args.join(" ")} failed: ${stderr || error}`);
  }
  return stdout;
}
