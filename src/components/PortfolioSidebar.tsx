import { Info, Plus, X } from "lucide-react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Input } from "./ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";

interface Position {
  ticker: string;
  price: number;
  changePercent: number;
  verdict: string;
}

const POSITIONS: Position[] = [
  { ticker: "TSLA", price: 284.30, changePercent: -3.20, verdict: "Watch" },
  { ticker: "NVDA", price: 148.21, changePercent: -0.80, verdict: "Hold" },
  { ticker: "AAPL", price: 316.83, changePercent: 2.19, verdict: "Buy on pullback" },
  { ticker: "MSFT", price: 467.50, changePercent: 1.10, verdict: "Buy on pullback" },
  { ticker: "GOOGL", price: 191.44, changePercent: 0.50, verdict: "Hold" },
];

interface VerdictGroup {
  label: string;
  description: string;
  verdicts: string[];
}

const GROUPS: VerdictGroup[] = [
  {
    label: "Watch",
    description: "Thesis under pressure. Monitor for further deterioration before acting.",
    verdicts: ["Watch", "Sell"],
  },
  {
    label: "Buy",
    description: "Favorable risk/reward. Accumulate at current price or on pullbacks to key support levels.",
    verdicts: ["Buy", "Buy on pullback"],
  },
  {
    label: "Hold",
    description: "Thesis intact. Maintain position, no action needed at current levels.",
    verdicts: ["Hold"],
  },
];

export default function PortfolioSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showAdd, setShowAdd] = useState(false);
  const [addValue, setAddValue] = useState("");

  const activeTicker = location.pathname.startsWith("/research/")
    ? location.pathname.split("/research/")[1]?.toUpperCase()
    : null;

  const handleAdd = () => {
    const t = addValue.trim().toUpperCase();
    if (t) {
      navigate(`/research/${t}`);
      setAddValue("");
      setShowAdd(false);
    }
  };

  return (
    <TooltipProvider>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between px-4 py-3">
          <h2
            className="text-sm font-semibold text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground"
            onClick={() => navigate("/")}
          >
            Portfolio
          </h2>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="text-muted-foreground hover:text-foreground cursor-pointer"
          >
            {showAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </button>
        </div>

        {showAdd && (
          <div className="px-3 pb-2">
            <Input
              placeholder="Ticker..."
              value={addValue}
              onChange={(e) => setAddValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              className="h-7 text-xs font-mono"
              autoFocus
            />
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {POSITIONS.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-muted-foreground">No stocks yet.</p>
              <p className="text-xs text-muted-foreground mt-1">
                Search above or click + to add your first stock.
              </p>
            </div>
          ) : (
            <div className="px-1">
              {GROUPS.map((group) => {
                const stocks = POSITIONS.filter((p) =>
                  group.verdicts.includes(p.verdict)
                );
                if (stocks.length === 0) return null;

                return (
                  <div key={group.label} className="mb-3">
                    <div className="flex items-center gap-1 px-3 mb-1">
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                        {group.label}
                      </span>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-3 w-3 text-muted-foreground/50 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent side="right" className="max-w-52">
                          {group.description}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    {stocks.map((pos) => (
                      <button
                        key={pos.ticker}
                        onClick={() => navigate(`/research/${pos.ticker}`)}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded text-left cursor-pointer transition-colors ${
                          activeTicker === pos.ticker
                            ? "bg-accent text-accent-foreground"
                            : "hover:bg-accent/50"
                        }`}
                      >
                        <span className="font-mono font-semibold text-sm">
                          {pos.ticker}
                        </span>
                        <div className="text-right">
                          <span className="font-mono text-xs tabular-nums">
                            ${pos.price.toFixed(2)}
                          </span>
                          <span
                            className={`font-mono text-xs tabular-nums ml-2 ${
                              pos.changePercent >= 0
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {pos.changePercent >= 0 ? "+" : ""}
                            {pos.changePercent.toFixed(2)}%
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
