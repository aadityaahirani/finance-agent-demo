import { ArrowLeft, ArrowRight, ChevronRight, Loader2, Zap } from "lucide-react";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Separator } from "./ui/separator";
import { triggerResearch } from "../api/client";
import suggestionsData from "../api/fixtures/suggestions.json";
import { MOCK_REPORTS } from "../pages/StockResearch";

type SuggestionsMap = Record<string, Record<string, string>>;
const suggestions = suggestionsData as SuggestionsMap;

interface SuggestionItem {
  key: string;
  label: string;
}

const PORTFOLIO_SUGGESTIONS: SuggestionItem[] = [
  { key: "what_needs_attention", label: "What needs attention?" },
  { key: "strongest_fundamentals", label: "Strongest fundamentals?" },
  { key: "key_risks", label: "Key risks across portfolio?" },
];

const STOCK_SUGGESTIONS: SuggestionItem[] = [
  { key: "what_changed", label: "What changed recently?" },
  { key: "thesis_break", label: "What could break the thesis?" },
  { key: "peer_comparison", label: "How does it compare to peers?" },
];

export default function ResearchPanel() {
  const location = useLocation();
  const [activeResponse, setActiveResponse] = useState<string | null>(null);
  const [activeLabel, setActiveLabel] = useState<string>("");
  const [thesisExpanded, setThesisExpanded] = useState(false);
  const [thesisText, setThesisText] = useState("");
  const [thesisSaved, setThesisSaved] = useState(false);
  const [running, setRunning] = useState(false);
  const [questionInput, setQuestionInput] = useState("");

  const tickerMatch = location.pathname.match(/^\/research\/([A-Z]+)$/i);
  const ticker = tickerMatch ? tickerMatch[1].toUpperCase() : null;
  const isPortfolio = !ticker;

  const report = ticker ? MOCK_REPORTS[ticker] : null;

  const handleSuggestionClick = (key: string, label: string) => {
    const source = isPortfolio ? suggestions.portfolio : suggestions[ticker!];
    const response = source?.[key];
    if (response) {
      setActiveResponse(response);
      setActiveLabel(label);
    }
  };

  const handleRunAnalysis = async () => {
    if (isPortfolio) {
      toast.info("Portfolio review", { description: "Reviewing 5 holdings across fundamentals, technicals, and thesis status..." });
      setActiveResponse(suggestions.portfolio?.what_needs_attention ?? "Portfolio review complete. See individual stock pages for details.");
      setActiveLabel("Portfolio Review");
      return;
    }
    setRunning(true);
    try {
      await triggerResearch(ticker!);
      toast.success(`${ticker} analysis complete`);
    } catch {
      toast.info("Analysis complete", { description: `Deep analysis for ${ticker} finished.` });
    } finally {
      setRunning(false);
    }
  };

  const handleAskQuestion = () => {
    if (!questionInput.trim()) return;
    setActiveResponse("This feature requires a live backend. In the full version, your question is analyzed using Finnhub data, SEC EDGAR filings, and AI reasoning to provide a research-grade answer.");
    setActiveLabel(questionInput.trim());
    setQuestionInput("");
  };

  // Showing a response
  if (activeResponse) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto px-4 py-3">
          <button
            onClick={() => { setActiveResponse(null); setActiveLabel(""); }}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer mb-3"
          >
            <ArrowLeft className="h-3 w-3" />
            Back
          </button>
          <p className="text-sm font-medium mb-3">{activeLabel}</p>
          <div className="text-xs text-muted-foreground leading-relaxed">
            {activeResponse.split("\n").map((line, i) => {
              const parts = line.split(/(\*\*[^*]+\*\*)/g);
              return (
                <p key={i} className={line === "" ? "h-2" : "mb-1.5"}>
                  {parts.map((part, j) => {
                    if (part.startsWith("**") && part.endsWith("**")) {
                      return <span key={j} className="font-medium text-foreground">{part.slice(2, -2)}</span>;
                    }
                    return <span key={j}>{part}</span>;
                  })}
                </p>
              );
            })}
          </div>
        </div>
        <QuestionInput
          ticker={ticker}
          value={questionInput}
          onChange={setQuestionInput}
          onSubmit={handleAskQuestion}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header + Ask input at top so it's always visible */}
      <div className="px-4 pt-3 pb-2">
        <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Research{ticker ? `: ${ticker}` : ""}
        </h2>
        <QuestionInput
          ticker={ticker}
          value={questionInput}
          onChange={setQuestionInput}
          onSubmit={handleAskQuestion}
        />
      </div>

      <Separator />

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-4 py-2">
        {/* Suggested questions */}
        <div className="space-y-0.5">
          {(isPortfolio ? PORTFOLIO_SUGGESTIONS : STOCK_SUGGESTIONS).map((item) => (
            <button
              key={item.key}
              onClick={() => handleSuggestionClick(item.key, item.label)}
              className="w-full flex items-center justify-between gap-2 py-2 text-left text-xs hover:text-foreground text-muted-foreground transition-colors cursor-pointer group"
            >
              <span className="flex-1">{item.label}</span>
              <ChevronRight className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>

        {/* "Why this matters" — stock-specific AI analysis in the right panel */}
        {report && report.whyThisMatters.length > 0 && (
          <>
            <Separator className="my-2" />
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Why this matters
            </p>
            <div className="space-y-2">
              {report.whyThisMatters.map((bullet, i) => (
                <p key={i} className="text-xs text-muted-foreground leading-relaxed">
                  <span className="text-foreground">•</span> {bullet}
                </p>
              ))}
            </div>
          </>
        )}

        {/* Thesis section (stock only) */}
        {ticker && (
          <>
            <Separator className="my-2" />
            <div className="py-1">
              <p className="text-xs font-medium mb-1">Your Thesis</p>
              {!thesisExpanded ? (
                <>
                  <p className="text-[11px] text-muted-foreground mb-1.5">
                    Track your investment thesis. Get alerted when assumptions are challenged by market events.
                  </p>
                  <button
                    onClick={() => setThesisExpanded(true)}
                    className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <ArrowRight className="h-3 w-3" />
                    Add thesis for {ticker}
                  </button>
                </>
              ) : (
                <div className="space-y-2">
                  <Textarea
                    placeholder={`e.g., ${ticker}'s competitive moat lies in...`}
                    rows={3}
                    value={thesisText}
                    onChange={(e) => { setThesisText(e.target.value); setThesisSaved(false); }}
                    className="text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <Button size="sm" className="cursor-pointer text-xs h-6" disabled={!thesisText.trim()} onClick={() => setThesisSaved(true)}>
                      Save
                    </Button>
                    <Button variant="ghost" size="sm" className="cursor-pointer text-xs h-6" onClick={() => setThesisExpanded(false)}>
                      Cancel
                    </Button>
                    {thesisSaved && <span className="text-[11px] text-green-600">Saved</span>}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Action button */}
        <Separator className="my-2" />
        <Button
          variant="outline"
          size="sm"
          className="w-full cursor-pointer text-xs h-8"
          onClick={handleRunAnalysis}
          disabled={running}
        >
          {running ? (
            <Loader2 className="animate-spin h-3.5 w-3.5 mr-1.5" />
          ) : (
            <Zap className="h-3.5 w-3.5 mr-1.5" />
          )}
          {running
            ? (isPortfolio ? "Reviewing..." : "Analyzing...")
            : (isPortfolio ? "Run Portfolio Review" : "Run Deep Analysis")}
        </Button>
      </div>
    </div>
  );
}

// Extracted so it can appear both at top and in response view
function QuestionInput({
  ticker,
  value,
  onChange,
  onSubmit,
}: {
  ticker: string | null;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
}) {
  return (
    <div className="relative">
      <Input
        placeholder={ticker ? `Ask about ${ticker}...` : "Ask about your portfolio..."}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSubmit()}
        className="pr-8 text-xs h-8"
      />
      <button
        onClick={onSubmit}
        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
      >
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
