export type Line = {
  text: string;
  /** Whether the line belongs to a fenced code block, including the fences themselves. */
  inCodeBlock: boolean;
};

export type Heading = {
  /** The number of `#` characters. */
  depth: number;
  /** The whole line, with the `#` characters. */
  heading: string;
  title: string;
};

export type Section = Heading & {
  /** The lines up to the next heading of any level, without fenced code blocks. */
  lines: string[];
};

/**
 * Splits a Markdown text into lines. A code block ends only at a fence that is at least as long as
 * its first one.
 */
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

/** Reads the line as a heading. What looks like one in a fenced code block is not one. */
export function readHeading({ text, inCodeBlock }: Line): Heading | undefined {
  const [, marks, title] = (!inCodeBlock && /^ {0,3}(#{1,6})(?:\s+(.*))?$/.exec(text)) || [];
  return marks === undefined
    ? undefined
    : { depth: marks.length, heading: text.trim(), title: title?.trim() ?? "" };
}

/** Splits a Markdown text at its headings. */
export function readSections(text: string): Section[] {
  const sections: Section[] = [];
  for (const line of readLines(text)) {
    const heading = readHeading(line);
    if (heading !== undefined) {
      sections.push({ ...heading, lines: [] });
    } else if (!line.inCodeBlock) {
      sections.at(-1)?.lines.push(line.text);
    }
  }
  return sections;
}
