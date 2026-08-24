# Finance Agent — Demo

**Live demo: [finance-agent-demo.vercel.app](https://finance-agent-demo.vercel.app)**

A static demo of [Finance Agent](https://github.com/aadityaahirani/finance-agent) — a policy-governed system that transforms market signals into structured investment thesis alerts.

This demo runs entirely in the browser with no backend. All data is pre-generated from the live system and served from static JSON fixtures.

## What You Can Do

- **Browse portfolio** — View five stocks (AAPL, TSLA, NVDA, MSFT, GOOGL) with price charts and fundamentals
- **Read research reports** — Each stock has a detailed analysis with verdict, technicals, risks, and dependencies
- **Run analysis pipeline** — Watch the step-by-step research workflow animate through triage, context retrieval, and deep reasoning
- **Ask questions** — Click suggested questions to see AI-generated portfolio and stock analysis
- **Add/remove stocks** — Modify the watchlist (limited to the five demo tickers)

## Tech Stack

- React 19, Vite, TypeScript
- shadcn/ui + Tailwind CSS v4
- Lightweight Charts (price charts)
- Sonner (toast notifications)

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build
npm run test       # security tests
```

## Updating Fixtures

Fixtures are generated from the live backend using the export script in the [main repo](https://github.com/aadityaahirani/finance-agent):

```bash
# From the finance-agent repo
python scripts/export_fixtures.py --output-dir ../finance-agent-demo/src/api/fixtures
```

## Project Structure

```
src/
  api/
    client.ts        # Routes all API calls to demoClient
    demoClient.ts    # Fixture router with simulated delays
    fixtures/        # 10 JSON fixture files
  components/        # PortfolioSidebar, ResearchPanel, WorkflowStepper, PriceChart, DemoBanner
  components/ui/     # shadcn/ui primitives
  pages/             # PortfolioOverview, StockResearch, NotFound
scripts/
  scan_build.sh      # Post-build security scan
tests/
  security.test.ts   # Credential and network isolation tests
```

## Related

- [Finance Agent (full-stack)](https://github.com/aadityaahirani/finance-agent) — The live system with real data from Finnhub, SEC EDGAR, and LLM reasoning
