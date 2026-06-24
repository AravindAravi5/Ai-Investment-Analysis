import { StateGraph, Annotation, START, END } from "@langchain/langgraph";
import { getLLM } from "./llm";
import { getFinancialData } from "../services/finance";
import { getNewsData } from "../services/news";
import { getCompanyResearch } from "../services/search";
import { FinancialData, NewsData, CompanyResearch, InvestmentReport } from "./types";
import { z } from "zod";

// Define the State Annotation for LangGraph
export const AgentStateAnnotation = Annotation.Root({
  company: Annotation<string>(),
  financialData: Annotation<FinancialData | null>({
    reducer: (x, y) => y ?? x,
    default: () => null,
  }),
  newsData: Annotation<NewsData | null>({
    reducer: (x, y) => y ?? x,
    default: () => null,
  }),
  companyResearch: Annotation<CompanyResearch | null>({
    reducer: (x, y) => y ?? x,
    default: () => null,
  }),
  report: Annotation<InvestmentReport | null>({
    reducer: (x, y) => y ?? x,
    default: () => null,
  }),
  errors: Annotation<string[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
});

// Zod Schema for structured LLM output
const reportStructuredSchema = z.object({
  investmentScore: z.number().min(0).max(100).describe("Investment score from 0 to 100 based on overall fundamentals, news sentiment, and business outlook."),
  scoreLabel: z.enum(["Strong Buy", "Buy", "Hold", "Sell", "Strong Sell"]).describe("Overall recommendation label corresponding to the score."),
  recommendation: z.string().describe("Clear, action-oriented investment recommendation summary (1-2 sentences)."),
  reasoning: z.string().describe("Detailed logical explanation for the recommendation, synthesizing financials, news, and research (1-2 paragraphs)."),
  strengths: z.array(z.string()).describe("List of 3-5 key strengths or bull arguments."),
  weaknesses: z.array(z.string()).describe("List of 3-5 key weaknesses or bear arguments."),
  risks: z.array(z.string()).describe("List of 3-5 potential risks or challenges the company faces."),
});

// ────────────────────────────────────────────
// Graph Nodes
// ────────────────────────────────────────────

async function fetchFinancials(state: typeof AgentStateAnnotation.State) {
  try {
    const data = await getFinancialData(state.company);
    return { financialData: data };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[AgentNode] fetchFinancials failed:", error);
    return { 
      financialData: null,
      errors: [`Financials error: ${errorMessage}`] 
    };
  }
}

async function fetchNews(state: typeof AgentStateAnnotation.State) {
  try {
    const data = await getNewsData(state.company);
    return { newsData: data };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[AgentNode] fetchNews failed:", error);
    return { 
      newsData: null,
      errors: [`News error: ${errorMessage}`] 
    };
  }
}

async function fetchResearch(state: typeof AgentStateAnnotation.State) {
  try {
    const data = await getCompanyResearch(state.company);
    return { companyResearch: data };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[AgentNode] fetchResearch failed:", error);
    return { 
      companyResearch: null,
      errors: [`Research error: ${errorMessage}`] 
    };
  }
}

async function generateReport(state: typeof AgentStateAnnotation.State) {
  const { company, financialData, newsData, companyResearch } = state;

  try {
    const llm = getLLM();
    const structuredLlm = llm.withStructuredOutput(reportStructuredSchema);

    const prompt = `You are a Senior Investment Analyst at a premium investment research firm. 
Analyze the gathered data for the company "${company}" and generate a high-quality, professional investment report.

Here is the data collected:

1. Financial Data:
${financialData ? JSON.stringify(financialData, null, 2) : "Not available (failed to fetch)"}

2. News Data & Sentiment:
${newsData ? JSON.stringify(newsData, null, 2) : "Not available (failed to fetch)"}

3. Company Research (overview, products, competitors, business model):
${companyResearch ? JSON.stringify(companyResearch, null, 2) : "Not available (failed to fetch)"}

Provide a rigorous synthesis. Your reasoning should be highly analytical, balanced, and justify the investment score and score label.
Note: If some data is missing, adapt your analysis and explain the limitations in your reasoning.`;

    const analysisResult = await structuredLlm.invoke(prompt);

    // Merge generated data with the source structures
    const report: InvestmentReport = {
      company: financialData?.companyName || company,
      ticker: financialData?.ticker || "UNKNOWN",
      generatedAt: new Date().toISOString(),
      investmentScore: analysisResult.investmentScore,
      scoreLabel: analysisResult.scoreLabel,
      recommendation: analysisResult.recommendation,
      reasoning: analysisResult.reasoning,
      strengths: analysisResult.strengths,
      weaknesses: analysisResult.weaknesses,
      risks: analysisResult.risks,
      financialData: financialData || {
        companyName: company,
        ticker: "UNKNOWN",
        marketCap: null,
        peRatio: null,
        revenue: [],
        profit: [],
        debt: [],
        cashFlow: [],
        revenueLabels: [],
        profitLabels: [],
        debtLabels: [],
        cashFlowLabels: [],
        currentPrice: null,
        fiftyTwoWeekHigh: null,
        fiftyTwoWeekLow: null,
        industry: "Unknown",
        exchange: "Unknown",
        currency: "USD",
      },
      newsData: newsData || {
        articles: [],
        positiveCount: 0,
        negativeCount: 0,
        neutralCount: 0,
        overallSentiment: "neutral",
        sentimentScore: 0,
      },
      companyResearch: companyResearch || {
        overview: "Detailed search research was not available.",
        products: [],
        competitors: [],
        industry: "Unknown",
        businessModel: "Unknown",
        recentDevelopments: [],
        sources: [],
      },
      sources: Array.from(new Set([
        ...(companyResearch?.sources || []),
        ...(newsData?.articles.map(a => a.url) || [])
      ])).slice(0, 12),
    };

    return { report };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[AgentNode] generateReport failed:", error);
    
    // Create fallback report
    const fallbackReport: InvestmentReport = {
      company: financialData?.companyName || company,
      ticker: financialData?.ticker || "UNKNOWN",
      generatedAt: new Date().toISOString(),
      investmentScore: 50,
      scoreLabel: "Hold",
      recommendation: "Hold. Unable to perform complete AI analysis due to service rate limits or configurations.",
      reasoning: `Analysis completed with errors. Errors: ${state.errors.concat(errorMessage).join("; ")}`,
      strengths: ["Company profile and ticker resolved successfully"],
      weaknesses: ["Unable to load complete financial analysis models"],
      risks: ["Incomplete search indices"],
      financialData: financialData || {
        companyName: company,
        ticker: "UNKNOWN",
        marketCap: null,
        peRatio: null,
        revenue: [],
        profit: [],
        debt: [],
        cashFlow: [],
        revenueLabels: [],
        profitLabels: [],
        debtLabels: [],
        cashFlowLabels: [],
        currentPrice: null,
        fiftyTwoWeekHigh: null,
        fiftyTwoWeekLow: null,
        industry: "Unknown",
        exchange: "Unknown",
        currency: "USD",
      },
      newsData: newsData || {
        articles: [],
        positiveCount: 0,
        negativeCount: 0,
        neutralCount: 0,
        overallSentiment: "neutral",
        sentimentScore: 0,
      },
      companyResearch: companyResearch || {
        overview: "Detailed search research was not available.",
        products: [],
        competitors: [],
        industry: "Unknown",
        businessModel: "Unknown",
        recentDevelopments: [],
        sources: [],
      },
      sources: [],
    };

    return { 
      report: fallbackReport,
      errors: [`Report generation failed: ${errorMessage}`] 
    };
  }
}

// ────────────────────────────────────────────
// Build the Graph
// ────────────────────────────────────────────

const workflow = new StateGraph(AgentStateAnnotation)
  .addNode("fetchFinancials", fetchFinancials)
  .addNode("fetchNews", fetchNews)
  .addNode("fetchResearch", fetchResearch)
  .addNode("generateReport", generateReport)
  .addEdge(START, "fetchFinancials")
  .addEdge(START, "fetchNews")
  .addEdge(START, "fetchResearch")
  .addEdge("fetchFinancials", "generateReport")
  .addEdge("fetchNews", "generateReport")
  .addEdge("fetchResearch", "generateReport")
  .addEdge("generateReport", END);

// Compile the compiled graph
export const investmentAgent = workflow.compile();

/**
 * Orchestrator helper function to invoke the agent.
 */
export async function runInvestmentAgent(company: string): Promise<InvestmentReport> {
  const result = await investmentAgent.invoke({
    company,
    financialData: null,
    newsData: null,
    companyResearch: null,
    report: null,
    errors: [],
  });

  if (!result.report) {
    throw new Error("Failed to generate investment report. State was returned without a report object.");
  }

  return result.report;
}
