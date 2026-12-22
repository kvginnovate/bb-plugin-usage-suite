# bb-plugin-usage-suite

One BB plugin combining three usage plugins:

- **Usage** (`vendor/usage-page`, from iamEvanYT/bb-usage-page) — cost and token
  dashboard with a daily chart, totals, and model/project/thread/day breakdowns.
- **Usage Dashboard** (`vendor/usage`, from MayankBansal12/bb-plugin-usage) —
  agent usage and provider limits across enrolled machines, with custom source
  management.
- **Usage Tracker** (`vendor/usage-tracker`, from MateoCerquetella/bb-plugins) —
  compact provider limit strip in the sidebar footer with reset countdowns.

The root `server.ts`, `host.ts`, and `app.tsx` compose the three entries:
sub-plugin server factories run against one plugin API, their host RPC contracts
merge into one host worker, and their app registrations land in one app bundle.

All three upstreams are MIT licensed; their LICENSE files stay beside the
vendored sources.

## Layout

- `vendor/usage-page/` — cost/token page and its collectors.
- `vendor/usage/` — usage dashboard, limits, and custom sources.
- `vendor/usage-tracker/` — sidebar limits strip.
- `skills/usage-custom-source/` — agent skill for `bb usage source …`.

## Commands

```sh
bb plugin build .
bb plugin install .
bb usage show --days 30
bb usage source list --json
```

## Verification

```sh
npx tsc --noEmit
npx vitest run
```
