"use client";

import React from "react";
import { NewsData } from "@/lib/types";

interface NewsSentimentProps {
  data: NewsData;
}

export default function NewsSentiment({ data }: NewsSentimentProps) {
  // Format date
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  // Get sentiment specific styles
  const getSentimentBadge = (sentiment: "positive" | "negative" | "neutral") => {
    switch (sentiment) {
      case "positive":
        return { bg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400", dot: "bg-emerald-400" };
      case "negative":
        return { bg: "bg-rose-500/10 border-rose-500/20 text-rose-400", dot: "bg-rose-400" };
      default:
        return { bg: "bg-slate-500/10 border-slate-500/20 text-slate-400", dot: "bg-slate-400" };
    }
  };

  const overall = getSentimentBadge(data.overallSentiment === "mixed" ? "neutral" : data.overallSentiment);

  // Position of sentiment slider indicator (maps -1 to +1 to 0% to 100%)
  const indicatorPosition = ((data.sentimentScore + 1) / 2) * 100;

  return (
    <div className="space-y-6">
      {/* Sentiment Overview Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Score & Label */}
        <div className="p-5 rounded-xl glass-card flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Overall Sentiment</span>
            <h4 className={`text-2xl font-extrabold capitalize mt-2 flex items-center gap-2`}>
              <span className={`w-3 h-3 rounded-full ${overall.dot} animate-pulse`}></span>
              {data.overallSentiment}
            </h4>
          </div>
          <p className="text-xs text-slate-400 mt-4 leading-relaxed">
            Derived from automated keyword analysis of the 15 most recent media reports and earnings call transcripts.
          </p>
        </div>

        {/* Card 2: Numeric Slider */}
        <div className="p-5 rounded-xl glass-card flex flex-col justify-between md:col-span-2">
          <div>
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Sentiment Score</span>
            <div className="mt-3 flex justify-between text-xs text-slate-400 font-semibold font-mono">
              <span className="text-rose-400">-1.0 (Bearish)</span>
              <span className="text-slate-400">0.0 (Neutral)</span>
              <span className="text-emerald-400">+1.0 (Bullish)</span>
            </div>
            
            {/* The slider visual */}
            <div className="w-full h-2.5 bg-white/5 border border-white/5 rounded-full mt-2 relative">
              {/* Gradient track */}
              <div className="absolute inset-0 bg-gradient-to-r from-rose-500/50 via-slate-500/20 to-emerald-500/50 rounded-full"></div>
              {/* Indicator pointer */}
              <div 
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center z-10 transition-all duration-1000"
                style={{ left: `${indicatorPosition}%` }}
              >
                <div className="w-4 h-4 bg-white border-2 border-indigo-500 rounded-full shadow-[0_0_8px_#818cf8] cursor-pointer"></div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Computed sentiment polarity score:</span>
            <span className="text-sm font-extrabold font-mono text-white bg-white/5 px-2.5 py-0.5 rounded border border-white/10">
              {data.sentimentScore > 0 ? `+${data.sentimentScore.toFixed(2)}` : data.sentimentScore.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Article Count Badges */}
      <div className="flex flex-wrap gap-3">
        <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-semibold text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          Positive: {data.positiveCount}
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 border border-rose-500/20 rounded-full text-xs font-semibold text-rose-400">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
          Negative: {data.negativeCount}
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-500/10 border border-slate-500/20 rounded-full text-xs font-semibold text-slate-400">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
          Neutral: {data.neutralCount}
        </span>
      </div>

      {/* News Articles List */}
      <div>
        <h4 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wider">Latest News Scan</h4>
        
        {data.articles.length === 0 ? (
          <div className="text-center py-8 border border-white/5 rounded-xl bg-white/2 text-slate-500 text-sm">
            No recent news articles found for this company.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.articles.slice(0, 6).map((article, index) => {
              const badge = getSentimentBadge(article.sentiment);
              return (
                <a
                  key={index}
                  id={`news-article-link-${index}`}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-xl glass-card flex flex-col justify-between hover:bg-white/5 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 group cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start gap-4">
                      <span className="text-[10px] font-bold text-indigo-400/90 font-mono tracking-wider uppercase">
                        {article.source}
                      </span>
                      <span className={`flex items-center gap-1.5 px-2 py-0.5 border rounded-full text-[9px] font-bold uppercase tracking-wider ${badge.bg}`}>
                        <span className={`w-1 h-1 rounded-full ${badge.dot}`}></span>
                        {article.sentiment}
                      </span>
                    </div>
                    <h5 className="text-sm font-bold text-slate-100 group-hover:text-white line-clamp-2 leading-snug">
                      {article.title}
                    </h5>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {article.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500 font-semibold font-mono">
                    <span>{formatDate(article.publishedAt)}</span>
                    <span className="text-indigo-400 group-hover:underline flex items-center gap-0.5 font-sans">
                      Read Article
                      <svg className="w-3 h-3 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
