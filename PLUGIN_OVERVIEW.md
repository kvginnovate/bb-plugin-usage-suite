One usage plugin for BB: a cost and token dashboard, provider limits, a compact
sidebar limits strip, and custom coding-agent sources.

## What you get

- **Usage** page: cost/token toggle, daily chart, totals, and breakdowns by
  model, project, thread, and day across every enrolled machine.
- **Usage Dashboard**: agent activity, provider limits, and account pool
  routing from one screen.
- **Sidebar strip**: remaining quota per provider with reset countdowns.
- **Custom sources**: register an adapter on a machine and import its usage
  with `bb usage source add|list|sync|disable`.
- Settings for every tracked provider and for extra Codex/Pi/Prime roots.

## How it works

Each bundled plugin keeps its own collectors, storage, and RPC methods. The
combined entry points run them in one process: one server factory, one host
worker, one app bundle. Data stays on your BB machines; no account or external
service is required beyond the providers you already use.

## For agents

The bundled `usage-custom-source` skill explains how to inspect, test, add, and
disable custom sources with `bb usage source …`.
