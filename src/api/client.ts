import { demoRequest } from "./demoClient";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  return demoRequest<T>(path, options);
}

// Watchlist
export const getWatchlist = () => request<unknown[]>("/api/watchlist");
export const addStock = (ticker: string) =>
  request("/api/watchlist", {
    method: "POST",
    body: JSON.stringify({ ticker }),
  });
export const removeStock = (ticker: string) =>
  request(`/api/watchlist/${ticker}`, { method: "DELETE" });

// Graph
export const getGraph = () => request<unknown>("/api/graph");
export const getGraphAll = () => request<unknown>("/api/graph/all");
export const getProposals = () => request<unknown[]>("/api/graph/proposals");
export const approveEdge = (edgeId: string) =>
  request(`/api/graph/edges/${edgeId}/approve`, { method: "POST" });
export const rejectEdge = (edgeId: string) =>
  request(`/api/graph/edges/${edgeId}/reject`, { method: "POST" });

// Thesis
export const getThesis = (ticker: string) =>
  request<unknown>(`/api/thesis/${ticker}`);
export const upsertThesis = (ticker: string, thesisText: string) =>
  request(`/api/thesis/${ticker}`, {
    method: "PUT",
    body: JSON.stringify({ thesis_text: thesisText }),
  });

// Evaluations
export const getEvaluations = (ticker: string) =>
  request<{ id: string; created_at: string; summary: string }[]>(
    `/api/thesis/${ticker}/evaluations`
  );

// Alerts
export const getAlerts = (limit = 50) =>
  request<unknown[]>(`/api/alerts?limit=${limit}`);
export const getAlertsForTicker = (ticker: string, limit = 50) =>
  request<unknown[]>(`/api/alerts/${ticker}?limit=${limit}`);

// Trigger
export const triggerResearch = (ticker: string) =>
  request(`/api/trigger/${ticker}`, { method: "POST" });
