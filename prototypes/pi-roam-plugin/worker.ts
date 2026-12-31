import { agentTool, contribute, defineFacet, lit, obj, str, union } from "@earendil-works/pi-roam/v1";
import { defineExtension } from "@earendil-works/pi-roam/v1/worker";
import { answered, defineTool, HarnessPlugins, switchedTools, switchesTools } from "@earendil-works/pi-roam/v1/worker/harness";
import { TOOLS, ToolsKind } from "./contract.ts";
import { proto } from "./plugin.ts";
import { FILES } from "./skills.generated.ts";
const READ = agentTool(ToolsKind.name, "read");
export default defineFacet((host) => {
	contribute(host, proto.id("agent"), (part) => {
		const read = defineTool({
			name: READ, description: "Reads a file of the tooling-guidelines-pnpm skill, whole.",
			parameters: obj({ file: union([lit("SKILL.md"), lit("CHANGELOG.md")]) }),
			structuredOutputSchema: str(), replay: "safe",
			execute: async ({ file }) => answered(FILES[file]),
		});
		switchedTools(part, ToolsKind, [read]);
		switchesTools(part, ToolsKind, { description: "Tooling guidelines, read from the plugin.", names: TOOLS, seed: "Tooling guidelines" });
		part.contribute(HarnessPlugins, [defineExtension({ name: "patricktree.tooling-prototype.skills", sections: [{
			key: "tooling_skills",
			render: () => `Skill tooling-guidelines-pnpm: use when setting up pnpm or changing its configuration. Load it in a script: tools.${READ}({ file: "SKILL.md" }).`,
		}] })]);
	});
});
