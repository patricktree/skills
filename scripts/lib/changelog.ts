import { readLines } from "./markdown.ts";

export type ChangelogEntry = {
  version: string;
  /** Everything below the heading with the version. */
  text: string;
};

/** Reads the section of each version, in the order of the file. */
export function readChangelog(text: string): ChangelogEntry[] {
  const entries: { version: string; lines: string[] }[] = [];
  for (const { text: line, inCodeBlock } of readLines(text)) {
    const version = inCodeBlock ? undefined : /^## (.+?)\s*$/.exec(line)?.[1];
    if (version === undefined) {
      entries.at(-1)?.lines.push(line);
    } else {
      entries.push({ version, lines: [] });
    }
  }
  return entries.map(({ version, lines }) => ({ version, text: lines.join("\n").trim() }));
}
