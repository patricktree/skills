import { groupTitles, levels, readChangeGroups, type ChangeGroup } from "../lib/change-groups.ts";
import { readGuidelines } from "../lib/guidelines.ts";
import type { Problem } from "../lib/problem.ts";
import {
  readChangedFiles,
  readContainedVersions,
  readReleasedSkillFile,
  readReleasedVersions,
  releaseTag,
} from "../lib/release-tags.ts";
import type { ToolingSkill } from "../lib/tooling-skills.ts";
import { compareVersions, nextVersions, parseVersion, type Level } from "../lib/version.ts";

/** A version without a release tag, which follows the release `latest`. */
type NewVersion = {
  version: string;
  latest: string;
  /** Missing if the version is not one step above `latest`. */
  level: Level | undefined;
  /** The groups of its changelog entry. None if the newest entry is for another version. */
  groups: ChangeGroup[];
};

/**
 * Compares each skill with its own release tags. A released version is identical to its tag, and no
 * higher one is among the releases that the current commit contains. Any other version is the next
 * one, and its changelog entry fits to what changed.
 */
export function checkReleases(root: string, skills: ToolingSkill[]): Problem[] {
  return skills.flatMap((skill) => {
    const { version } = skill.fields;
    if (version === undefined || parseVersion(version) === undefined) {
      return [];
    }
    const released = readReleasedVersions(root, skill.folder);
    const reasons = released.includes(version)
      ? checkReleasedVersion(root, skill.folder, version)
      : checkNewVersion(root, skill, version, released[0]);
    return reasons.map((reason) => ({ subject: skill.folder, reason }));
  });
}

function checkReleasedVersion(root: string, folder: string, version: string): string[] {
  const reasons: string[] = [];
  // Higher releases that the commit does not contain are fine: it can be an older one.
  const highest = readContainedVersions(root, folder)[0];
  if (
    highest !== undefined &&
    compareVersions(parseVersion(version)!, parseVersion(highest)!) < 0
  ) {
    reasons.push(
      `version ${version} is lower than the latest release ${highest}; a mistake is fixed with a higher version`,
    );
  }
  const files = readChangedFiles(root, folder, version);
  if (files.length > 0) {
    reasons.push(
      `differs from its release tag ${releaseTag(folder, version)} (${files.join(", ")}); a change needs a new version`,
    );
  }
  return reasons;
}

function checkNewVersion(
  root: string,
  skill: ToolingSkill,
  version: string,
  latest: string | undefined,
): string[] {
  const reasons: string[] = [];
  const next = latest === undefined ? undefined : nextVersions(parseVersion(latest)!);
  const level = levels.find((candidate) => next?.[candidate] === version);
  if (next === undefined && version !== "1.0.0") {
    reasons.push(
      `version ${version} has no release tag before it, so it must be 1.0.0 (if tags are missing here, run \`git fetch --tags\`)`,
    );
  }
  if (next !== undefined && level === undefined) {
    reasons.push(
      `version ${version} is not one step above the latest release ${latest}; use ${next.patch}, ${next.minor} or ${next.major}`,
    );
  }

  const newest = skill.changelog?.[0];
  const isDescribed = newest?.version === version;
  const groups = isDescribed ? readChangeGroups(newest.text) : [];
  if (newest !== undefined && !isDescribed) {
    reasons.push(
      `the newest entry in CHANGELOG.md is for ${newest.version}, but the version is ${version}`,
    );
  }
  if (level !== undefined && isDescribed) {
    const highest = levels.find((candidate) =>
      groups.some((group) => group.level === candidate && !group.isEmpty),
    );
    if (highest !== level) {
      const found = highest === undefined ? "missing" : `"${groupTitles[highest]}"`;
      reasons.push(
        `${version} is a ${level} version, but the highest group with text in its changelog entry is ${found}`,
      );
    }
  }

  if (latest !== undefined) {
    reasons.push(
      ...compareGuidelineIds(readReleasedSkillFile(root, skill.folder, latest), skill.text, {
        version,
        latest,
        level,
        groups,
      }),
    );
  }
  return reasons;
}

/**
 * A guideline ID appears or disappears only in a major version with an entry that names it. An
 * entry of the kind "changed" does not count, because agents would then not carry over or delete
 * decisions.
 */
function compareGuidelineIds(
  releasedText: string,
  text: string,
  { version, latest, level, groups }: NewVersion,
): string[] {
  const before = readGuidelines(releasedText)?.guidelines.map(({ id }) => id);
  const now = readGuidelines(text)?.guidelines.map(({ id }) => id);
  if (before === undefined || now === undefined) {
    return [];
  }
  const lines = groups
    .filter((group) => group.level === "major")
    .flatMap((group) => group.changes)
    .filter(({ kind }) => kind !== undefined && kind !== "changed")
    .flatMap((change) => change.lines);
  const isNamed = (id: string) => lines.some((line) => line.includes(`\`${id}\``));
  const changes = [
    ...[...new Set(now)].filter((id) => !before.includes(id)).map((id) => ({ id, change: "new" })),
    ...before.filter((id) => !now.includes(id)).map((id) => ({ id, change: "gone" })),
  ];
  return changes.flatMap(({ id, change }) => {
    const reason = `the guideline \`${id}\` is ${change} since ${latest}`;
    if (level !== "major") {
      return [`${reason}, which needs a major version with an entry that names it`];
    }
    return isNamed(id)
      ? []
      : [
          `${reason}, but no entry under "${groupTitles.major}" of ${version} that adds, removes, renames, splits or merges guidelines names it`,
        ];
  });
}
