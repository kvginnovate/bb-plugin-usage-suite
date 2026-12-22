import { experimental_defineHostEntry } from "@get-bb/plugin-sdk/host";

import usagePageHost from "@page/host";
import usageTrackerHost from "@tracker/host";
import usageHost from "@usage/host";

/**
 * One host worker for every machine. The three contracts have disjoint method
 * names (`scan`/`detect`, `readCodexResets`, `discover`/`custom`/`run`), so they
 * merge into a single entry without renaming.
 */
const contract = {
  ...usagePageHost.contract,
  ...usageTrackerHost.contract,
  ...usageHost.contract,
};

export default experimental_defineHostEntry({
  contract,
  handlers: {
    ...usagePageHost.handlers,
    ...usageTrackerHost.handlers,
    ...usageHost.handlers,
  },
  async dispose() {
    await usagePageHost.dispose?.();
    await usageTrackerHost.dispose?.();
    await usageHost.dispose?.();
  },
});
