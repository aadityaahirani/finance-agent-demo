import { ArrowLeft, Info } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../components/ui/tooltip";
import PriceChart from "../components/PriceChart";

// ─── Types ──────────────────────────────────────────────────────────

interface Metric {
  label: string;
  value: string;
  signal: "positive" | "negative" | "neutral";
}

interface Risk {
  label: string;
  detail: string;
  signal: "positive" | "negative" | "neutral";
}

interface Dependency {
  from: string;
  to: string;
  type: string;
  detail: string;
}

interface KeyLevel {
  label: string;
  value: string;
  methodology: string;
}

export interface StockReport {
  ticker: string;
  companyName: string;
  price: number;
  change: number;
  changePercent: number;
  ytd: string;
  vsBenchmark: string;
  verdict: "Buy" | "Buy on pullback" | "Hold" | "Watch" | "Sell";
  verdictDetail: string;
  whyThisMatters: string[];
  fundamentals: { takeaway: string; metrics: Metric[] };
  technicals: { takeaway: string; metrics: Metric[]; support: string[]; resistance: string[] };
  keyLevels: KeyLevel[];
  risks: { takeaway: string; items: Risk[] };
  dependencies: { takeaway: string; items: Dependency[] };
  dataSources: string[];
}

// ─── Mock Data ──────────────────────────────────────────────────────

export const MOCK_REPORTS: Record<string, StockReport> = {
  AAPL: {
    ticker: "AAPL",
    companyName: "Apple Inc",
    price: 316.83,
    change: 6.80,
    changePercent: 2.19,
    ytd: "+26.7%",
    vsBenchmark: "+14.2% vs S&P 500",
    verdict: "Buy on pullback",
    verdictDetail:
      "Strong services moat with 14.2% YoY growth driving margin expansion. Above key moving averages but 6% above 200-day MA — wait for pullback to $298–305 range.",
    whyThisMatters: [
      "TSMC fab constraints reported Q2 may delay iPhone 17 production — Apple sources 100% of A/M chips from TSMC with ~$28B annual revenue exposure and no backup fabricator.",
      "Services revenue hit 24% of total at 14.2% YoY growth, with 72% gross margin vs 36% hardware — this recurring revenue shift reduces earnings volatility and supports the premium multiple.",
      "6% above 200-day MA ($298) with neutral RSI (52) and MACD bullish crossover — technically healthy but near 52-week high, limiting near-term upside.",
      "EU Digital Markets Act may force App Store fee changes, putting 2–4% of Services revenue at risk — but enforcement timeline extends beyond 2026.",
    ],
    fundamentals: {
      takeaway: "Strong margins, premium valuation justified by services growth",
      metrics: [
        { label: "Revenue Growth", value: "14.2% YoY", signal: "positive" },
        { label: "Gross Margin", value: "46.2%", signal: "positive" },
        { label: "P/E Ratio", value: "34.2x", signal: "neutral" },
        { label: "Free Cash Flow", value: "$108B/yr", signal: "positive" },
        { label: "Debt/Equity", value: "1.87", signal: "neutral" },
        { label: "Div Yield", value: "0.44%", signal: "neutral" },
      ],
    },
    technicals: {
      takeaway: "Bullish trend, not overbought — MACD crossover positive",
      metrics: [
        { label: "200-Day MA", value: "Above ($298)", signal: "positive" },
        { label: "50-Day MA", value: "Above ($310)", signal: "positive" },
        { label: "RSI (14)", value: "52", signal: "neutral" },
        { label: "MACD", value: "Bullish", signal: "positive" },
        { label: "Volume", value: "Avg (62M)", signal: "neutral" },
      ],
      support: ["$300", "$285", "$270"],
      resistance: ["$320", "$335", "$350"],
    },
    keyLevels: [
      { label: "200-day MA", value: "$298", methodology: "Computed from daily closes" },
      { label: "50-day MA", value: "$310", methodology: "Computed from daily closes" },
      { label: "Prior support", value: "$285", methodology: "Jan 2026 bounce level" },
      { label: "Current price", value: "$316", methodology: "6% above 200-day MA" },
    ],
    risks: {
      takeaway: "TSMC sole-source is primary structural risk",
      items: [
        { label: "TSMC dependency", detail: "Sole chip fabricator. Fab capacity constraints reported Q2. No backup fab.", signal: "negative" },
        { label: "EU DMA compliance", detail: "Alt app store fees under regulatory scrutiny. 2–4% Services revenue at risk.", signal: "neutral" },
        { label: "China exposure", detail: "Supply chain diversification to India via Foxconn progressing.", signal: "positive" },
        { label: "Antitrust (DOJ)", detail: "Google search deal ($20B/yr) could be restricted. Minor revenue impact.", signal: "neutral" },
      ],
    },
    dependencies: {
      takeaway: "TSMC sole-source and Google search deal are key relationships",
      items: [
        { from: "TSM", to: "AAPL", type: "supplier", detail: "Sole fabricator for A-series and M-series chips" },
        { from: "GOOGL", to: "AAPL", type: "customer", detail: "~$20B/yr for default search on iOS" },
        { from: "GOOGL", to: "AAPL", type: "competitor", detail: "Android vs iOS platform competition" },
      ],
    },
    dataSources: ["Finnhub", "SEC EDGAR (10-K, 10-Q)", "AI Analysis"],
  },
  TSLA: {
    ticker: "TSLA",
    companyName: "Tesla Inc",
    price: 284.30,
    change: -9.40,
    changePercent: -3.20,
    ytd: "-11.2%",
    vsBenchmark: "-23.7% vs S&P 500",
    verdict: "Watch",
    verdictDetail:
      "FSD robotaxi thesis under direct pressure from Waymo's 5-city, 150K-ride/week operation. Auto margins fell to 16.3% from 19.2% YoY on BYD price competition. Energy storage (+120% YoY) is a bright spot but only 12% of revenue.",
    whyThisMatters: [
      "Waymo expanded to 5 cities with 150K+ weekly paid rides — the most direct competitive challenge to Tesla's FSD robotaxi thesis. Each quarter of Tesla's Level 4 regulatory delay widens Waymo's operational moat.",
      "Auto gross margins fell to 16.3% from 19.2% YoY, driven by BYD's aggressive pricing in Europe and Asia. At 98x P/E, the stock prices in growth that is decelerating (7.8% YoY revenue, down from 24%).",
      "Energy storage (Megapack) grew 120% YoY and is now 12% of total revenue — genuine thesis validation, but at current scale cannot offset the automotive margin compression.",
      "Below both 50-day ($290) and 200-day MA ($295) — a bearish technical configuration. RSI at 38 approaches oversold territory but hasn't reached extreme levels.",
    ],
    fundamentals: {
      takeaway: "Decelerating growth, margin compression — energy is the bright spot",
      metrics: [
        { label: "Revenue Growth", value: "7.8% YoY", signal: "neutral" },
        { label: "Auto Gross Margin", value: "16.3%", signal: "negative" },
        { label: "P/E Ratio", value: "98.4x", signal: "negative" },
        { label: "Energy Revenue", value: "+120% YoY", signal: "positive" },
        { label: "Free Cash Flow", value: "$3.6B/yr", signal: "neutral" },
        { label: "Debt/Equity", value: "0.08", signal: "positive" },
      ],
    },
    technicals: {
      takeaway: "Below both MAs — bearish configuration, approaching oversold",
      metrics: [
        { label: "200-Day MA", value: "Below ($295)", signal: "negative" },
        { label: "50-Day MA", value: "Below ($290)", signal: "negative" },
        { label: "RSI (14)", value: "38", signal: "neutral" },
        { label: "MACD", value: "Bearish", signal: "negative" },
        { label: "Volume", value: "Above avg (95M)", signal: "neutral" },
      ],
      support: ["$270", "$250", "$220"],
      resistance: ["$295", "$310", "$330"],
    },
    keyLevels: [
      { label: "200-day MA", value: "$295", methodology: "Computed from daily closes" },
      { label: "50-day MA", value: "$290", methodology: "Computed from daily closes" },
      { label: "Major support", value: "$270", methodology: "Nov 2025 low" },
      { label: "Current price", value: "$284", methodology: "Below both MAs" },
    ],
    risks: {
      takeaway: "FSD timeline and margin pressure are thesis-critical risks",
      items: [
        { label: "FSD timeline", detail: "Level 4 regulatory approval unclear. Waymo operating commercially in 5 cities with 150K+ weekly rides.", signal: "negative" },
        { label: "Margin pressure", detail: "BYD price competition intensifying globally. Auto margins down 290bps YoY.", signal: "negative" },
        { label: "Energy storage", detail: "Megapack revenue +120% YoY, now 12% of total. Genuine diversification.", signal: "positive" },
        { label: "Leadership risk", detail: "CEO attention divided across Tesla, SpaceX, xAI, and X.", signal: "negative" },
      ],
    },
    dependencies: {
      takeaway: "NVIDIA supplies autonomous driving compute platform",
      items: [
        { from: "NVDA", to: "TSLA", type: "supplier", detail: "NVIDIA DRIVE platform for autonomous driving compute" },
      ],
    },
    dataSources: ["Finnhub", "SEC EDGAR (10-K, 10-Q)", "AI Analysis"],
  },
  NVDA: {
    ticker: "NVDA",
    companyName: "NVIDIA Corp",
    price: 148.21,
    change: -1.19,
    changePercent: -0.80,
    ytd: "+23.5%",
    vsBenchmark: "+11.0% vs S&P 500",
    verdict: "Hold",
    verdictDetail:
      "82% data center GPU share with CUDA ecosystem lock-in for training. Custom silicon (TPU v6) competitive on inference but not training. Fair value at 63x P/E given 122% revenue growth.",
    whyThisMatters: [
      "Google TPU v6 shows competitive inference performance vs H100 — the most credible custom silicon threat to date. But CUDA's software ecosystem advantage for training workloads remains unchallenged.",
      "122% YoY revenue growth is extraordinary for a $3.6T company. Blackwell architecture adoption is ahead of schedule, driving data center revenue to record levels.",
      "Top 5 customers represent 53% of revenue — if any major hyperscaler pulls back on AI capex, the impact would be significant and immediate.",
      "Consolidating above both MAs with neutral RSI (55) — no directional signal. Waiting for next earnings catalyst or hyperscaler capex data.",
    ],
    fundamentals: {
      takeaway: "Exceptional growth, near-peak margins — customer concentration is the risk",
      metrics: [
        { label: "Revenue Growth", value: "122% YoY", signal: "positive" },
        { label: "Gross Margin", value: "74.8%", signal: "positive" },
        { label: "P/E Ratio", value: "62.8x", signal: "neutral" },
        { label: "Free Cash Flow", value: "$42B/yr", signal: "positive" },
        { label: "Customer Conc.", value: "Top 5 = 53%", signal: "negative" },
        { label: "Div Yield", value: "0.02%", signal: "neutral" },
      ],
    },
    technicals: {
      takeaway: "Consolidating above MAs, neutral signals — waiting for catalyst",
      metrics: [
        { label: "200-Day MA", value: "Above ($125)", signal: "positive" },
        { label: "50-Day MA", value: "Above ($142)", signal: "positive" },
        { label: "RSI (14)", value: "55", signal: "neutral" },
        { label: "MACD", value: "Neutral", signal: "neutral" },
        { label: "Volume", value: "Below avg (280M)", signal: "neutral" },
      ],
      support: ["$140", "$125", "$110"],
      resistance: ["$153", "$165", "$180"],
    },
    keyLevels: [
      { label: "200-day MA", value: "$125", methodology: "Computed from daily closes" },
      { label: "50-day MA", value: "$142", methodology: "Computed from daily closes" },
      { label: "Consolidation floor", value: "$140", methodology: "May 2025 support" },
      { label: "Current price", value: "$148", methodology: "18% above 200-day MA" },
    ],
    risks: {
      takeaway: "Custom silicon and capex cycle are the two key threats",
      items: [
        { label: "Custom silicon", detail: "Google TPU v6 competitive on inference. Amazon Trainium expanding. Not yet thesis-breaking for training.", signal: "negative" },
        { label: "Hyperscaler capex", detail: "Early signals of capex deceleration in H2 from MSFT and GOOGL earnings calls.", signal: "neutral" },
        { label: "CUDA ecosystem", detail: "No viable alternative for training workloads. Deep developer lock-in across ML frameworks.", signal: "positive" },
        { label: "Export controls", detail: "China H20 chip is export-compliant. Geopolitical risk manageable at current policy.", signal: "neutral" },
      ],
    },
    dependencies: {
      takeaway: "TSMC fabricates all chips; MSFT and GOOGL are largest customers",
      items: [
        { from: "TSM", to: "NVDA", type: "supplier", detail: "Fabricates all GPU chips including Blackwell" },
        { from: "NVDA", to: "MSFT", type: "supplier", detail: "GPUs for Azure AI infrastructure" },
        { from: "NVDA", to: "GOOGL", type: "supplier", detail: "GPUs for Google Cloud AI services" },
      ],
    },
    dataSources: ["Finnhub", "SEC EDGAR (10-K, 10-Q)", "AI Analysis"],
  },
  MSFT: {
    ticker: "MSFT",
    companyName: "Microsoft Corp",
    price: 467.50,
    change: 5.10,
    changePercent: 1.10,
    ytd: "+11.3%",
    vsBenchmark: "-1.2% vs S&P 500",
    verdict: "Buy on pullback",
    verdictDetail:
      "Strongest AI monetization story: Azure reaccelerated to 31%, Copilot seats +45% QoQ. $72B/yr FCF funds AI investment without dilution. Wait for pullback to $455 support.",
    whyThisMatters: [
      "Azure reaccelerated to 31% growth, reversing a three-quarter deceleration trend — signals genuine AI-driven demand, not a one-time spike.",
      "Copilot seats grew 45% QoQ — the strongest signal yet that enterprise AI monetization works at scale. M365 + GitHub Copilot provide diversified AI revenue streams.",
      "$72B/yr free cash flow funds continued AI infrastructure investment without equity dilution — significant margin of safety.",
      "At 36x P/E with 15%+ revenue growth and 44.8% operating margins, valuation is reasonable for this quality and AI optionality.",
    ],
    fundamentals: {
      takeaway: "Best-in-class margins with AI-driven reacceleration",
      metrics: [
        { label: "Revenue Growth", value: "15.2% YoY", signal: "positive" },
        { label: "Azure Growth", value: "31%", signal: "positive" },
        { label: "P/E Ratio", value: "36.1x", signal: "neutral" },
        { label: "Free Cash Flow", value: "$72B/yr", signal: "positive" },
        { label: "Operating Margin", value: "44.8%", signal: "positive" },
        { label: "Div Yield", value: "0.72%", signal: "neutral" },
      ],
    },
    technicals: {
      takeaway: "Bullish above both MAs with MACD crossover",
      metrics: [
        { label: "200-Day MA", value: "Above ($435)", signal: "positive" },
        { label: "50-Day MA", value: "Above ($458)", signal: "positive" },
        { label: "RSI (14)", value: "58", signal: "neutral" },
        { label: "MACD", value: "Bullish", signal: "positive" },
        { label: "Volume", value: "Avg (22M)", signal: "neutral" },
      ],
      support: ["$455", "$435", "$420"],
      resistance: ["$475", "$490", "$510"],
    },
    keyLevels: [
      { label: "200-day MA", value: "$435", methodology: "Computed from daily closes" },
      { label: "50-day MA", value: "$458", methodology: "Computed from daily closes" },
      { label: "Prior resistance", value: "$455", methodology: "Apr 2025 breakout level" },
      { label: "Current price", value: "$467", methodology: "7% above 200-day MA" },
    ],
    risks: {
      takeaway: "AI capex ROI and Copilot sustainability are key uncertainties",
      items: [
        { label: "AI capex returns", detail: "Heavy infrastructure spending — ROI must materialize in operating margins over next 2–3 quarters.", signal: "neutral" },
        { label: "Copilot adoption", detail: "45% QoQ growth must sustain beyond early enterprise adopters to validate thesis.", signal: "neutral" },
        { label: "Azure competition", detail: "AWS and GCP competing aggressively on AI pricing and custom silicon alternatives.", signal: "neutral" },
        { label: "Antitrust (EU)", detail: "Teams bundling under regulatory scrutiny. Manageable financial impact.", signal: "neutral" },
      ],
    },
    dependencies: {
      takeaway: "NVIDIA GPU supply is critical for Azure AI infrastructure",
      items: [
        { from: "NVDA", to: "MSFT", type: "supplier", detail: "GPUs for Azure AI infrastructure" },
        { from: "MSFT", to: "AAPL", type: "partner", detail: "M365 and Teams on iOS/macOS" },
      ],
    },
    dataSources: ["Finnhub", "SEC EDGAR (10-K, 10-Q)", "AI Analysis"],
  },
  GOOGL: {
    ticker: "GOOGL",
    companyName: "Alphabet Inc",
    price: 191.44,
    change: 0.96,
    changePercent: 0.50,
    ytd: "+9.4%",
    vsBenchmark: "-3.1% vs S&P 500",
    verdict: "Hold",
    verdictDetail:
      "Cheapest mega-cap at 24x P/E. AI Overviews strengthening (not weakening) the search moat. Waymo at 150K rides/week is an undervalued asset. DOJ antitrust is the key uncertainty.",
    whyThisMatters: [
      "AI Overviews are increasing search engagement and commercial query click-through rates — contradicting the bear thesis that AI would disrupt Google Search's revenue model.",
      "Waymo at 150K weekly rides is the clear autonomous driving leader. If valued separately, the unit could be worth $50–100B — currently not reflected in the stock price.",
      "At 24x P/E, GOOGL is the cheapest mega-cap tech stock — the discount reflects DOJ antitrust risk, but structural separation (Chrome/Android) remains unlikely.",
      "Cloud revenue growing at 28% with improving margins. Search + Cloud + Waymo creates a diversified AI portfolio that no competitor can replicate.",
    ],
    fundamentals: {
      takeaway: "Cheapest mega-cap with diversified AI optionality",
      metrics: [
        { label: "Revenue Growth", value: "14.0% YoY", signal: "positive" },
        { label: "Cloud Growth", value: "28%", signal: "positive" },
        { label: "P/E Ratio", value: "24.1x", signal: "positive" },
        { label: "Free Cash Flow", value: "$75B/yr", signal: "positive" },
        { label: "Search Share", value: "91.4%", signal: "positive" },
        { label: "Div Yield", value: "0.45%", signal: "neutral" },
      ],
    },
    technicals: {
      takeaway: "Neutral above both MAs — range-bound, waiting for DOJ clarity",
      metrics: [
        { label: "200-Day MA", value: "Above ($182)", signal: "positive" },
        { label: "50-Day MA", value: "Above ($188)", signal: "positive" },
        { label: "RSI (14)", value: "50", signal: "neutral" },
        { label: "MACD", value: "Neutral", signal: "neutral" },
        { label: "Volume", value: "Avg (25M)", signal: "neutral" },
      ],
      support: ["$185", "$175", "$165"],
      resistance: ["$195", "$205", "$215"],
    },
    keyLevels: [
      { label: "200-day MA", value: "$182", methodology: "Computed from daily closes" },
      { label: "50-day MA", value: "$188", methodology: "Computed from daily closes" },
      { label: "Range floor", value: "$185", methodology: "3-month trading support" },
      { label: "Current price", value: "$191", methodology: "5% above 200-day MA" },
    ],
    risks: {
      takeaway: "DOJ antitrust is the primary overhang; AI search disruption is a secondary watch",
      items: [
        { label: "DOJ antitrust", detail: "Remedies phase expected H2. Structural separation of Chrome/Android unlikely but behavioral restrictions possible.", signal: "negative" },
        { label: "AI search competition", detail: "Perplexity, OpenAI SearchGPT at <2% share but trend matters more than current level.", signal: "neutral" },
        { label: "Waymo economics", detail: "Clear operational leader but path to profitability at scale remains unproven.", signal: "neutral" },
        { label: "EU DMA", detail: "Digital Markets Act compliance costs manageable. No structural threat.", signal: "neutral" },
      ],
    },
    dependencies: {
      takeaway: "AAPL search deal ($20B/yr) is the most material relationship",
      items: [
        { from: "GOOGL", to: "AAPL", type: "customer", detail: "~$20B/yr for default search on iOS" },
        { from: "NVDA", to: "GOOGL", type: "supplier", detail: "GPUs for Cloud AI services" },
        { from: "GOOGL", to: "AAPL", type: "competitor", detail: "Android vs iOS platform competition" },
      ],
    },
    dataSources: ["Finnhub", "SEC EDGAR (10-K, 10-Q)", "AI Analysis"],
  },
};

// ─── Sub-components ──────────────────────────────────────────────────

function SignalDot({ signal }: { signal: "positive" | "negative" | "neutral" }) {
  const color =
    signal === "positive" ? "bg-green-500"
    : signal === "negative" ? "bg-red-500"
    : "bg-yellow-500";
  return <span className={`inline-block h-1.5 w-1.5 rounded-full ${color} shrink-0 mt-[5px]`} />;
}

const verdictColor: Record<string, string> = {
  Buy: "text-green-700",
  "Buy on pullback": "text-green-700",
  Hold: "text-yellow-700",
  Watch: "text-orange-600",
  Sell: "text-red-600",
};

function CardTakeaway({ text, tooltip }: { text: string; tooltip?: string }) {
  return (
    <div className="flex items-start gap-1.5 mb-2 pb-2 border-b border-dashed">
      <p className="text-xs text-muted-foreground italic flex-1">{text}</p>
      {tooltip && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="h-3 w-3 text-muted-foreground/40 shrink-0 mt-0.5 cursor-help" />
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-60 text-xs">
            {tooltip}
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}

function MetricsCard({
  title,
  takeaway,
  metrics,
  children,
}: {
  title: string;
  takeaway: string;
  metrics: Metric[];
  children?: React.ReactNode;
}) {
  return (
    <Card className="text-sm">
      <CardHeader className="pb-2 pt-3 px-4">
        <CardTitle className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3">
        <CardTakeaway text={takeaway} />
        <div className="space-y-1.5">
          {metrics.map((item, i) => (
            <div key={i} className="flex items-start gap-2">
              <SignalDot signal={item.signal} />
              <span className="text-xs flex-1">{item.label}</span>
              <span className="text-xs font-mono tabular-nums font-medium">{item.value}</span>
            </div>
          ))}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

function KeyLevelsPanel({ levels }: { levels: KeyLevel[] }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Key Levels
        </h3>
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="h-3 w-3 text-muted-foreground/40 cursor-help" />
          </TooltipTrigger>
          <TooltipContent side="bottom" className="max-w-60 text-xs">
            Moving averages computed from daily closes. Support/resistance from historical price action where price bounced or reversed.
          </TooltipContent>
        </Tooltip>
      </div>
      {levels.map((level, i) => (
        <div key={i} className="flex items-baseline justify-between gap-2">
          <span className="text-xs text-muted-foreground">{level.label}</span>
          <span className="text-xs font-mono tabular-nums font-semibold">{level.value}</span>
        </div>
      ))}
      <p className="text-[10px] text-muted-foreground/60 pt-1">
        {levels[0]?.methodology}
      </p>
    </div>
  );
}

function RisksCard({ takeaway, risks }: { takeaway: string; risks: Risk[] }) {
  return (
    <Card className="text-sm">
      <CardHeader className="pb-2 pt-3 px-4">
        <CardTitle className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Structural Risks
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3">
        <CardTakeaway text={takeaway} />
        <div className="space-y-2">
          {risks.map((risk, i) => (
            <div key={i} className="flex items-start gap-2">
              <SignalDot signal={risk.signal} />
              <div className="min-w-0">
                <span className="text-xs font-medium">{risk.label}</span>
                <span className="text-xs text-muted-foreground"> — {risk.detail}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function DependenciesCard({ takeaway, deps }: { takeaway: string; deps: Dependency[] }) {
  const arrow: Record<string, string> = {
    supplier: "→", customer: "→", competitor: "↔", partner: "↔",
  };
  const typeColor: Record<string, string> = {
    supplier: "text-green-600", customer: "text-blue-600",
    competitor: "text-red-600", partner: "text-purple-600",
  };

  return (
    <Card className="text-sm">
      <CardHeader className="pb-2 pt-3 px-4">
        <CardTitle className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Dependencies
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3">
        <CardTakeaway text={takeaway} />
        <div className="space-y-2">
          {deps.map((dep, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs">
              <span className="font-mono font-semibold shrink-0">{dep.from}</span>
              <span className="text-muted-foreground shrink-0">{arrow[dep.type] ?? "→"}</span>
              <span className="font-mono font-semibold shrink-0">{dep.to}</span>
              <span className={`shrink-0 ${typeColor[dep.type] ?? "text-muted-foreground"}`}>
                ({dep.type})
              </span>
              <span className="text-muted-foreground break-words">{dep.detail}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function NoReportFound({ ticker }: { ticker: string }) {
  return (
    <div className="text-center py-16 space-y-3">
      <p className="text-lg font-medium font-mono">{ticker}</p>
      <p className="text-muted-foreground text-sm">
        Research not available. In the full version, this runs live analysis
        using Finnhub data, SEC EDGAR filings, and AI reasoning.
      </p>
      <p className="text-xs text-muted-foreground">
        Demo reports: AAPL, TSLA, NVDA, MSFT, GOOGL
      </p>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────

export default function StockResearch() {
  const { ticker: paramTicker } = useParams<{ ticker: string }>();
  const navigate = useNavigate();

  const ticker = paramTicker?.toUpperCase() ?? "";
  const report = MOCK_REPORTS[ticker];

  return (
    <TooltipProvider>
      <div className="max-w-4xl mx-auto py-4 px-6">
        {/* Back */}
        <Button
          variant="ghost"
          size="sm"
          className="cursor-pointer -ml-2 mb-3"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Portfolio
        </Button>

        {!report ? (
          <NoReportFound ticker={ticker} />
        ) : (
          <>
            {/* Header — single line: ticker, name, price, change, ytd */}
            <div className="flex items-baseline gap-3 mb-1">
              <span className="font-mono font-bold text-xl">{report.ticker}</span>
              <span className="text-sm text-muted-foreground">{report.companyName}</span>
              <span className="font-mono text-xl tabular-nums">${report.price.toFixed(2)}</span>
              <span className={`font-mono text-sm tabular-nums ${
                report.changePercent >= 0 ? "text-green-600" : "text-red-600"
              }`}>
                {report.change >= 0 ? "+" : ""}${report.change.toFixed(2)} ({report.changePercent >= 0 ? "+" : ""}{report.changePercent.toFixed(2)}%)
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              YTD {report.ytd} · {report.vsBenchmark} · Sources: {report.dataSources.join(", ")}
            </p>

            {/* Chart + Key Levels side by side */}
            <div className="flex gap-4 mb-4">
              <div className="flex-1 min-w-0">
                <PriceChart ticker={report.ticker} height={180} />
              </div>
              <div className="w-44 shrink-0 pt-1">
                <KeyLevelsPanel levels={report.keyLevels} />
              </div>
            </div>

            {/* Verdict */}
            <div className="mb-4">
              <span className={`text-sm font-semibold ${verdictColor[report.verdict] ?? ""}`}>
                {report.verdict}
              </span>
              <span className="text-sm text-muted-foreground"> — </span>
              <span className="text-sm text-muted-foreground">{report.verdictDetail}</span>
            </div>

            {/* 2x2 Cards: Fundamentals, Technicals, Risks, Dependencies */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <MetricsCard
                title="Fundamentals"
                takeaway={report.fundamentals.takeaway}
                metrics={report.fundamentals.metrics}
              />
              <MetricsCard
                title="Technicals"
                takeaway={report.technicals.takeaway}
                metrics={report.technicals.metrics}
              >
                <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t">
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-0.5">Support</p>
                    <p className="font-mono text-[11px] tabular-nums text-green-600">
                      {report.technicals.support.join("  ")}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-0.5">Resistance</p>
                    <p className="font-mono text-[11px] tabular-nums text-red-600">
                      {report.technicals.resistance.join("  ")}
                    </p>
                  </div>
                </div>
              </MetricsCard>
              <RisksCard takeaway={report.risks.takeaway} risks={report.risks.items} />
              <DependenciesCard takeaway={report.dependencies.takeaway} deps={report.dependencies.items} />
            </div>
          </>
        )}
      </div>
    </TooltipProvider>
  );
}
