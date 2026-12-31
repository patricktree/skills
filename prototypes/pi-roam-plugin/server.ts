import { defineFacet } from "@earendil-works/pi-roam/v1";
import { switchesValue } from "@earendil-works/pi-roam/v1/harness";
import { serveToolSwitches } from "@earendil-works/pi-roam/v1/server/harness";
import { TOOLS, ToolsKind } from "./contract.ts";
import { proto } from "./plugin.ts";
const Switches = proto.thingValue(ToolsKind, "switches", switchesValue(TOOLS));
export default defineFacet((host) => { serveToolSwitches(host, ToolsKind, TOOLS, Switches); });
