import { guidelineId } from "./guidelines.ts";
import { readHeading, readLines } from "./markdown.ts";
import type { Level } from "./version.ts";

export type ChangeGroup = {
  heading: string;
  /** Missing if the heading is not one of the agreed ones. */
  level: Level | undefined;
  /** Whether there is nothing below the heading, not even text that is not a list of changes. */
  isEmpty: boolean;
  changes: Change[];
};

/** One entry of the list in a change group. */
export type Change = {
  /** The guideline ID that the entry starts with. */
  id: string | undefined;
  /** Missing if the entry does not start with "**`<id>`: <kind>.**" and one of the six kinds. */
  kind: Kind | undefined;
  /** All lines up to the next entry or subheading, without fenced code blocks. */
  lines: string[];
};

export const groupTitles: Record<Level, string> = {
  major: "Major Changes",
  minor: "Minor Changes",
  patch: "Patch Changes",
};

export const levels = ["major", "minor", "patch"] as const satisfies Level[];

export const kinds = ["added", "changed", "removed", "renamed", "split", "merged"] as const;
export type Kind = (typeof kinds)[number];

const startsWithId = new RegExp(`^[-*+]\\s+(?:\\*\\*)?\`(${guidelineId})\``);
const startsWithIdAndKind = new RegExp(`^[-*+]\\s+\\*\\*\`${guidelineId}\`: ([a-z]+)\\.\\*\\*`);

/**
 * Reads the groups in the text of one changelog entry. A group ends at the next heading that is not
 * a subheading.
 */
export function readChangeGroups(text: string): ChangeGroup[] {
  const groups: ChangeGroup[] = [];
  let group: ChangeGroup | undefined;
  let change: Change | undefined;
  for (const line of readLines(text)) {
    const heading = readHeading(line);
    if (heading !== undefined) {
      change = undefined;
    }
    if (heading !== undefined && heading.depth <= 3) {
      const level = levels.find((candidate) => groupTitles[candidate] === heading.title);
      group = { heading: heading.heading, level, isEmpty: true, changes: [] };
      if (heading.depth === 3) {
        groups.push(group);
      }
    } else if (group !== undefined && line.text.trim() !== "") {
      group.isEmpty = false;
      if (!line.inCodeBlock) {
        if (/^[-*+]\s/.test(line.text)) {
          change = readFirstLine(line.text);
          group.changes.push(change);
        } else {
          change?.lines.push(line.text);
        }
      }
    }
  }
  return groups;
}

function readFirstLine(line: string): Change {
  const kind = startsWithIdAndKind.exec(line)?.[1];
  return {
    id: startsWithId.exec(line)?.[1],
    kind: kinds.find((candidate) => candidate === kind),
    lines: [line],
  };
}
