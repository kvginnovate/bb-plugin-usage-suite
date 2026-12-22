import { describe, expect, it } from "vitest";
import { loadPluginApp } from "@get-bb/plugin-sdk/testing/app";
import app from "../app";

describe("usage suite app", () => {
  it("registers every sub-plugin surface", async () => {
    const captured = await loadPluginApp(app);
    expect(captured.navPanels.map((panel) => panel.id)).toEqual(["usage", "usage-dashboard"]);
    expect(captured.settingsSections.map((section) => section.id)).toEqual(["providers", "agents"]);
    expect(captured.contentScripts.map((script) => script.id)).toEqual(["sidebar-usage-strip"]);
  });
});
