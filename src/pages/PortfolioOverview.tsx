import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Card, CardContent } from "../components/ui/card";

// ─── Types ─────────────────────────────────────────────────────────

interface Position {
  ticker: string;
  companyName: string;
  price: number;
  changePercent: number;
  verdict: "Buy" | "Buy on pullback" | "Hold" | "Watch" | "Sell";
  signal: string;
  spotlight?: string;
}

interface RecentEvent {
  id: string;
  date: string;
  ticker: string;
  message: string;
}

// ─── Mock Data ─────────────────────────────────────────────────────

const POSITIONS: Position[] = [
  {
    ticker: "TSLA",
    companyName: "Tesla Inc",
    price: 284.30,
    changePercent: -3.20,
    verdict: "Watch",
    signal: "FSD thesis challenged by Waymo's 5-city expansion. Below 200-day MA ($295).",
    spotlight:
      "Waymo expanded to 5 cities with 150K+ weekly paid rides — the strongest competitive signal against Tesla's FSD robotaxi thesis. Auto margins fell to 16.3% from 19.2% YoY as BYD price competition intensifies globally.",
  },
  {
    ticker: "NVDA",
    companyName: "NVIDIA Corp",
    price: 148.21,
    changePercent: -0.80,
    verdict: "Hold",
    signal: "CUDA moat intact. Google TPU v6 competitive on inference, not training.",
  },
  {
    ticker: "AAPL",
    companyName: "Apple Inc",
    price: 316.83,
    changePercent: 2.19,
    verdict: "Buy on pullback",
    signal: "Services 14.2% YoY growth driving margin expansion. 6% above 200-day MA ($298).",
  },
  {
    ticker: "MSFT",
    companyName: "Microsoft Corp",
    price: 467.50,
    changePercent: 1.10,
    verdict: "Buy on pullback",
    signal: "Azure reaccelerated to 31%. Copilot seats +45% QoQ validates AI monetization.",
  },
  {
    ticker: "GOOGL",
    companyName: "Alphabet Inc",
    price: 191.44,
    changePercent: 0.50,
    verdict: "Hold",
    signal: "AI Overviews strengthening search moat. Cheapest mega-cap at 24x P/E. DOJ ongoing.",
  },
];

const RECENT_EVENTS: RecentEvent[] = [
  { id: "1", date: "Jun 13", ticker: "TSLA", message: "Waymo expansion to 5th city — challenges FSD robotaxi thesis timeline" },
  { id: "2", date: "Jun 13", ticker: "AAPL", message: "TSMC reports Q2 fab capacity constraints — AAPL sole-source risk" },
  { id: "3", date: "Jun 12", ticker: "NVDA", message: "Google TPU v6 benchmarks competitive on inference workloads" },
  { id: "4", date: "Jun 12", ticker: "MSFT", message: "Copilot seats grew 45% QoQ — strongest AI monetization signal" },
];

// ─── Helpers ────────────────────────────────────────────────────────

const verdictOrder: Record<string, number> = {
  Sell: 0, Watch: 1, "Buy on pullback": 2, Buy: 3, Hold: 4,
};

const verdictColor: Record<string, string> = {
  Buy: "text-green-700",
  "Buy on pullback": "text-green-700",
  Hold: "text-yellow-700",
  Watch: "text-orange-600",
  Sell: "text-red-600",
};

function sortedPositions(positions: Position[]): Position[] {
  return [...positions].sort(
    (a, b) => (verdictOrder[a.verdict] ?? 5) - (verdictOrder[b.verdict] ?? 5)
  );
}

// ─── Components ────────────────────────────────────────────────────

function SpotlightCard({ position }: { position: Position }) {
  const navigate = useNavigate();

  return (
    <div className="mb-8">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        What needs attention
      </h3>
      <Card
        className="cursor-pointer hover:border-orange-300 transition-colors"
        onClick={() => navigate(`/research/${position.ticker}`)}
      >
        <CardContent className="py-4 px-5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className={`text-sm font-semibold ${verdictColor[position.verdict]}`}>
                {position.verdict}
              </span>
              <span className="text-muted-foreground">·</span>
              <span className="font-mono font-semibold text-sm">{position.ticker}</span>
              <span className="text-sm text-muted-foreground">{position.companyName}</span>
              <span className="font-mono text-sm tabular-nums">${position.price.toFixed(2)}</span>
              <span className={`font-mono text-sm tabular-nums ${
                position.changePercent >= 0 ? "text-green-600" : "text-red-600"
              }`}>
                ({position.changePercent >= 0 ? "+" : ""}{position.changePercent.toFixed(2)}%)
              </span>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {position.spotlight}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function HoldingRow({ position }: { position: Position }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/research/${position.ticker}`)}
      className="flex items-start gap-4 py-3 border-b last:border-b-0 cursor-pointer hover:bg-accent/30 -mx-1 px-1 rounded transition-colors"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-0.5">
          <span className="font-mono font-semibold text-sm w-14">
            {position.ticker}
          </span>
          <span className="text-sm text-muted-foreground truncate">
            {position.companyName}
          </span>
          <div className="ml-auto flex items-center gap-3">
            <span className="font-mono text-sm tabular-nums">
              ${position.price.toFixed(2)}
            </span>
            <span
              className={`font-mono text-sm tabular-nums w-16 text-right ${
                position.changePercent >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {position.changePercent >= 0 ? "+" : ""}
              {position.changePercent.toFixed(2)}%
            </span>
            <span
              className={`text-sm font-semibold w-28 text-right ${verdictColor[position.verdict] ?? ""}`}
            >
              {position.verdict}
            </span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground ml-[4.25rem]">
          {position.signal}
        </p>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────

export default function PortfolioOverview() {
  const navigate = useNavigate();
  const sorted = sortedPositions(POSITIONS);
  const spotlightStock = sorted.find(
    (p) => p.verdict === "Watch" || p.verdict === "Sell"
  );

  return (
    <div className="max-w-3xl mx-auto py-8 px-6">
      {spotlightStock?.spotlight && (
        <SpotlightCard position={spotlightStock} />
      )}

      <div className="mb-8">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Your Holdings
        </h3>
        <div>
          {sorted.map((pos) => (
            <HoldingRow key={pos.ticker} position={pos} />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Recent Events
        </h3>
        <div className="space-y-2">
          {RECENT_EVENTS.map((event) => (
            <div
              key={event.id}
              onClick={() => navigate(`/research/${event.ticker}`)}
              className="flex items-center gap-3 text-sm cursor-pointer hover:bg-accent/30 -mx-1 px-1 py-1.5 rounded transition-colors"
            >
              <span className="text-xs text-muted-foreground w-12 shrink-0">
                {event.date}
              </span>
              <Badge variant="outline" className="font-mono text-xs shrink-0">
                {event.ticker}
              </Badge>
              <span className="text-muted-foreground">{event.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
