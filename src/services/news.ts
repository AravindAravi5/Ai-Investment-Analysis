// ============================================
// News Service — NewsAPI Integration
// ============================================
// Fetches: Latest News, Positive/Negative News, Sentiment Analysis
// Source: https://newsapi.org/docs

import axios from "axios";
import { NewsArticle, NewsData } from "@/lib/types";

const NEWS_API_BASE_URL = "https://newsapi.org/v2";
const API_KEY = process.env.NEWS_API_KEY || "";

// ────────────────────────────────────────────
// Sentiment Analysis (Keyword-Based)
// ────────────────────────────────────────────

const POSITIVE_KEYWORDS = [
  "surge", "soar", "gain", "profit", "growth", "record", "beat",
  "exceed", "upgrade", "bullish", "rally", "strong", "innovative",
  "breakthrough", "partnership", "expand", "launch", "positive",
  "optimistic", "recovery", "milestone", "success", "outperform",
  "revenue growth", "dividend", "buy rating", "all-time high",
];

const NEGATIVE_KEYWORDS = [
  "crash", "plunge", "drop", "loss", "decline", "miss", "fail",
  "lawsuit", "investigation", "scandal", "layoff", "recall",
  "downgrade", "bearish", "warning", "risk", "debt", "bankruptcy",
  "fraud", "sec", "fine", "penalty", "cut", "weak", "negative",
  "selloff", "sell-off", "underperform", "concern", "trouble",
];

/**
 * Classify sentiment of a single article based on keyword matching.
 * Returns a score from -1 (very negative) to +1 (very positive).
 */
export function analyzeSentiment(text: string): {
  sentiment: "positive" | "negative" | "neutral";
  score: number;
} {
  const lower = text.toLowerCase();

  let positiveHits = 0;
  let negativeHits = 0;

  for (const kw of POSITIVE_KEYWORDS) {
    if (lower.includes(kw)) positiveHits++;
  }
  for (const kw of NEGATIVE_KEYWORDS) {
    if (lower.includes(kw)) negativeHits++;
  }

  const total = positiveHits + negativeHits;
  if (total === 0) return { sentiment: "neutral", score: 0 };

  const score =
    (positiveHits - negativeHits) / total;

  if (score > 0.2) return { sentiment: "positive", score };
  if (score < -0.2) return { sentiment: "negative", score };
  return { sentiment: "neutral", score };
}

// ────────────────────────────────────────────
// News Fetching
// ────────────────────────────────────────────

interface RawNewsArticle {
  title: string;
  description: string | null;
  url: string;
  source: { name: string };
  publishedAt: string;
}

/**
 * Fetch news articles about a company from NewsAPI.
 */
async function fetchNews(
  company: string,
  pageSize = 20
): Promise<RawNewsArticle[]> {
  try {
    const { data } = await axios.get(`${NEWS_API_BASE_URL}/everything`, {
      params: {
        q: `"${company}" AND (stock OR business OR market OR earnings)`,
        language: "en",
        sortBy: "publishedAt",
        pageSize,
        apiKey: API_KEY,
      },
      timeout: 15000,
    });

    if (data.status === "ok" && data.articles) {
      return data.articles.filter(
        (a: RawNewsArticle) =>
          a.title &&
          a.title !== "[Removed]" &&
          a.description &&
          a.description !== "[Removed]"
      );
    }
    return [];
  } catch (err) {
    console.error("[NewsService] Fetch failed:", err);
    return [];
  }
}

// ────────────────────────────────────────────
// Main Export
// ────────────────────────────────────────────

/**
 * Fetch and analyze news for a given company.
 * Returns articles with sentiment classification and aggregate sentiment.
 */
export async function getNewsData(company: string): Promise<NewsData> {
  if (!API_KEY) {
    throw new Error("NEWS_API_KEY is not configured");
  }

  const rawArticles = await fetchNews(company);

  // Analyze each article
  const articles: NewsArticle[] = rawArticles.map((raw) => {
    const combinedText = `${raw.title} ${raw.description || ""}`;
    const { sentiment } = analyzeSentiment(combinedText);

    return {
      title: raw.title,
      description: raw.description || "",
      url: raw.url,
      source: raw.source?.name || "Unknown",
      publishedAt: raw.publishedAt,
      sentiment,
    };
  });

  // Count sentiments
  const positiveCount = articles.filter((a) => a.sentiment === "positive").length;
  const negativeCount = articles.filter((a) => a.sentiment === "negative").length;
  const neutralCount = articles.filter((a) => a.sentiment === "neutral").length;

  // Calculate overall sentiment score (-1 to 1)
  const totalArticles = articles.length || 1;
  const sentimentScore =
    (positiveCount - negativeCount) / totalArticles;

  // Determine overall sentiment
  let overallSentiment: NewsData["overallSentiment"];
  if (positiveCount > 0 && negativeCount > 0) {
    overallSentiment =
      Math.abs(positiveCount - negativeCount) <= 2 ? "mixed" : sentimentScore > 0 ? "positive" : "negative";
  } else if (positiveCount > negativeCount) {
    overallSentiment = "positive";
  } else if (negativeCount > positiveCount) {
    overallSentiment = "negative";
  } else {
    overallSentiment = "neutral";
  }

  return {
    articles: articles.slice(0, 15), // Limit to 15 articles
    positiveCount,
    negativeCount,
    neutralCount,
    overallSentiment,
    sentimentScore: Math.round(sentimentScore * 100) / 100,
  };
}
