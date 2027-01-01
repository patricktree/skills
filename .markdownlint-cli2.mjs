import relativeLinksRule from "markdownlint-rule-relative-links";
import fs from "node:fs";

const vendoredSkills = Object.keys(
  JSON.parse(fs.readFileSync(new URL("skills-lock.json", import.meta.url), "utf8")).skills,
);

export default {
  config: {
    default: true,
    // A paragraph is one line, however long.
    MD013: false,
    "relative-links": { root_path: "." },
  },
  customRules: [relativeLinksRule],
  globs: ["**/*.md"],
  gitignore: true,
  ignores: [
    // Skills that the skills CLI installed. Other skills in this folder are our own.
    ...vendoredSkills.map((name) => `.agents/skills/${name}/**`),
    // Only links to `.agents/skills/`.
    ".claude/skills/**",
  ],
};
