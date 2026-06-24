"use client";

import React, { useState } from "react";
import SearchForm from "./SearchForm";
import ProgressTracker from "./ProgressTracker";
import ReportView from "./ReportView";
import { InvestmentReport } from "@/lib/types";

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<InvestmentReport | null>(null);
  const [currentStep, setCurrentStep] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  const handleSearchSubmit = async (companyName: string) => {
    setLoading(true);
    setError(null);
    setReport(null);
    setCurrentStep("fetching_financials");
    setCompletedSteps([]);

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ company: companyName }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || "Failed to initialize analysis pipeline.");
      }

      if (!response.body) {
        throw new Error("No response body stream received.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine.startsWith("data: ")) {
            const jsonStr = trimmedLine.substring(6).trim();
            if (!jsonStr) continue;

            try {
              const payload = JSON.parse(jsonStr);

              if (payload.type === "progress") {
                setCurrentStep(payload.step);
                
                // Map completed steps based on progress sequence
                if (payload.step === "fetching_financials") {
                  setCompletedSteps([]);
                } else if (payload.step === "fetching_news") {
                  setCompletedSteps(["fetching_financials"]);
                } else if (payload.step === "researching_company") {
                  setCompletedSteps(["fetching_financials", "fetching_news"]);
                } else if (payload.step === "generating_report") {
                  setCompletedSteps(["fetching_financials", "fetching_news", "researching_company"]);
                }
              } else if (payload.type === "complete") {
                setCompletedSteps([
                  "fetching_financials",
                  "fetching_news",
                  "researching_company",
                  "generating_report",
                ]);
                setReport(payload.report);
                setLoading(false);
                setCurrentStep(null);
              } else if (payload.type === "error") {
                setError(payload.message);
                setLoading(false);
                setCurrentStep(null);
              }
            } catch (parseErr) {
              console.error("Error parsing SSE line json:", parseErr);
            }
          }
        }
      }
    } catch (err: unknown) {
      console.error("Search error:", err);
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage || "An unexpected error occurred while requesting stock research.");
      setLoading(false);
      setCurrentStep(null);
    }
  };

  return (
    <div className="flex flex-col items-center justify-between min-h-screen px-4 py-16 md:py-24 relative overflow-hidden">
      {/* Dynamic Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[120px] -z-20 animate-pulse-slow"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-500/10 rounded-full blur-[120px] -z-20 animate-pulse-slow" style={{ animationDelay: "1.5s" }}></div>

      <main className="flex-1 w-full max-w-5xl flex flex-col items-center justify-start z-10 space-y-12">
        {/* Logo and Hero Header */}
        <div className="text-center space-y-4 max-w-3xl animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-semibold text-purple-300">
            <span className="flex h-2 w-2 rounded-full bg-purple-400 animate-ping"></span>
            Agent Version 1.0.0
          </div>
          
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            <span className="gradient-text">AI Investment </span>
            <span className="gradient-accent-text">Research Agent</span>
          </h1>
          
          <p className="text-sm md:text-base text-slate-400 leading-relaxed max-w-2xl mx-auto">
            Input any stock ticker or company name. Our agentic pipeline will pull live financials from Finnhub, news sentiment from NewsAPI, and perform Tavily searches to compile an institutional-grade investment thesis.
          </p>
        </div>

        {/* Search Input Box */}
        <div className="w-full flex justify-center">
          <SearchForm onSubmit={handleSearchSubmit} isLoading={loading} />
        </div>

        {/* Loader Step Updates */}
        {loading && (
          <div className="w-full flex justify-center">
            <ProgressTracker currentStep={currentStep} completedSteps={completedSteps} />
          </div>
        )}

        {/* Error Cards */}
        {error && (
          <div className="w-full max-w-2xl p-5 border border-rose-500/20 bg-rose-950/10 rounded-xl flex items-start gap-4 animate-fade-in-up">
            <div className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-rose-400 uppercase tracking-wide">Analysis Pipeline Failed</h4>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">{error}</p>
            </div>
          </div>
        )}

        {/* Generated Report View Dashboard */}
        {report && <ReportView report={report} />}
      </main>

      {/* Footer details */}
      <footer className="mt-16 text-center text-[10px] text-slate-600 font-mono tracking-wider z-10">
        © 2026 InsideIIM Research • Powered by Next.js & OpenAI
      </footer>
    </div>
  );
}
