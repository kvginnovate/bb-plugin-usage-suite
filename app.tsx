import { definePluginApp } from "@get-bb/plugin-sdk/app";

import { registerUsagePageApp } from "@page/app";
import { registerUsageTrackerApp } from "@tracker/app";
import { registerUsageApp } from "@usage/app";

/**
 * Composes the three plugins' app registrations into one app bundle:
 * the Cost/Tokens page, the usage dashboard, the sidebar limits strip, and
 * each plugin's settings sections.
 */
export default definePluginApp((app) => {
  registerUsagePageApp(app);
  registerUsageTrackerApp(app);
  registerUsageApp(app);
});
