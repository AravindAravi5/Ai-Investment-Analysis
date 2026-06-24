"use client";

import React, { useEffect, useState } from "react";

interface ScoreGaugeProps {
  score: number;
  label: string;
}

export default function ScoreGauge({ score, label }: ScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const duration = 1200; // ms
    const startTime = performance.now();
    
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (outQuart)
      const ease = 1 - Math.pow(1 - progress, 4);
      
      setAnimatedScore(Math.round(ease * score));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [score]);

  // Color config based on score value
  const getColorConfig = (val: number) => {
    if (val >= 80) return { stroke: "#10b981", text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30", glow: "score-glow-emerald" };
    if (val >= 60) return { stroke: "#22c55e", text: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/30", glow: "score-glow-green" };
    if (val >= 40) return { stroke: "#eab308", text: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/30", glow: "score-glow-yellow" };
    if (val >= 20) return { stroke: "#f97316", text: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/30", glow: "score-glow-orange" };
    return { stroke: "#ef4444", text: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30", glow: "score-glow-red" };
  };

  const config = getColorConfig(score);

  // SVG parameters
  const radius = 60;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  return (
    <div className={`flex flex-col items-center justify-center p-6 rounded-2xl glass-card ${config.glow} w-full max-w-[280px] mx-auto`}>
      <span className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-4">
        Investment Score
      </span>
      
      <div className="relative w-36 h-36 flex items-center justify-center">
        {/* SVG gauge */}
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
          {/* Background circle */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            className="stroke-white/5"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            stroke={config.stroke}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.1s ease-out" }}
          />
        </svg>
        
        {/* Score text overlay */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-extrabold tracking-tight text-white">
            {animatedScore}
          </span>
          <span className="text-[10px] text-slate-500 font-medium uppercase mt-0.5">
            of 100
          </span>
        </div>
      </div>

      <div className={`mt-5 px-4 py-1.5 rounded-full border text-sm font-bold tracking-wide ${config.text} ${config.bg} ${config.border}`}>
        {label}
      </div>
    </div>
  );
}
