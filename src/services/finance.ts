// ============================================
// Financial Service — Finnhub API Integration
// ============================================
// Fetches: Revenue, Profit, Market Cap, PE Ratio, Debt, Cash Flow
// Source: https://finnhub.io/docs/api

import axios from "axios";
import { FinancialData } from "@/lib/types";

const FINNHUB_BASE_URL = "https://finnhub.io/api/v1";
const API_KEY = process.env.FINNHUB_API_KEY || "";

/** Axios instance with Finnhub defaults */
const finnhubClient = axios.create({
  baseURL: FINNHUB_BASE_URL,
  timeout: 15000,
  params: { token: API_KEY },
});

// ────────────────────────────────────────────
// Ticker Resolution
// ────────────────────────────────────────────

/** Well-known company → ticker mappings for fast resolution */
const KNOWN_TICKERS: Record<string, string> = {
  apple: "AAPL",
  microsoft: "MSFT",
  google: "GOOGL",
  alphabet: "GOOGL",
  amazon: "AMZN",
  tesla: "TSLA",
  meta: "META",
  facebook: "META",
  nvidia: "NVDA",
  netflix: "NFLX",
  adobe: "ADBE",
  salesforce: "CRM",
  intel: "INTC",
  amd: "AMD",
  ibm: "IBM",
  oracle: "ORCL",
  uber: "UBER",
  spotify: "SPOT",
  snap: "SNAP",
  twitter: "TWTR",
  paypal: "PYPL",
  shopify: "SHOP",
  zoom: "ZM",
  airbnb: "ABNB",
  coinbase: "COIN",
  palantir: "PLTR",
  disney: "DIS",
  walmart: "WMT",
  "jp morgan": "JPM",
  jpmorgan: "JPM",
  "bank of america": "BAC",
  coca: "KO",
  "coca-cola": "KO",
  pepsi: "PEP",
  pepsico: "PEP",
  nike: "NKE",
  visa: "V",
  mastercard: "MA",
  boeing: "BA",
  ford: "F",
  "general motors": "GM",
  gm: "GM",
};

/**
 * Resolve a company name to a stock ticker symbol.
 * 1. Check the local known-tickers map.
 * 2. Fall back to Finnhub symbol search API.
 */
async function resolveTickerSymbol(company: string): Promise<string> {
  const normalized = company.trim().toLowerCase();

  // Fast path — known mapping
  if (KNOWN_TICKERS[normalized]) {
    return KNOWN_TICKERS[normalized];
  }

  // Finnhub symbol lookup
  try {
    const { data } = await finnhubClient.get("/search", {
      params: { q: company },
    });

    if (data.result && data.result.length > 0) {
      // Prefer US-listed equities
      const usResult = data.result.find(
        (r: { type: string; displaySymbol: string }) =>
          r.type === "Common Stock" && !r.displaySymbol.includes(".")
      );
      return usResult
        ? usResult.symbol
        : data.result[0].symbol;
    }
  } catch (err) {
    console.error("[FinanceService] Ticker search failed:", err);
  }

  // Last resort — uppercase the input
  return company.toUpperCase().replace(/\s+/g, "");
}

// ────────────────────────────────────────────
// Data Fetching Helpers
// ────────────────────────────────────────────

interface CompanyProfile {
  name: string;
  ticker: string;
  marketCapitalization: number;
  finnhubIndustry: string;
  exchange: string;
  currency: string;
}

interface QuoteData {
  c: number; // current price
  h: number; // high
  l: number; // low
  o: number; // open
  pc: number; // previous close
}

interface BasicFinancials {
  metric: {
    peBasicExclExtraTTM?: number;
    "52WeekHigh"?: number;
    "52WeekLow"?: number;
    revenuePerShareTTM?: number;
    netProfitMarginTTM?: number;
    totalDebt?: number;
    currentRatioQuarterly?: number;
    freeCashFlowTTM?: number;
    [key: string]: number | undefined;
  };
  series?: {
    annual?: {
      revenue?: { period: string; v: number }[];
      netIncome?: { period: string; v: number }[];
      totalDebt?: { period: string; v: number }[];
      freeCashFlow?: { period: string; v: number }[];
      cashFlow?: { period: string; v: number }[];
    };
  };
}

async function fetchCompanyProfile(ticker: string): Promise<CompanyProfile | null> {
  try {
    const { data } = await finnhubClient.get("/stock/profile2", {
      params: { symbol: ticker },
    });
    if (data && data.name) return data;
    return null;
  } catch (err) {
    console.error("[FinanceService] Profile fetch failed:", err);
    return null;
  }
}

async function fetchQuote(ticker: string): Promise<QuoteData | null> {
  try {
    const { data } = await finnhubClient.get("/quote", {
      params: { symbol: ticker },
    });
    if (data && data.c) return data;
    return null;
  } catch (err) {
    console.error("[FinanceService] Quote fetch failed:", err);
    return null;
  }
}

async function fetchBasicFinancials(ticker: string): Promise<BasicFinancials | null> {
  try {
    const { data } = await finnhubClient.get("/stock/metric", {
      params: { symbol: ticker, metric: "all" },
    });
    if (data && data.metric) return data;
    return null;
  } catch (err) {
    console.error("[FinanceService] Financials fetch failed:", err);
    return null;
  }
}

// ────────────────────────────────────────────
// Extract Time-Series Data
// ────────────────────────────────────────────

function extractTimeSeries(
  series: { period: string; v: number }[] | undefined,
  limit = 5
): { values: number[]; labels: string[] } {
  if (!series || series.length === 0) {
    return { values: [], labels: [] };
  }

  const sorted = [...series]
    .sort((a, b) => a.period.localeCompare(b.period))
    .slice(-limit);

  return {
    values: sorted.map((s) => s.v),
    labels: sorted.map((s) => s.period.substring(0, 4)), // year only
  };
}

// ────────────────────────────────────────────
// Main Export
// ────────────────────────────────────────────

/**
 * Fetch comprehensive financial data for a given company.
 * Orchestrates multiple Finnhub API calls and normalises the response.
 */
export async function getFinancialData(company: string): Promise<FinancialData> {
  if (!API_KEY) {
    throw new Error("FINNHUB_API_KEY is not configured");
  }

  const ticker = await resolveTickerSymbol(company);

  // Parallel fetch for speed
  const [profile, quote, financials] = await Promise.all([
    fetchCompanyProfile(ticker),
    fetchQuote(ticker),
    fetchBasicFinancials(ticker),
  ]);

  const annualData = financials?.series?.annual;

  const revenueTS = extractTimeSeries(annualData?.revenue);
  const profitTS = extractTimeSeries(annualData?.netIncome);
  const debtTS = extractTimeSeries(annualData?.totalDebt);
  const cashFlowTS = extractTimeSeries(
    annualData?.freeCashFlow || annualData?.cashFlow
  );

  return {
    companyName: profile?.name || company,
    ticker,
    marketCap: profile?.marketCapitalization
      ? profile.marketCapitalization * 1_000_000 // Finnhub returns in millions
      : null,
    peRatio: financials?.metric?.peBasicExclExtraTTM ?? null,
    revenue: revenueTS.values,
    profit: profitTS.values,
    debt: debtTS.values,
    cashFlow: cashFlowTS.values,
    revenueLabels: revenueTS.labels,
    profitLabels: profitTS.labels,
    debtLabels: debtTS.labels,
    cashFlowLabels: cashFlowTS.labels,
    currentPrice: quote?.c ?? null,
    fiftyTwoWeekHigh: financials?.metric?.["52WeekHigh"] ?? null,
    fiftyTwoWeekLow: financials?.metric?.["52WeekLow"] ?? null,
    industry: profile?.finnhubIndustry || "Unknown",
    exchange: profile?.exchange || "Unknown",
    currency: profile?.currency || "USD",
  };
}

export { resolveTickerSymbol };
