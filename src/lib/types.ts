// ============================================
// AI Investment Research Agent — TypeScript Interfaces
// ============================================

/** Financial data retrieved from Finnhub API */
export interface FinancialData {
  companyName: string;
  ticker: string;
  marketCap: number | null;
  peRatio: number | null;
  revenue: number[];
  profit: number[];
  debt: number[];
  cashFlow: number[];
  revenueLabels: string[];
  profitLabels: string[];
  debtLabels: string[];
  cashFlowLabels: string[];
  currentPrice: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  industry: string;
  exchange: string;
  currency: string;
}

/** Single news article */
export interface NewsArticle {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  sentiment: "positive" | "negative" | "neutral";
}

/** Aggregated news analysis */
export interface NewsData {
  articles: NewsArticle[];
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
  overallSentiment: "positive" | "negative" | "neutral" | "mixed";
  sentimentScore: number; // -1 to 1
}

/** Company research from web search */
export interface CompanyResearch {
  overview: string;
  products: string[];
  competitors: string[];
  industry: string;
  businessModel: string;
  recentDevelopments: string[];
  sources: string[];
}

/** The final investment report */
export interface InvestmentReport {
  company: string;
  ticker: string;
  generatedAt: string;
  investmentScore: number; // 0-100
  scoreLabel: string; // "Strong Buy" | "Buy" | "Hold" | "Sell" | "Strong Sell"
  recommendation: string;
  reasoning: string;
  strengths: string[];
  weaknesses: string[];
  risks: string[];
  financialData: FinancialData;
  newsData: NewsData;
  companyResearch: CompanyResearch;
  sources: string[];
}

/** State for the LangGraph workflow */
export interface AgentState {
  company: string;
  financialData: FinancialData | null;
  newsData: NewsData | null;
  companyResearch: CompanyResearch | null;
  report: InvestmentReport | null;
  errors: string[];
}

/** API request body */
export interface ResearchRequest {
  company: string;
}

/** API response body */
export interface ResearchResponse {
  success: boolean;
  data?: InvestmentReport;
  error?: string;
}
