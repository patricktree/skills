// PROTOTYPE: node gen.mjs <version>
import fs from "node:fs";
const v = process.argv[2], dir = `prototypes/tooling-skills/src/${v}`;
const plugins = [];
for (const t of ["pnpm", "typescript"]) {
  const skill = `tooling-guidelines-${t}`, out = `skills/tooling/${skill}`;
  fs.mkdirSync(out, { recursive: true });
  const text = fs.readFileSync(`${dir}/${t}.md`, "utf8").replace("{{steps}}", () => fs.readFileSync(`${dir}/steps.md`, "utf8").trim().replaceAll("{{skill}}", skill));
  fs.writeFileSync(`${out}/SKILL.md`, text);
  fs.copyFileSync(`${dir}/${t}.changelog.md`, `${out}/CHANGELOG.md`);
  plugins.push({ name: skill, description: JSON.parse(text.match(/^description: (.*)$/m)[1]), version: text.match(/version: "(.*)"/)[1], source: "./skills/tooling", strict: false, skills: [`./${skill}`] });
}
fs.writeFileSync(".claude-plugin/marketplace.json", JSON.stringify({ name: "patricktree", owner: { name: "patricktree" }, plugins }, null, 2) + "\n");
