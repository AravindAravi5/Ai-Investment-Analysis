"use client";

import React, { useState } from "react";
import { InvestmentReport } from "@/lib/types";
import ScoreGauge from "./ScoreGauge";
import FinancialCharts from "./FinancialCharts";
import NewsSentiment from "./NewsSentiment";
import CompanyOverview from "./CompanyOverview";

interface ReportViewProps {
  report: InvestmentReport;
}

type TabType = "summary" | "financials" | "sentiment" | "intelligence" | "sources";

export default function ReportView({ report }: ReportViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>("summary");

  // Format date
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZoneName: "short"
      });
    } catch {
      return dateStr;
    }
  };

  // Extract base domain from url
  const getDomain = (url: string) => {
    try {
      return new URL(url).hostname.replace("www.", "");
    } catch {
      return url;
    }
  };

  return (
    <div className="w-full max-w-5xl mt-12 space-y-8 animate-fade-in-up">
      {/* Report Header */}
      <div className="p-6 md:p-8 rounded-2xl glass-card relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        {/* Background gradient flare */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl -z-10"></div>
        
        <div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-mono font-bold text-slate-300">
              {report.ticker}
            </span>
            <span className="text-xs text-indigo-400 font-semibold tracking-wider uppercase">
              {report.companyResearch.industry}
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-2 tracking-tight">
            {report.company}
          </h2>
          <p className="text-xs text-slate-500 font-medium font-mono mt-1">
            Generated: {formatDate(report.generatedAt)}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 border border-white/5 bg-white/2 px-4 py-2 rounded-xl">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Verified Sources & Live APIs</span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex overflow-x-auto gap-2 p-1.5 bg-[#0d0e25]/60 border border-white/5 rounded-xl no-scrollbar">
        {(
          [
            { id: "summary", label: "Executive Summary", icon: "📑" },
            { id: "financials", label: "Financial Analysis", icon: "📊" },
            { id: "sentiment", label: "Market Sentiment", icon: "📰" },
            { id: "intelligence", label: "Business Intel", icon: "🔍" },
            { id: "sources", label: "Sources Cited", icon: "🔗" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            id={`report-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all duration-200 cursor-pointer ${
              activeTab === tab.id
                ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/10"
                : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="min-h-[400px]">
        {/* TAB 1: SUMMARY */}
        {activeTab === "summary" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up">
            {/* Score & recommendation gauge */}
            <div className="lg:col-span-1 flex flex-col gap-6">
              <ScoreGauge score={report.investmentScore} label={report.scoreLabel} />
              
              {/* Highlight Recommendation */}
              <div className="p-5 rounded-xl glass-card flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-[11px] font-medium text-indigo-400 uppercase tracking-wider mb-2">Recommendation Summary</h4>
                  <p className="text-sm font-bold text-slate-100 leading-relaxed font-sans">
                    {report.recommendation}
                  </p>
                </div>
              </div>
            </div>

            {/* Reasoning and details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Reasoning */}
              <div className="p-6 rounded-xl glass-card space-y-4">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Analytical Reasoning</h4>
                <p className="text-sm text-slate-300 leading-relaxed font-sans whitespace-pre-line">
                  {report.reasoning}
                </p>
              </div>

              {/* Strengths & Weaknesses Grids */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Strengths */}
                <div className="p-5 rounded-xl glass-card border-emerald-500/10 bg-emerald-950/5">
                  <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Strengths (Bulls)
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {report.strengths.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-2 leading-relaxed">
                        <span className="text-emerald-400 mt-0.5">•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div className="p-5 rounded-xl glass-card border-rose-500/10 bg-rose-950/5">
                  <h4 className="text-xs font-semibold text-rose-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Weaknesses (Bears)
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {report.weaknesses.map((weak, idx) => (
                      <li key={idx} className="flex items-start gap-2 leading-relaxed">
                        <span className="text-rose-400 mt-0.5">•</span>
                        <span>{weak}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Risks */}
              <div className="p-5 rounded-xl glass-card border-yellow-500/10 bg-yellow-950/5">
                <h4 className="text-xs font-semibold text-yellow-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  Key Risks & Headwinds
                </h4>
                <ul className="space-y-2 text-xs text-slate-300">
                  {report.risks.map((risk, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <span className="text-yellow-400 mt-0.5">•</span>
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FINANCIALS */}
        {activeTab === "financials" && (
          <div className="animate-fade-in-up">
            <FinancialCharts data={report.financialData} />
          </div>
        )}

        {/* TAB 3: SENTIMENT */}
        {activeTab === "sentiment" && (
          <div className="animate-fade-in-up">
            <NewsSentiment data={report.newsData} />
          </div>
        )}

        {/* TAB 4: INTELLIGENCE */}
        {activeTab === "intelligence" && (
          <div className="animate-fade-in-up">
            <CompanyOverview data={report.companyResearch} />
          </div>
        )}

        {/* TAB 5: SOURCES */}
        {activeTab === "sources" && (
          <div className="p-6 rounded-xl glass-card space-y-4 animate-fade-in-up">
            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">References & Citations</h4>
            <p className="text-xs text-slate-400">
              The report was compiled using real-time search queries and stock API pipelines. Here are the source materials retrieved:
            </p>
            
            {report.sources.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No source links captured.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                {report.sources.map((src, idx) => (
                  <a
                    key={idx}
                    id={`source-link-${idx}`}
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 bg-white/2 hover:bg-white/5 border border-white/5 hover:border-white/10 rounded-lg text-xs flex justify-between items-center group transition-all cursor-pointer"
                  >
                    <div className="space-y-0.5 truncate pr-4">
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Reference {idx + 1}</span>
                      <p className="text-slate-300 font-mono truncate">{getDomain(src)}</p>
                    </div>
                    <span className="text-indigo-400 group-hover:text-white transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
