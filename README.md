# Autopilot AI — Demo Build

This is your actual Autopilot AI frontend (same pages, components, and
premium styling as the live product) wired up to a **mock backend** instead
of the real API, so you can record a full product demo without your cloud
infrastructure running.

## What's different from production

Only two things changed, everything else — every page, every component,
the light/dark theme — is your original code, untouched:

1. **`src/api/client.js`** — replaced with an in-memory mock that returns
   realistic demo data (3 connected cloud accounts, GPU fleet, AI
   recommendations, autopilot activity, savings history, billing, team,
   etc.) instead of calling `api.autopilotops.cloud`. Every `api/*.api.js`
   file still calls the exact same functions it always did — only what
   they talk to changed. A background timer also drips in new "autopilot
   activity" every ~22s so audit/activity feeds feel alive on camera.
2. **`src/context/AuthContext.jsx`** — auto-authenticates a demo user so
   the app opens straight into `/overview` with no login step.

To reconnect to your real backend later, just restore the original
`client.js` and `AuthContext.jsx` (or point `VITE_API_URL` at your API and
swap `client.js` back to a real axios instance).

## Running it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`). It will
land directly on the Overview dashboard.

## Where to look for the demo

- **Overview** — headline KPIs, cost/savings chart, connected accounts, live activity feed
- **Infrastructure** — resource inventory across AWS/GCP/Azure
- **GPUs** — fleet utilization table
- **Savings** — savings trend + recommendations
- **Optimizer** — AI recommendation queue, apply/pending states
- **Governance** — searchable audit trail
- **Settings → Cloud Accounts** — the "Connect Account" flow (AWS/GCP/Azure)
- **Settings → Autopilot** — per-account mode control (Off / Recommend / Auto-safe / Auto-aggressive)
- **Settings → Policies** — guardrail sliders/switches
- **Settings → Safety** — the global kill switch
- **Settings → Audit Log**, **Team**, **Billing**

The theme toggle (sun/moon icon in the top-right user menu) switches
light/dark — it was already built into your app; nothing to configure.

## Notes for recording

- Data resets every time you reload the page (it's all in memory).
- Toggling Autopilot mode, applying an optimization, verifying a cloud
  account, inviting a team member, etc. all update the UI immediately —
  they're just not persisted anywhere real.
- If you want different numbers (e.g. to match your actual beta usage),
  everything lives in the `state` object near the top of
  `src/api/client.js` — it's plain, readable JS.
