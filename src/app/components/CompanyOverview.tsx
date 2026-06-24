"use client";

import React from "react";
import { CompanyResearch } from "@/lib/types";

interface CompanyOverviewProps {
  data: CompanyResearch;
}

export default function CompanyOverview({ data }: CompanyOverviewProps) {
  return (
    <div className="space-y-8">
      {/* Overview & Industry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2.5">
            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Business Profile</h4>
            <span className="px-2.5 py-0.5 bg-indigo-500/10 border border-indigo-500/25 rounded-md text-[10px] font-bold text-indigo-300 uppercase tracking-wider">
              {data.industry}
            </span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed font-sans">
            {data.overview}
          </p>
        </div>

        {/* Business Model Summary */}
        <div className="p-5 rounded-xl glass-card flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block mb-2">Business Model</span>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              {data.businessModel}
            </p>
          </div>
        </div>
      </div>

      {/* Core Products / Services */}
      <div>
        <h4 className="text-sm font-semibold text-slate-400 mb-3.5 uppercase tracking-wider">Core Products & Services</h4>
        {data.products.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No products listed.</p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {data.products.map((product, idx) => (
              <span
                key={idx}
                className="px-3.5 py-1.5 bg-white/5 border border-white/5 hover:border-indigo-500/30 rounded-lg text-xs font-semibold text-slate-300 hover:text-indigo-300 hover:bg-indigo-500/5 transition-all duration-200"
              >
                {product}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Key Competitors */}
      <div>
        <h4 className="text-sm font-semibold text-slate-400 mb-3.5 uppercase tracking-wider">Key Industry Peers</h4>
        {data.competitors.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No competitors listed.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {data.competitors.map((comp, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl glass-card text-center hover:border-purple-500/30 transition-all duration-200 group"
              >
                <span className="text-sm font-bold text-slate-300 group-hover:text-purple-300 transition-colors">
                  {comp}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Developments Timeline */}
      <div>
        <h4 className="text-sm font-semibold text-slate-400 mb-5 uppercase tracking-wider">Recent Developments</h4>
        {data.recentDevelopments.length === 0 ? (
          <div className="text-center py-6 border border-white/5 rounded-xl bg-white/2 text-slate-500 text-sm">
            No recent timeline developments found.
          </div>
        ) : (
          <div className="relative pl-6 border-l border-white/10 space-y-6">
            {data.recentDevelopments.map((dev, idx) => (
              <div key={idx} className="relative group">
                {/* Timeline Dot */}
                <span className="absolute -left-[31px] top-1 flex h-2.5 w-2.5 rounded-full bg-indigo-500 group-hover:bg-purple-400 transition-colors border border-[#060713]"></span>
                
                <div className="p-3.5 rounded-xl glass-card bg-[#0b0c20]/40 group-hover:bg-[#0b0c20]/75 transition-all duration-200">
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {dev}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
