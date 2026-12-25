import { describe, expect, it } from "vitest";
import { normalizeAntigravityOutput } from "../vendor/usage-tracker/lib/antigravity-probe.ts";

describe("normalizeAntigravityOutput", () => {
  it("clamps bonus remaining_fraction > 1 instead of dropping the quota window", () => {
    const result = normalizeAntigravityOutput(
      {
        command: {
          name: "usage",
          data: {
            groups: [
              {
                name: "Gemini Models",
                buckets: [
                  {
                    id: "gemini-weekly",
                    name: "Weekly Limit Remaining",
                    window: "weekly",
                    remaining_fraction: 1.006381630897522,
                    reset_time: "2026-12-27T03:28:08Z",
                  },
                  {
                    id: "gemini-5h",
                    name: "Five Hour Limit Remaining",
                    window: "5h",
                    remaining_fraction: 0.9929206371307373,
                    reset_time: "2026-12-25T04:42:37Z",
                  },
                ],
              },
            ],
          },
        },
      },
      "user@example.com",
    );

    expect(result.status).toBe("ok");
    expect(result.windows).toHaveLength(2);
    expect(result.windows[0]).toEqual({
      label: "Gemini: Weekly limit",
      usedPercent: 0,
      barPercent: 0,
      resetsAt: "2026-12-27T03:28:08Z",
      cost: null,
    });
    expect(result.windows[1]?.label).toBe("Gemini: 5-hour limit");
    expect(result.windows[1]?.usedPercent).toBeCloseTo(0.7079, 3);
    expect(result.windows[1]?.barPercent).toBeCloseTo(0.7079, 3);
  });

  it("rejects negative, NaN, and non-numeric remaining_fraction values", () => {
    expect(() =>
      normalizeAntigravityOutput({
        groups: [
          {
            name: "Gemini Models",
            buckets: [
              { name: "Weekly", remaining_fraction: -0.1 },
              { name: "5h", remaining_fraction: Number.NaN },
              { name: "Other", remaining_fraction: "1.0" },
            ],
          },
        ],
      }),
    ).toThrow(/no quota windows/i);
  });
});
