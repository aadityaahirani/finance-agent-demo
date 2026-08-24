import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { onResearchStep } from "../api/demoClient";
import { triggerResearch } from "../api/client";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

interface Step {
  name: string;
  model: string | null;
  duration_ms: number;
  result: string;
}

interface ResearchResult {
  impact_score: number;
  confidence: number;
  action: string;
  summary: string;
  dependency_path: string;
  thesis_assumption_challenged: string;
}

interface Props {
  ticker: string;
  onComplete?: () => void;
}

type StepStatus = "pending" | "active" | "done";

export default function WorkflowStepper({ ticker, onComplete }: Props) {
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<(Step & { status: StepStatus })[]>([]);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const unsubRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      unsubRef.current?.();
    };
  }, []);

  const handleRun = async () => {
    setRunning(true);
    setResult(null);
    setError(null);
    setSteps([]);

    // Register step callback for animated progression
    unsubRef.current?.();
    unsubRef.current = onResearchStep((_t, stepIndex, step, done) => {
      setSteps((prev) => {
        const next = [...prev];
        // Ensure all steps up to current exist
        while (next.length <= stepIndex) {
          next.push({
            name: step.name,
            model: step.model,
            duration_ms: step.duration_ms,
            result: step.result,
            status: "pending",
          });
        }
        // Update current step
        next[stepIndex] = {
          ...step,
          status: done ? "done" : "active",
        };
        // Mark all previous as done
        for (let i = 0; i < stepIndex; i++) {
          next[i] = { ...next[i], status: "done" };
        }
        return next;
      });
    });

    try {
      const res = await triggerResearch(ticker);
      setResult(res as ResearchResult);
      // Mark all steps done
      setSteps((prev) => prev.map((s) => ({ ...s, status: "done" as const })));
      onComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Research failed");
    } finally {
      setRunning(false);
      unsubRef.current?.();
    }
  };

  const actionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case "alert":
        return "bg-red-600 text-white";
      case "review":
        return "bg-yellow-600 text-white";
      case "monitor":
        return "bg-blue-600 text-white";
      case "confirm":
        return "bg-green-600 text-white";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-base">Research Pipeline</CardTitle>
        <Button
          size="sm"
          onClick={handleRun}
          disabled={running}
          className="cursor-pointer"
        >
          {running ? (
            <>
              <Loader2 className="animate-spin h-4 w-4 mr-1" />
              Analyzing...
            </>
          ) : (
            "Research Now"
          )}
        </Button>
      </CardHeader>
      <CardContent>
        {steps.length > 0 && (
          <div className="space-y-3 mb-4">
            {steps.map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-0.5">
                  {step.status === "done" && (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  )}
                  {step.status === "active" && (
                    <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                  )}
                  {step.status === "pending" && (
                    <Circle className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{step.name}</span>
                    {step.model && (
                      <span className="text-xs text-muted-foreground">
                        ({step.model})
                      </span>
                    )}
                    {step.status === "active" && (
                      <span className="text-xs text-blue-500">
                        analyzing...
                      </span>
                    )}
                  </div>
                  {step.status !== "pending" && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {step.result}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {result && (
          <div className="border rounded-md p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="text-sm">
                <span className="text-muted-foreground">Impact:</span>{" "}
                <span className="font-mono font-semibold">
                  {result.impact_score.toFixed(2)}
                </span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Confidence:</span>{" "}
                <span className="font-mono font-semibold">
                  {Math.round(result.confidence * 100)}%
                </span>
              </div>
              <Badge className={actionColor(result.action)}>
                {result.action}
              </Badge>
            </div>
            <p className="text-sm">{result.summary}</p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>
                <span className="font-medium">Dependency Path:</span>{" "}
                {result.dependency_path}
              </p>
              <p>
                <span className="font-medium">Thesis Assumption Challenged:</span>{" "}
                {result.thesis_assumption_challenged}
              </p>
            </div>
          </div>
        )}

        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}

        {!running && steps.length === 0 && !result && (
          <p className="text-sm text-muted-foreground">
            Click &quot;Research Now&quot; to run the full analysis pipeline for{" "}
            {ticker}.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
