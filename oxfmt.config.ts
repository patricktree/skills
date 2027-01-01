import { defineConfig } from "oxfmt";

export default defineConfig({
  ignorePatterns: [
    // Markdown belongs to markdownlint, and `pnpm generate` writes parts of it.
    "**/*.md",
    // Written by `pnpm generate`.
    "/.claude-plugin/marketplace.json",
    // Written by pnpm.
    "/pnpm-lock.yaml",
    // Written by the skills CLI, like the skills it installs.
    "/skills-lock.json",
    "/.agents/skills/**",
    "/.claude/skills/**",
  ],
  jsdoc: true,
  sortImports: {
    groups: [
      ["value-builtin", "type-builtin", "value-external", "type-external"],
      ["value-parent", "type-parent", "value-sibling", "type-sibling", "value-index", "type-index"],
      "unknown",
    ],
  },
  sortPackageJson: {
    sortScripts: true,
  },
});
