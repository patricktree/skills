import assert from "node:assert/strict";
import { it } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/pi-roam/v1";
import { TEST_MODEL_PROVIDER, testHarness, testServer } from "@earendil-works/pi-roam/v1/testing";
import { fauxAssistantMessage, fauxText, fauxToolCall } from "@earendil-works/pi-roam/v1/worker";
import { pluginCopy } from "./plugin-copy.ts";
it("offers and delivers the skill with no skill file in the working folder", async () => {
	const copy = await pluginCopy(); const ROOT = copy.dir;
	const t = await testServer({ plugins: [ROOT, TEST_MODEL_PROVIDER] }, context);
	try {
		const h = await testHarness(t, { plugins: [ROOT] }, context);
		try {
			h.respond([
				fauxAssistantMessage([fauxToolCall("codemode", { code: 'return (await tools.patricktree__tooling_prototype__tools__read({file:"SKILL.md"})) + (await tools.patricktree__tooling_prototype__tools__read({file:"CHANGELOG.md"}))' })], { stopReason: "toolUse" }),
				fauxAssistantMessage([fauxText("ok")]),
			]);
			const run = await h.ask("Set up pnpm.", context);
			console.log("STATUS", run.status, "\nSECTIONS", JSON.stringify([...h.sections()]).match(/.{0,80}tooling-guidelines-pnpm.{0,200}/)?.[0], "\nRESULT", h.results()[0]?.text);
			assert.match(JSON.stringify([...h.sections()]), /tooling-guidelines-pnpm/);
			assert.match(h.results()[0]!.text, /STRICT-PEERS-7391[\s\S]*CHANGELOG-5520/);
		} finally { await h.close(context); }
	} finally { await t.close(context); }
});
