import { readGuidelines } from "../lib/guidelines.ts";
import type { Problem } from "../lib/problem.ts";
import type { ToolingSkill } from "../lib/tooling-skills.ts";

/** Headings have the agreed form, IDs are unique, and each guideline has a "Do" with a text. */
export function checkGuidelines(skills: ToolingSkill[]): Problem[] {
  return skills.flatMap(({ folder, text }) =>
    findReasons(text).map((reason) => ({ subject: folder, reason })),
  );
}

function findReasons(text: string): string[] {
  const read = readGuidelines(text);
  if (read === undefined) {
    return ['SKILL.md has no section "## Guidelines"'];
  }
  const { guidelines, malformed, misplaced } = read;
  const ids = guidelines.map(({ id }) => id);
  const repeatedIds = new Set(ids.filter((id, index) => ids.indexOf(id) !== index));
  return [
    ...misplaced.map(
      ({ heading }) => `the guideline heading "${heading}" is above "## Guidelines"`,
    ),
    ...malformed.map(
      ({ heading }) => `the heading "${heading}" does not have the form "### \`<id>\`: <Title>"`,
    ),
    ...[...repeatedIds].map((id) => `the guideline ID \`${id}\` is used more than once`),
    ...guidelines.flatMap(({ id, lines }) => {
      const advice = readDo(lines);
      if (advice === undefined) {
        return [`the guideline \`${id}\` has no "**Do:**"`];
      }
      return advice === "" ? [`the "**Do:**" of the guideline \`${id}\` has no text`] : [];
    }),
  ];
}

/** The text of "Do" up to the next part of the guideline. */
function readDo(lines: string[]): string | undefined {
  const start = lines.findIndex((line) => line.startsWith("**Do:**"));
  if (start === -1) {
    return undefined;
  }
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^\*\*(Avoid|Consider otherwise|See also):\*\*/.test(line));
  return [lines[start]!.slice("**Do:**".length), ...rest.slice(0, end === -1 ? undefined : end)]
    .join("\n")
    .trim();
}
