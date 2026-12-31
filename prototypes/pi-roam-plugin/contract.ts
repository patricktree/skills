import { toolSwitches } from "@earendil-works/pi-roam/v1/harness";
import { proto } from "./plugin.ts";
export const TOOLS = ["read"] as const;
export const ToolsKind = proto.thing("tools", toolSwitches(TOOLS, "Tooling guidelines"));
