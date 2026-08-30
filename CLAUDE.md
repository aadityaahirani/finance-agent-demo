# Finance Agent Demo: Agent Guidelines

## Tech Stack
- **Frontend:** React 19, Vite, TypeScript, shadcn/ui + Tailwind CSS v4
- **Data:** Static JSON fixtures (no backend, no API keys)
- **Deployment:** Vercel (static site)
- **Live demo:** https://finance-agent-demo.vercel.app

## Build & Run
```bash
npm install && npm run dev
# Runs on http://localhost:5173
```

## Coding Standards
- New components should use shadcn/ui (`src/components/ui/`).
- All API calls go through `src/api/client.ts` → `src/api/demoClient.ts`. No `fetch()` calls to external URLs.
- No API keys, backend URLs, or credentials in source code.

## Key File Paths
- Entry: `src/main.tsx`
- App shell: `src/App.tsx`
- API client: `src/api/client.ts` (always routes to demoClient)
- Demo router: `src/api/demoClient.ts` (fixture data with simulated delays)
- Fixtures: `src/api/fixtures/*.json` (10 files)
- Pages: `src/pages/` (PortfolioOverview, StockResearch, NotFound)
- Components: `src/components/` (PortfolioSidebar, ResearchPanel, WorkflowStepper, PriceChart, DemoBanner)
- shadcn/ui: `src/components/ui/`
- Security tests: `tests/security.test.ts`
- Build scanner: `scripts/scan_build.sh`

## Testing
```bash
npm run test     # 6 security tests (no credentials in source, no fetch in demoClient, etc.)
npm run build    # must produce zero TS errors
```

## Relationship to Live Repo
- This is a standalone static demo. The live system is at `../finance-agent/`.
- Fixtures are generated from the live backend: `python ../finance-agent/scripts/export_fixtures.py --output-dir src/api/fixtures`
- No runtime dependency on the live repo.

## Current Status

### What's Built
- Deployed to Vercel at https://finance-agent-demo.vercel.app
- GitHub repo: https://github.com/aadityaahirani/finance-agent-demo
- 3-panel layout: PortfolioSidebar (left), main content (center), ResearchPanel (right)
- 5 demo stocks: AAPL, TSLA, NVDA, MSFT, GOOGL
- `PortfolioOverview` — portfolio landing with stock cards and price charts
- `StockResearch` — per-stock detail with AI-generated report, chart, fundamentals, dependencies
- Step-by-step research pipeline animation (via `onResearchStep` callback in `demoClient.ts`)
- Suggested questions in ResearchPanel with pre-generated AI responses from `suggestions.json`
- Watchlist add/remove (limited to 5 known tickers, state held in memory)
- Security tests: 6 tests ensuring no credentials in source, no `fetch()` in demoClient, `.env.production` only sets `VITE_DEMO_MODE`
- All demo paths are unconditional — no `isDemoMode()` checks, no live fetch code

### Repo Split (Completed Aug 2025)
This repo was created by copying `frontend/` from the `finance-agent` monorepo and removing all live-mode code. Key changes:
- `client.ts` always routes to `demoRequest()` — no `fetch()`, no `BASE_URL`
- `isDemoMode()` removed from `demoClient.ts`
- `DemoBanner` always renders (no conditional)
- `ResearchPanel` and `WorkflowStepper` use demo paths unconditionally
- `sonner.tsx` hardcodes `theme="light"` (removed `next-themes` dependency)
- `vite.config.ts` has no `server.proxy` (no backend to proxy to)
- Deleted 12 unused pages/components and 6 unused shadcn/ui components from the old architecture
- Deleted `types/index.ts` (only used by deleted components)
- Removed `react-force-graph-2d` and `next-themes` from `package.json`

### Next Steps
1. **Custom domain** — Set up a custom domain on Vercel if desired.
2. **Refresh fixtures** — When live backend data changes, re-export fixtures: `python ../finance-agent/scripts/export_fixtures.py --output-dir src/api/fixtures`
3. **GitHub repo link** — Update the `DemoBanner.tsx` GitHub URL if the live repo URL changes.
4. **Analytics** — Consider adding Vercel Analytics or Plausible for traffic tracking.
