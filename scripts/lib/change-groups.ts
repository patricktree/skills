import { readHeading, readLines } from "./markdown.ts";
import type { Level } from "./version.ts";

export type ChangeGroup = {
  heading: string;
  /** Missing if the heading is not one of the agreed ones. */
  level: Level | undefined;
  /** Whether there is nothing below the heading, not even text that is not a list of changes. */
  isEmpty: boolean;
  /** The text of the group with its subheadings, without fenced code blocks. */
  lines: string[];
  /** The first line of each change. */
  changes: string[];
};

export const groupTitles: Record<Level, string> = {
  major: "Major Changes",
  minor: "Minor Changes",
  patch: "Patch Changes",
};

export const levels = ["major", "minor", "patch"] as const satisfies Level[];

/** Reads the groups in the text of one changelog entry. A group ends at the next heading that is not a subheading. */
export function readChangeGroups(text: string): ChangeGroup[] {
  const groups: ChangeGroup[] = [];
  let group: ChangeGroup | undefined;
  for (const line of readLines(text)) {
    const heading = readHeading(line);
    if (heading !== undefined && heading.depth <= 3) {
      group = {
        heading: heading.heading,
        level: levels.find((level) => groupTitles[level] === heading.title),
        isEmpty: true,
        lines: [],
        changes: [],
      };
      if (heading.depth === 3) {
        groups.push(group);
      }
    } else if (group !== undefined && line.text.trim() !== "") {
      group.isEmpty = false;
      if (!line.inCodeBlock) {
        group.lines.push(line.text);
        if (/^[-*+]\s/.test(line.text)) {
          group.changes.push(line.text);
        }
      }
    }
  }
  return groups;
}
