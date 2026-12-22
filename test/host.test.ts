import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { experimental_createHostEntryHarness } from "@get-bb/plugin-sdk/testing/host";
import hostEntry from "../host";

describe("usage suite host", () => {
  it("merges every sub-plugin's host RPC", async () => {
    expect(Object.keys(hostEntry.contract).sort()).toEqual([
      "custom", "detect", "discover", "readCodexResets", "run", "scan",
    ]);
    const dir = mkdtempSync(join(tmpdir(), "usage-suite-host-"));
    const harness = await experimental_createHostEntryHarness(hostEntry, {
      experimental_paths: { dataDir: dir, tempDir: dir },
    });
    await expect(harness.experimental_call("discover", [])).resolves.toEqual([]);
    await harness.experimental_dispose();
  });
});
