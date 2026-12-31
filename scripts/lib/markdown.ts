export type Line = {
  text: string;
  /** Whether the line belongs to a fenced code block, including the fences themselves. */
  inCodeBlock: boolean;
};

export type Section = {
  /** The number of `#` characters. */
  depth: number;
  /** The whole line, with the `#` characters. */
  heading: string;
  title: string;
  /** The lines up to the next heading of any level, without fenced code blocks. */
  lines: string[];
};

/** Splits a Markdown text into lines. A code block ends only at a fence that is at least as long as its first one. */
export function readLines(text: string): Line[] {
  let fence: string | undefined;
  return text.split(/\r?\n/).map((line) => {
    if (fence === undefined) {
      fence = /^\s*(`{3,}(?=[^`]*$)|~{3,})/.exec(line)?.[1];
      return { text: line, inCodeBlock: fence !== undefined };
    }
    const closing = /^\s*(`{3,}|~{3,})\s*$/.exec(line)?.[1];
    if (closing?.startsWith(fence)) {
      fence = undefined;
    }
    return { text: line, inCodeBlock: true };
  });
}

/** Splits a Markdown text at its headings. What looks like a heading in a fenced code block is not one. */
export function readSections(text: string): Section[] {
  const sections: Section[] = [];
  for (const { text: line, inCodeBlock } of readLines(text)) {
    if (inCodeBlock) {
      continue;
    }
    const [, marks, title] = /^ {0,3}(#{1,6})(?:\s+(.*))?$/.exec(line) ?? [];
    if (marks === undefined) {
      sections.at(-1)?.lines.push(line);
    } else {
      sections.push({ depth: marks.length, heading: line.trim(), title: title?.trim() ?? "", lines: [] });
    }
  }
  return sections;
}
