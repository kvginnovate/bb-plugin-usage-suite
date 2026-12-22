import { definePluginApp } from "@get-bb/plugin-sdk/app";
import { ProviderSettings } from "@page/components/usage/provider-settings";
import { UsagePage } from "@page/components/usage/usage-page";
import "./app.css";

type PluginAppBuilder = Parameters<Parameters<typeof definePluginApp>[0]>[0];

export function registerUsagePageApp(app: PluginAppBuilder) {
  app.slots.navPanel({
    id: "usage",
    title: "Usage",
    icon: "ChartColumn",
    path: "usage",
    component: UsagePage,
  });
  app.slots.settingsSection({
    id: "providers",
    title: "Providers",
    description:
      "Choose which agents count toward usage and the order they appear in.",
    component: ProviderSettings,
  });
}
