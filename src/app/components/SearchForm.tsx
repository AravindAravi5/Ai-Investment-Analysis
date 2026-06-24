"use client";

import React, { useState } from "react";

interface SearchFormProps {
  onSubmit: (company: string) => void;
  isLoading: boolean;
}

export default function SearchForm({ onSubmit, isLoading }: SearchFormProps) {
  const [company, setCompany] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (company.trim() && !isLoading) {
      onSubmit(company.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl relative z-10 animate-fade-in-up">
      {/* Decorative Glow Behind Search Box */}
      <div className="absolute -inset-1.5 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-2xl blur-lg opacity-40 group-focus-within:opacity-75 transition duration-500"></div>
      
      <div className="relative flex items-center bg-[#0d0e25]/90 rounded-2xl p-1.5 border border-white/10 shadow-2xl focus-within:border-purple-500/50 transition-all duration-300">
        <input
          id="company-search-input"
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Enter company name or ticker (e.g., Apple, TSLA, Microsoft...)"
          disabled={isLoading}
          className="flex-1 bg-transparent px-4 py-3 text-base text-slate-100 placeholder-slate-400 focus:outline-none disabled:opacity-50"
        />
        
        <button
          id="search-submit-button"
          type="submit"
          disabled={isLoading || !company.trim()}
          className="relative overflow-hidden group flex items-center justify-center bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium px-6 py-3 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Analyzing...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span>Research</span>
            </div>
          )}
        </button>
      </div>

      {/* Suggested Searches */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4 text-xs text-slate-400">
        <span>Try searching:</span>
        {["Apple", "Nvidia", "Tesla", "Microsoft", "Amazon"].map((name) => (
          <button
            key={name}
            id={`suggested-search-${name.toLowerCase()}`}
            type="button"
            onClick={() => !isLoading && setCompany(name)}
            className="px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-md transition-all duration-200 cursor-pointer"
          >
            {name}
          </button>
        ))}
      </div>
    </form>
  );
}
