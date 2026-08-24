import { useEffect, useRef, useState } from "react";
import { createChart, type IChartApi, type ISeriesApi, ColorType } from "lightweight-charts";
import priceHistory from "../api/fixtures/priceHistory.json";

type OHLCData = { time: string; open: number; high: number; low: number; close: number };
type PriceHistoryMap = Record<string, OHLCData[]>;
const allData = priceHistory as PriceHistoryMap;

const PERIODS = [
  { label: "1M", days: 22 },
  { label: "3M", days: 65 },
  { label: "6M", days: 130 },
  { label: "1Y", days: 252 },
] as const;

interface Props {
  ticker: string;
  height?: number;
}

export default function PriceChart({ ticker, height = 200 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["label"]>("1Y");

  const rawData = allData[ticker] ?? [];

  useEffect(() => {
    if (!containerRef.current || rawData.length === 0) return;

    const chart = createChart(containerRef.current, {
      height,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#a1a1aa",
        fontFamily: "ui-monospace, SFMono-Regular, monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: "#f4f4f5", style: 2 },
      },
      crosshair: {
        vertLine: { color: "#d4d4d8", width: 1, style: 2, labelVisible: false },
        horzLine: { color: "#d4d4d8", width: 1, style: 2 },
      },
      rightPriceScale: {
        borderVisible: false,
      },
      timeScale: {
        borderVisible: false,
        timeVisible: false,
      },
      handleScale: false,
      handleScroll: false,
    });

    const series = chart.addAreaSeries({
      lineColor: "#2563eb",
      lineWidth: 2,
      topColor: "rgba(37, 99, 235, 0.15)",
      bottomColor: "rgba(37, 99, 235, 0.02)",
      crosshairMarkerRadius: 4,
      crosshairMarkerBackgroundColor: "#2563eb",
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        chart.applyOptions({ width: entry.contentRect.width });
      }
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [ticker, rawData.length === 0, height]);

  useEffect(() => {
    if (!seriesRef.current || !chartRef.current || rawData.length === 0) return;

    const periodConfig = PERIODS.find((p) => p.label === period);
    const days = periodConfig?.days ?? 252;
    const sliced = rawData.slice(-days);

    // Convert OHLC to line data (close prices)
    const lineData = sliced.map((d) => ({ time: d.time, value: d.close }));
    seriesRef.current.setData(lineData as Parameters<typeof seriesRef.current.setData>[0]);
    chartRef.current.timeScale().fitContent();
  }, [period, rawData, ticker]);

  if (rawData.length === 0) {
    return (
      <div style={{ height }} className="flex items-center justify-center text-sm text-muted-foreground">
        No price data for {ticker}
      </div>
    );
  }

  return (
    <div>
      <div ref={containerRef} />
      <div className="flex gap-1 mt-1">
        {PERIODS.map((p) => (
          <button
            key={p.label}
            onClick={() => setPeriod(p.label)}
            className={`px-2.5 py-0.5 text-[11px] font-medium rounded cursor-pointer transition-colors ${
              period === p.label
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
