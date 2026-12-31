import { readSections, type Section } from "./markdown.ts";

export type Guideline = { id: string; lines: string[] };

type Guidelines = {
  guidelines: Guideline[];
  /** Sections among the guidelines whose heading does not have the agreed form. */
  malformed: Section[];
  /** Sections that look like a guideline but are above "## Guidelines". */
  misplaced: Section[];
};

/** A guideline ID, as the source of a regular expression. */
export const guidelineId = "[a-z0-9]+(?:-[a-z0-9]+)*";

const guidelineHeading = new RegExp(`^### \`(${guidelineId})\`: \\S`);
const startsWithId = new RegExp(`^\`${guidelineId}\``);

/**
 * Reads the guidelines from the text of a `SKILL.md`. They are everything after "## Guidelines", so each
 * heading there has to belong to a guideline.
 */
export function readGuidelines(text: string): Guidelines | undefined {
  const sections = readSections(text);
  const start = sections.findIndex(({ depth, title }) => depth === 2 && title === "Guidelines");
  if (start === -1) {
    return undefined;
  }
  const guidelines: Guideline[] = [];
  const malformed: Section[] = [];
  for (const section of sections.slice(start + 1)) {
    const id = guidelineHeading.exec(section.heading)?.[1];
    if (id === undefined) {
      malformed.push(section);
    } else {
      guidelines.push({ id, lines: section.lines });
    }
  }
  const misplaced = sections.slice(0, start).filter(({ title }) => startsWithId.test(title));
  return { guidelines, malformed, misplaced };
}
