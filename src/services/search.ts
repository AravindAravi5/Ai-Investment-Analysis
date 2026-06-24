// ============================================
// Search Service — Tavily API Integration
// ============================================
// Fetches: Products, Competitors, Industry, Business Model
// Source: https://docs.tavily.com

import axios from "axios";
import { CompanyResearch } from "@/lib/types";

const TAVILY_BASE_URL = "https://api.tavily.com";
const API_KEY = process.env.TAVILY_API_KEY || "";

interface TavilySearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
}

interface TavilySearchResponse {
  results: TavilySearchResult[];
  answer?: string;
}

// ────────────────────────────────────────────
// Tavily Search Helper
// ────────────────────────────────────────────

/**
 * Perform a single Tavily search query.
 */
async function tavilySearch(
  query: string,
  maxResults = 5
): Promise<TavilySearchResponse> {
  try {
    const { data } = await axios.post(
      `${TAVILY_BASE_URL}/search`,
      {
        api_key: API_KEY,
        query,
        max_results: maxResults,
        search_depth: "advanced",
        include_answer: true,
        include_raw_content: false,
      },
      { timeout: 20000 }
    );
    return data;
  } catch (err) {
    console.error("[SearchService] Tavily search failed for query:", query, err);
    return { results: [] };
  }
}

// ────────────────────────────────────────────
// Parsing Helpers
// ────────────────────────────────────────────

/**
 * Extract bullet-point items from search content.
 * Looks for common patterns like dashes, numbers, commas.
 */
function extractListItems(content: string, maxItems = 8): string[] {
  if (!content) return [];

  // Try splitting by common delimiters
  const items: string[] = [];

  // Split by newlines, dashes, numbered lists
  const lines = content.split(/[\n•\-\d+\.]+/).filter((l) => l.trim().length > 5);

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length > 5 && trimmed.length < 200) {
      items.push(trimmed);
    }
    if (items.length >= maxItems) break;
  }

  return items;
}

/**
 * Deduplicate URLs from search results.
 */
function collectSources(results: TavilySearchResult[]): string[] {
  const seen = new Set<string>();
  return results
    .filter((r) => {
      if (seen.has(r.url)) return false;
      seen.add(r.url);
      return true;
    })
    .map((r) => r.url);
}

// ────────────────────────────────────────────
// Main Export
// ────────────────────────────────────────────

/**
 * Perform comprehensive company research using Tavily Search.
 * Runs multiple targeted queries in parallel.
 */
export async function getCompanyResearch(
  company: string
): Promise<CompanyResearch> {
  if (!API_KEY) {
    throw new Error("TAVILY_API_KEY is not configured");
  }

  // Run targeted searches in parallel for speed
  const [overviewRes, productsRes, competitorsRes, businessRes] =
    await Promise.all([
      tavilySearch(`${company} company overview business description 2024 2025`),
      tavilySearch(`${company} main products and services portfolio`),
      tavilySearch(`${company} top competitors and market competition`),
      tavilySearch(`${company} business model revenue streams strategy`),
    ]);

  // Extract overview
  const overview =
    overviewRes.answer ||
    overviewRes.results
      .slice(0, 2)
      .map((r) => r.content)
      .join(" ")
      .substring(0, 600) ||
    `${company} is a publicly traded company.`;

  // Extract products
  const products =
    productsRes.answer
      ? extractListItems(productsRes.answer)
      : productsRes.results
          .slice(0, 4)
          .map((r) => r.content.substring(0, 100));

  // Extract competitors
  const competitors =
    competitorsRes.answer
      ? extractListItems(competitorsRes.answer)
      : competitorsRes.results
          .slice(0, 4)
          .map((r) => r.title.replace(/competitor.*/i, "").trim());

  // Extract business model
  const businessModel =
    businessRes.answer ||
    businessRes.results
      .slice(0, 2)
      .map((r) => r.content)
      .join(" ")
      .substring(0, 400) ||
    "Information not available";

  // Identify industry from overview
  const industry = extractIndustry(overview);

  // Collect recent developments from all results
  const allResults = [
    ...overviewRes.results,
    ...productsRes.results,
    ...competitorsRes.results,
    ...businessRes.results,
  ];

  const recentDevelopments = allResults
    .filter(
      (r) =>
        r.content.toLowerCase().includes("2024") ||
        r.content.toLowerCase().includes("2025") ||
        r.content.toLowerCase().includes("recent") ||
        r.content.toLowerCase().includes("launch") ||
        r.content.toLowerCase().includes("announced")
    )
    .slice(0, 5)
    .map((r) => r.content.substring(0, 150));

  // Collect all unique sources
  const sources = collectSources(allResults);

  return {
    overview,
    products: products.filter(Boolean).slice(0, 6),
    competitors: competitors.filter(Boolean).slice(0, 6),
    industry,
    businessModel,
    recentDevelopments: recentDevelopments.filter(Boolean),
    sources: sources.slice(0, 10),
  };
}

/**
 * Try to identify the industry from the overview text.
 */
export function extractIndustry(overview: string): string {
  const industryKeywords: Record<string, string> = {
    "electric vehicle": "Electric Vehicles & Clean Energy",
    automotive: "Automotive",
    software: "Software & Technology",
    "cloud computing": "Cloud Computing",
    "e-commerce": "E-Commerce",
    ecommerce: "E-Commerce",
    semiconductor: "Semiconductors",
    fintech: "Financial Technology",
    biotech: "Biotechnology",
    pharmaceutical: "Pharmaceuticals",
    "social media": "Social Media & Technology",
    streaming: "Entertainment & Streaming",
    "artificial intelligence": "Artificial Intelligence",
    ai: "Artificial Intelligence",
    banking: "Banking & Finance",
    retail: "Retail",
    healthcare: "Healthcare",
    energy: "Energy",
    telecom: "Telecommunications",
  };

  const lower = overview.toLowerCase();
  for (const [keyword, industry] of Object.entries(industryKeywords)) {
    if (keyword === "ai") {
      const regex = /\bai\b/;
      if (regex.test(lower)) return industry;
    } else {
      if (lower.includes(keyword)) return industry;
    }
  }

  return "Technology";
}
