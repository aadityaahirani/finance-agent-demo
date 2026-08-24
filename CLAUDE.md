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
- Deployed to Vercel
- 3-panel layout: sidebar, main content, research panel
- 5 demo stocks: AAPL, TSLA, NVDA, MSFT, GOOGL
- Step-by-step research pipeline animation
- Security tests ensure no credential leaks
