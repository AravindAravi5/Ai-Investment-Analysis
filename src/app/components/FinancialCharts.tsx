"use client";

import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartOptions
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import { FinancialData } from "@/lib/types";

// Register Chart.js modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface FinancialChartsProps {
  data: FinancialData;
}

// Utility to format numbers into readable currency formats
function formatCurrency(value: number | null, currency = "USD", isBrief = true): string {
  if (value === null) return "N/A";
  
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    maximumFractionDigits: 2,
  });

  if (!isBrief) return formatter.format(value);

  const absVal = Math.abs(value);
  if (absVal >= 1e12) {
    return `${formatter.format(value / 1e12)}T`;
  }
  if (absVal >= 1e9) {
    return `${formatter.format(value / 1e9)}B`;
  }
  if (absVal >= 1e6) {
    return `${formatter.format(value / 1e6)}M`;
  }
  return formatter.format(value);
}

export default function FinancialCharts({ data }: FinancialChartsProps) {
  const low = data.fiftyTwoWeekLow;
  const high = data.fiftyTwoWeekHigh;
  const current = data.currentPrice;
  const range = low !== null && high !== null ? high - low : 0;
  const percentage = range > 0 && current !== null && low !== null ? ((current - low) / range) * 100 : 50;
  const clampedPct = Math.min(Math.max(percentage, 0), 100);

  // Common chart styling options
  const commonOptions: ChartOptions<"bar" | "line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(13, 14, 37, 0.95)",
        titleColor: "#93c5fd",
        bodyColor: "#f8fafc",
        borderColor: "rgba(255,255,255,0.1)",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: "#94a3b8",
          font: {
            family: "var(--font-sans)",
            size: 11,
          },
        },
      },
      y: {
        grid: {
          color: "rgba(255, 255, 255, 0.05)",
        },
        ticks: {
          color: "#94a3b8",
          font: {
            family: "var(--font-sans)",
            size: 10,
          },
          callback: (value) => formatCurrency(value as number, data.currency),
        },
      },
    },
  };

  // Chart datasets
  const revenueChartData = {
    labels: data.revenueLabels.length ? data.revenueLabels : ["N/A"],
    datasets: [
      {
        data: data.revenue.length ? data.revenue : [0],
        backgroundColor: "rgba(139, 92, 246, 0.75)", // Purple
        borderRadius: 6,
        hoverBackgroundColor: "rgba(139, 92, 246, 0.95)",
      },
    ],
  };

  const profitChartData = {
    labels: data.profitLabels.length ? data.profitLabels : ["N/A"],
    datasets: [
      {
        data: data.profit.length ? data.profit : [0],
        backgroundColor: "rgba(16, 185, 129, 0.75)", // Emerald
        borderRadius: 6,
        hoverBackgroundColor: "rgba(16, 185, 129, 0.95)",
      },
    ],
  };

  const debtChartData = {
    labels: data.debtLabels.length ? data.debtLabels : ["N/A"],
    datasets: [
      {
        data: data.debt.length ? data.debt : [0],
        borderColor: "#f43f5e", // Rose
        backgroundColor: "rgba(244, 63, 94, 0.08)",
        fill: true,
        tension: 0.35,
        pointBackgroundColor: "#f43f5e",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 1.5,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const cashFlowChartData = {
    labels: data.cashFlowLabels.length ? data.cashFlowLabels : ["N/A"],
    datasets: [
      {
        data: data.cashFlow.length ? data.cashFlow : [0],
        borderColor: "#06b6d4", // Cyan
        backgroundColor: "rgba(6, 182, 212, 0.08)",
        fill: true,
        tension: 0.35,
        pointBackgroundColor: "#06b6d4",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 1.5,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Financial Metrics Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Current Price */}
        <div className="p-4 rounded-xl glass-card flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Current Price</span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-xl md:text-2xl font-extrabold text-white">
              {data.currentPrice !== null ? formatCurrency(data.currentPrice, data.currency, false) : "N/A"}
            </span>
            <span className="text-xs text-slate-500 font-semibold">{data.currency}</span>
          </div>
        </div>

        {/* Metric 2: Market Cap */}
        <div className="p-4 rounded-xl glass-card flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Market Cap</span>
          <div className="mt-2">
            <span className="text-xl md:text-2xl font-extrabold text-white">
              {data.marketCap !== null ? formatCurrency(data.marketCap, data.currency) : "N/A"}
            </span>
          </div>
        </div>

        {/* Metric 3: P/E Ratio */}
        <div className="p-4 rounded-xl glass-card flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">P/E Ratio</span>
          <div className="mt-2">
            <span className="text-xl md:text-2xl font-extrabold text-white">
              {data.peRatio !== null ? data.peRatio.toFixed(2) : "N/A"}
            </span>
          </div>
        </div>

        {/* Metric 4: 52-Week Range */}
        <div className="p-4 rounded-xl glass-card flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">52-Week Range</span>
          <div className="mt-2 text-xs md:text-sm font-semibold text-slate-200">
            {data.fiftyTwoWeekLow !== null && data.fiftyTwoWeekHigh !== null ? (
              <div className="flex flex-col gap-0.5">
                <div className="flex justify-between text-white font-bold">
                  <span>{formatCurrency(data.fiftyTwoWeekLow, data.currency)}</span>
                  <span className="text-slate-500 font-normal">to</span>
                  <span>{formatCurrency(data.fiftyTwoWeekHigh, data.currency)}</span>
                </div>
                {/* Horizontal slider bar visualization */}
                <div className="w-full h-1.5 bg-white/5 rounded-full mt-2 relative">
                  <div 
                    className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-cyan-400 rounded-full shadow-[0_0_8px_#06b6d4]"
                    style={{ left: `${clampedPct}%`, transform: "translate(-50%, -50%)" }}
                  />
                </div>
              </div>
            ) : "N/A"}
          </div>
        </div>
      </div>

      {/* Chart Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Chart 1: Revenue */}
        <div className="p-5 rounded-xl glass-card h-[280px] flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              Annual Revenue
            </h4>
          </div>
          <div className="flex-1 min-h-0 relative">
            <Bar data={revenueChartData} options={commonOptions as ChartOptions<"bar">} />
          </div>
        </div>

        {/* Chart 2: Net Income */}
        <div className="p-5 rounded-xl glass-card h-[280px] flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Net Profit
            </h4>
          </div>
          <div className="flex-1 min-h-0 relative">
            <Bar data={profitChartData} options={commonOptions as ChartOptions<"bar">} />
          </div>
        </div>

        {/* Chart 3: Debt */}
        <div className="p-5 rounded-xl glass-card h-[280px] flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              Total Debt
            </h4>
          </div>
          <div className="flex-1 min-h-0 relative">
            <Line data={debtChartData} options={commonOptions as ChartOptions<"line">} />
          </div>
        </div>

        {/* Chart 4: Cash Flow */}
        <div className="p-5 rounded-xl glass-card h-[280px] flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
              Free Cash Flow
            </h4>
          </div>
          <div className="flex-1 min-h-0 relative">
            <Line data={cashFlowChartData} options={commonOptions as ChartOptions<"line">} />
          </div>
        </div>
      </div>
    </div>
  );
}
