import type { BbPluginApi } from "@get-bb/plugin-sdk";

import usagePagePlugin from "@page/server";
import usageTrackerPlugin from "@tracker/server";
import usagePlugin from "@usage/server";

type CliRegistration = Parameters<BbPluginApi["cli"]["register"]>[0];

/**
 * One server entry for the three usage plugins. Each sub-plugin keeps its own
 * RPC contract, settings keys, storage and background service; they run
 * sequentially against one plugin API.
 *
 * `bb.cli.register` accepts one registration per plugin load, so the sub-plugins
 * register into a queue and this entry merges them into a single `bb usage`
 * command: `show` comes from the usage page, `source …` from the usage
 * dashboard.
 */
export default async function plugin(bb: BbPluginApi) {
  const cliRegistrations: CliRegistration[] = [];
  const scoped = new Proxy(bb, {
    get(target, property) {
      if (property === "cli") {
        return { register: (registration: CliRegistration) => cliRegistrations.push(registration) };
      }
      return Reflect.get(target, property, target);
    },
  });

  await usagePagePlugin(scoped);
  usageTrackerPlugin(scoped);
  await usagePlugin(scoped);

  const report = cliRegistrations.find((registration) => registration.name === "usage-report");
  const sources = cliRegistrations.find((registration) => registration.name === "usage");
  if (!sources) throw new Error("The usage dashboard did not register its CLI command.");
  if (!report) throw new Error("The usage page did not register its CLI command.");

  bb.cli.register({
    name: "usage",
    summary: "Show usage totals and manage custom coding-agent sources",
    commands: [...sources.commands ?? [], ...report.commands ?? []],
    rendersHelp: sources.rendersHelp,
    run(argv, ctx) {
      if (argv[0] === "show") return report.run(argv, ctx);
      return sources.run(argv, ctx);
    },
  });
}
