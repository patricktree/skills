// The plugin as an install has it: its sources in a folder without `node_modules`. A test server of Pi Roam 1.12.0
// refuses a built-in plugin's contract that it finds in the plugin's own `node_modules` ("outside the plugin's root"),
// where a dev dependency puts it.
import { cp, mkdtemp, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const LEFT_OUT = new Set(["node_modules", ".git", "test", "docs"]);

/** A copy of the plugin's sources in a new folder, and what removes it. */
export async function pluginCopy(): Promise<{ readonly dir: string; remove(): Promise<void> }> {
	const parent = await realpath(await mkdtemp(join(tmpdir(), "autoretro-plugin-")));
	const dir = join(parent, "pi-roam-autoretro");
	await cp(ROOT, dir, { recursive: true, filter: (from) => !LEFT_OUT.has(basename(from)) });
	return { dir, remove: () => rm(parent, { recursive: true, force: true }) };
}
