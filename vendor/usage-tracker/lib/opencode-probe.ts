import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { OPENCODE_GO_USAGE_URL, parseOpenCodeGoUsage } from "../../usage/lib/opencode-go.ts";
import type { ProviderUsage, UsageWindow } from "./usage.ts";

const REFRESH_INTERVAL_MS = 5 * 60_000;
// The usage endpoint answers in about a second; a hung request must not pin the probe.
const HTTP_TIMEOUT_MS = 20_000;
const SIGN_IN_MESSAGE = "Sign in to OpenCode Go to show its usage: run opencode auth login.";

let cached: ProviderUsage = unavailableUsage("unauthenticated", SIGN_IN_MESSAGE);
let refreshInFlight: Promise<void> | null = null;
let intervalStarted = false;
let lastRefreshStartedAt = 0;

function unavailableUsage(
  status: "unauthenticated" | "error",
  message: string,
): ProviderUsage {
  return {
    id: "openCode",
    name: "OpenCode",
    status,
    accountEmail: null,
    planLabel: null,
    message,
    windows: [],
  };
}

/** The Go key the OpenCode CLI stores, read the same way its own auth file is laid out. */
async function readGoKey(): Promise<string> {
  const dataHome =
    process.env.XDG_DATA_HOME || path.join(process.env.HOME || homedir(), ".local", "share");
  const authPath = path.join(dataHome, "opencode", "auth.json");
  const parsed = JSON.parse(await readFile(authPath, "utf8")) as unknown;
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("OpenCode auth file was not a JSON object");
  }
  const entry = (parsed as Record<string, unknown>)["opencode-go"];
  if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
    throw new Error("no OpenCode Go credential");
  }
  const record = entry as Record<string, unknown>;
  const key = typeof record.key === "string" ? record.key : record.api_key;
  if (typeof key !== "string" || !/^\S+$/.test(key.trim())) {
    throw new Error("OpenCode Go credential had no usable key");
  }
  return key.trim();
}

function toUsageWindow(entry: { label: string; usedPercent: number; resetsAt: string | null }): UsageWindow {
  const label = entry.label.startsWith("Rolling")
    ? "Go: 5-hour limit"
    : `Go: ${entry.label} limit`;
  const usedPercent = Math.min(100, Math.max(0, entry.usedPercent));
  return {
    label,
    usedPercent,
    barPercent: usedPercent,
    resetsAt: entry.resetsAt,
    cost: null,
  };
}

async function fetchGoUsage(): Promise<ProviderUsage> {
  const key = await readGoKey();
  const response = await fetch(OPENCODE_GO_USAGE_URL, {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
  });
  if (response.status === 403) {
    return unavailableUsage("error", "This OpenCode account has no Go subscription.");
  }
  if (response.status === 401) {
    return unavailableUsage("unauthenticated", "The OpenCode Go key was rejected. " + SIGN_IN_MESSAGE);
  }
  if (!response.ok) {
    throw new Error(`OpenCode Go usage request returned HTTP ${response.status}`);
  }
  const windows = parseOpenCodeGoUsage(await response.text()).map(toUsageWindow);
  if (windows.length === 0) {
    throw new Error("OpenCode Go usage response had no windows");
  }
  return {
    id: "openCode",
    name: "OpenCode",
    status: "ok",
    accountEmail: null,
    planLabel: "Go",
    message: null,
    windows,
  };
}

export async function refreshOpenCodeUsage(): Promise<void> {
  if (refreshInFlight !== null) return refreshInFlight;
  lastRefreshStartedAt = Date.now();
  refreshInFlight = (async () => {
    try {
      cached = await fetchGoUsage();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`[usage-tracker] OpenCode probe failed: ${message}`);
      cached = /no OpenCode Go credential|auth file/.test(message)
        ? unavailableUsage("unauthenticated", SIGN_IN_MESSAGE)
        : unavailableUsage("error", `Unable to read OpenCode Go usage: ${message}`);
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

export function getCachedOpenCodeUsage(): ProviderUsage {
  if (!intervalStarted) {
    intervalStarted = true;
    const interval = setInterval(() => void refreshOpenCodeUsage(), REFRESH_INTERVAL_MS);
    interval.unref?.();
  }
  if (Date.now() - lastRefreshStartedAt >= REFRESH_INTERVAL_MS) void refreshOpenCodeUsage();
  return cached;
}
