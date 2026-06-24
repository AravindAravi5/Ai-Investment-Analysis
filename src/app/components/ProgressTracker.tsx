"use client";

import React from "react";

interface ProgressTrackerProps {
  currentStep: string | null;
  completedSteps: string[];
}

interface StepItem {
  key: string;
  label: string;
  description: string;
  icon: string;
}

const STEPS: StepItem[] = [
  {
    key: "fetching_financials",
    label: "Financial Analysis",
    description: "Finnhub profile & statement data",
    icon: "📊",
  },
  {
    key: "fetching_news",
    label: "Market Sentiment",
    description: "Latest news & sentiment scoring",
    icon: "📰",
  },
  {
    key: "researching_company",
    label: "Strategic Research",
    description: "Products, competition, business model",
    icon: "🔍",
  },
  {
    key: "generating_report",
    label: "AI Analyst Synthesis",
    description: "LLM synthesis & final scoring",
    icon: "🤖",
  },
];

export default function ProgressTracker({ currentStep, completedSteps }: ProgressTrackerProps) {
  if (!currentStep) return null;

  return (
    <div className="w-full max-w-3xl glass-card rounded-2xl p-6 md:p-8 mt-12 animate-fade-in-up">
      <h3 className="text-lg font-semibold text-slate-100 mb-6 text-center">
        AI Analyst Working...
      </h3>
      
      <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-0">
        {/* Connection Line (Desktop) */}
        <div className="absolute top-[28px] left-[5%] right-[5%] h-0.5 bg-white/5 hidden md:block -z-10">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-500"
            style={{
              width: `${
                completedSteps.length === 0 ? 0 : 
                completedSteps.length === 1 ? 33 : 
                completedSteps.length === 2 ? 66 : 
                completedSteps.length >= 3 ? 100 : 0
              }%`
            }}
          />
        </div>

        {STEPS.map((step, idx) => {
          const isCompleted = completedSteps.includes(step.key);
          const isActive = currentStep === step.key;

          return (
            <div 
              key={step.key} 
              id={`progress-step-${step.key}`}
              className="flex md:flex-col items-center md:text-center w-full md:w-1/4 group"
            >
              {/* Step Circle */}
              <div 
                className={`relative flex items-center justify-center w-14 h-14 rounded-full border transition-all duration-300 ${
                  isCompleted 
                    ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" 
                    : isActive 
                      ? "bg-purple-500/15 border-purple-500 shadow-[0_0_15px_rgba(139,92,246,0.3)] text-purple-300"
                      : "bg-white/5 border-white/5 text-slate-500"
                }`}
              >
                {/* Active step pulsing outer border */}
                {isActive && (
                  <span className="absolute -inset-1 rounded-full border border-purple-500/30 animate-ping opacity-75"></span>
                )}
                
                <span className="text-xl">
                  {isCompleted ? (
                    <svg className="w-6 h-6 stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    step.icon
                  )}
                </span>
                
                {/* Step Number Badge */}
                <span className={`absolute -top-1.5 -right-1.5 flex items-center justify-center w-5.5 h-5.5 rounded-full text-[10px] font-bold ${
                  isCompleted 
                    ? "bg-emerald-500 text-slate-900" 
                    : isActive 
                      ? "bg-purple-500 text-white" 
                      : "bg-white/10 text-slate-400"
                }`}>
                  {idx + 1}
                </span>
              </div>

              {/* Step Text */}
              <div className="ml-4 md:ml-0 md:mt-4 text-left md:text-center">
                <p className={`text-sm font-semibold transition-colors duration-300 ${
                  isCompleted 
                    ? "text-emerald-400" 
                    : isActive 
                      ? "text-purple-300" 
                      : "text-slate-400"
                }`}>
                  {step.label}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug md:max-w-[150px] mx-auto">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Current Step Detailed Message */}
      <div className="mt-8 pt-5 border-t border-white/5 flex items-center justify-center gap-3">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
        </span>
        <span className="text-xs text-cyan-400/90 font-mono tracking-wide">
          {STEPS.find(s => s.key === currentStep)?.description || "Initializing analyst pipeline..."}
        </span>
      </div>
    </div>
  );
}
