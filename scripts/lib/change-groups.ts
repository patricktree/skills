import { readSections } from "./markdown.ts";
import type { Level } from "./version.ts";

export type ChangeGroup = {
  heading: string;
  /** Missing if the heading is not one of the agreed ones. */
  level: Level | undefined;
  /** The text of the group, without fenced code blocks. */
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

/** Reads the groups in the text of one changelog entry. */
export function readChangeGroups(text: string): ChangeGroup[] {
  return readSections(text)
    .filter(({ depth }) => depth === 3)
    .map(({ heading, title, lines }) => ({
      heading,
      level: levels.find((level) => groupTitles[level] === title),
      lines,
      changes: lines.filter((line) => /^[-*+]\s/.test(line)),
    }));
}
