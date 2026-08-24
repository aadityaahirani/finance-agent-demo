/**
 * Demo API client — serves static fixture data with simulated delays.
 * No network requests are made. All data is imported statically from JSON fixtures.
 */

import watchlistData from "./fixtures/watchlist.json";
import thesesData from "./fixtures/theses.json";
import graphData from "./fixtures/graph.json";
import alertsData from "./fixtures/alerts.json";
import evaluationsData from "./fixtures/evaluations.json";
import proposalsData from "./fixtures/proposals.json";
import researchData from "./fixtures/research.json";
import stockDetailsData from "./fixtures/stockDetails.json";

type ThesesMap = Record<string, {
  id: string;
  ticker: string;
  thesis_text: string;
  created_at: string;
  updated_at: string;
  evaluation?: { summary: string };
}>;

type EvaluationsMap = Record<string, { id: string; created_at: string; summary: string }[]>;

type ResearchMap = Record<string, {
  steps: { name: string; model: string | null; duration_ms: number; result: string }[];
  result: {
    impact_score: number;
    confidence: number;
    action: string;
    summary: string;
    dependency_path: string;
    thesis_assumption_challenged: string;
  };
}>;

type StockDetailsMap = Record<string, {
  ticker: string;
  company_name: string;
  sector: string;
  industry: string;
  current_price: number;
  change: number;
  percent_change: number;
  market_cap: string;
  pe_ratio: number;
  dividend_yield: number;
  week52_low: number;
  week52_high: number;
  sparkline: number[];
}>;

const theses = thesesData as ThesesMap;
const evaluations = evaluationsData as EvaluationsMap;
const research = researchData as ResearchMap;
const stockDetails = stockDetailsData as StockDetailsMap;

// Mutable local state for demo interactions
let localWatchlist = [...watchlistData];
let localProposals = [...proposalsData];

const KNOWN_TICKERS = new Set(["AAPL", "NVDA", "MSFT", "TSLA", "GOOGL"]);

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Active research simulations — keyed by ticker.
 * Components can subscribe to step updates via onResearchStep callback.
 */
export type ResearchStepCallback = (
  ticker: string,
  stepIndex: number,
  step: { name: string; model: string | null; duration_ms: number; result: string },
  done: boolean
) => void;

let researchStepCallback: ResearchStepCallback | null = null;

export function onResearchStep(cb: ResearchStepCallback): () => void {
  researchStepCallback = cb;
  return () => {
    if (researchStepCallback === cb) researchStepCallback = null;
  };
}

/**
 * Route API paths to fixture data with simulated delays.
 */
export async function demoRequest<T>(path: string, options?: RequestInit): Promise<T> {
  // Simulate network latency
  await delay(200 + Math.random() * 300);

  const method = options?.method?.toUpperCase() ?? "GET";

  // --- Watchlist ---
  if (path === "/api/watchlist" && method === "GET") {
    return structuredClone(localWatchlist) as T;
  }

  if (path === "/api/watchlist" && method === "POST") {
    const body = JSON.parse(options?.body as string);
    const ticker = (body.ticker as string).toUpperCase();
    if (!KNOWN_TICKERS.has(ticker)) {
      throw new Error("API 400: Stock not available in demo mode. Try AAPL, NVDA, MSFT, TSLA, or GOOGL.");
    }
    if (localWatchlist.find((s) => s.ticker === ticker)) {
      throw new Error("API 409: Stock already in watchlist");
    }
    const stock = watchlistData.find((s) => s.ticker === ticker);
    if (stock) localWatchlist.push({ ...stock });
    return { success: true } as T;
  }

  if (path.match(/^\/api\/watchlist\/[A-Z]+$/) && method === "DELETE") {
    const ticker = path.split("/").pop()!;
    localWatchlist = localWatchlist.filter((s) => s.ticker !== ticker);
    return { success: true } as T;
  }

  // --- Graph ---
  if (path === "/api/graph" && method === "GET") {
    return structuredClone(graphData) as T;
  }

  if (path === "/api/graph/all" && method === "GET") {
    return structuredClone(graphData) as T;
  }

  if (path === "/api/graph/proposals" && method === "GET") {
    return structuredClone(localProposals.filter((p) => p.status === "proposed")) as T;
  }

  // --- Edge approval/rejection ---
  const edgeApproveMatch = path.match(/^\/api\/graph\/edges\/(.+)\/approve$/);
  if (edgeApproveMatch && method === "POST") {
    const edgeId = edgeApproveMatch[1];
    const proposal = localProposals.find((p) => p.id === edgeId);
    if (proposal) proposal.status = "approved";
    return { success: true } as T;
  }

  const edgeRejectMatch = path.match(/^\/api\/graph\/edges\/(.+)\/reject$/);
  if (edgeRejectMatch && method === "POST") {
    const edgeId = edgeRejectMatch[1];
    const proposal = localProposals.find((p) => p.id === edgeId);
    if (proposal) proposal.status = "rejected";
    return { success: true } as T;
  }

  // --- Thesis ---
  const thesisGetMatch = path.match(/^\/api\/thesis\/([A-Z]+)$/);
  if (thesisGetMatch && method === "GET") {
    const ticker = thesisGetMatch[1];
    const thesis = theses[ticker];
    if (!thesis) throw new Error("API 404: No thesis found");
    return structuredClone(thesis) as T;
  }

  if (thesisGetMatch && method === "PUT") {
    const ticker = thesisGetMatch[1];
    const body = JSON.parse(options?.body as string);
    if (theses[ticker]) {
      theses[ticker] = {
        ...theses[ticker],
        thesis_text: body.thesis_text,
        updated_at: new Date().toISOString(),
      };
    }
    // Simulate evaluation delay
    await delay(1500);
    return structuredClone(theses[ticker] ?? { success: true }) as T;
  }

  // --- Evaluations ---
  const evalMatch = path.match(/^\/api\/thesis\/([A-Z]+)\/evaluations$/);
  if (evalMatch && method === "GET") {
    const ticker = evalMatch[1];
    return structuredClone(evaluations[ticker] ?? []) as T;
  }

  // --- Alerts ---
  if (path.match(/^\/api\/alerts\?/) && method === "GET") {
    return structuredClone(alertsData) as T;
  }

  const alertTickerMatch = path.match(/^\/api\/alerts\/([A-Z]+)/);
  if (alertTickerMatch && method === "GET") {
    const ticker = alertTickerMatch[1];
    return structuredClone(
      alertsData.filter((a) => a.ticker === ticker)
    ) as T;
  }

  // --- Trigger research ---
  const triggerMatch = path.match(/^\/api\/trigger\/([A-Z]+)$/);
  if (triggerMatch && method === "POST") {
    const ticker = triggerMatch[1];
    const steps = research[ticker]?.steps;
    if (steps && researchStepCallback) {
      // Simulate step-by-step pipeline
      for (let i = 0; i < steps.length; i++) {
        researchStepCallback(ticker, i, steps[i], false);
        await delay(steps[i].duration_ms);
      }
      researchStepCallback(ticker, steps.length - 1, steps[steps.length - 1], true);
    } else if (steps) {
      // No callback registered — just wait total duration
      const total = steps.reduce((sum, s) => sum + s.duration_ms, 0);
      await delay(total);
    }
    return structuredClone(research[ticker]?.result ?? { success: true }) as T;
  }

  // --- Health ---
  if (path === "/health") {
    return { status: "demo" } as T;
  }

  throw new Error(`Demo: unhandled route ${method} ${path}`);
}

/** Get stock detail data (used by enhanced StockDetail page) */
export function getStockDetail(ticker: string) {
  return stockDetails[ticker] ?? null;
}

/** Get research fixture for a ticker */
export function getResearchFixture(ticker: string) {
  return research[ticker] ?? null;
}

/** Get sparkline data for a ticker */
export function getSparkline(ticker: string): number[] {
  const stock = watchlistData.find((s) => s.ticker === ticker);
  return (stock as Record<string, unknown>)?.sparkline as number[] ?? [];
}

/** Reset demo state (useful for testing) */
export function resetDemoState(): void {
  localWatchlist = [...watchlistData];
  localProposals = [...proposalsData];
}
