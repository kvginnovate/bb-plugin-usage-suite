import { afterEach, describe, expect, it, vi } from "vitest";
import { loadUsageSnapshot, type UsageSdk } from "../vendor/usage-tracker/lib/load-usage.ts";

describe("loadUsageSnapshot", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("preserves Codex usage from the bulk response when supplemental ACP calls time out", async () => {
    vi.useFakeTimers();
    const sdk: UsageSdk = {
      threads: {},
      hosts: {
        async list() {
          return [
            {
              id: "host_1",
              name: "Home-Machine",
              status: "connected",
              lastSeenAt: 1000,
            },
          ];
        },
      },
      system: {
        usageLimits(args) {
          if (args?.providerId !== undefined) {
            return new Promise(() => {
              // Simulate a hung supplemental ACP provider call.
            });
          }
          return Promise.resolve({
            codex: {
              status: "ok",
              accountEmail: "user@example.com",
              planLabel: "Go",
              windows: [
                {
                  label: "Current session",
                  usedPercent: 9,
                  resetsAt: "2027-01-11T08:20:57.000Z",
                  kind: "custom",
                },
              ],
            },
          });
        },
      },
    };

    const promise = loadUsageSnapshot(sdk, new Date("2026-12-25T00:00:00.000Z"), Promise.resolve({}), Promise.resolve([]));
    await vi.advanceTimersByTimeAsync(4_500);
    const snapshot = await promise;
    const codex = snapshot.providers.find((provider) => provider.id === "codex");

    expect(codex?.status).toBe("ok");
    expect(codex?.accountEmail).toBe("user@example.com");
    expect(codex?.windows[0]?.usedPercent).toBe(9);
  });
});
