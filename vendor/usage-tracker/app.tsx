import { definePluginApp } from "@get-bb/plugin-sdk/app";
import { mountSidebarUsageStrip } from "@tracker/lib/sidebar-strip";
import "./app.css";

type PluginAppBuilder = Parameters<Parameters<typeof definePluginApp>[0]>[0];

export function registerUsageTrackerApp(app: PluginAppBuilder) {
  app.contentScripts.register({
    id: "sidebar-usage-strip",
    mount: ({ signal }) => mountSidebarUsageStrip(signal),
  });
}
