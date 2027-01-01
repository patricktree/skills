import { defineConfig } from "oxlint";

export default defineConfig({
  // Skills that the skills CLI installed.
  ignorePatterns: ["/.agents/skills/**", "/.claude/skills/**"],
  plugins: ["eslint", "typescript", "node", "import", "unicorn", "jsdoc", "promise"],
  options: {
    maxWarnings: 0,
    typeAware: true,
  },
  categories: {
    correctness: "error",
    suspicious: "error",
  },
  rules: {
    complexity: "error",
    curly: ["error", "all"],
    "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    "typescript/consistent-type-definitions": ["error", "type"],
    "typescript/no-floating-promises": [
      "error",
      {
        // The test runner itself waits for the tests of a file.
        allowForKnownSafeCalls: [{ from: "package", name: "test", package: "node:test" }],
      },
    ],
  },
});
