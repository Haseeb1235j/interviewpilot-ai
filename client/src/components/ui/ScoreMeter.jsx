import React, { useState, useEffect } from 'react';

export default function ScoreMeter({ score = 0, label = "Readiness", size = 120, strokeWidth = 10 }) {
  const [displayValue, setDisplayValue] = useState(0);

  // Smooth tick up over 1.5 seconds
  useEffect(() => {
    let start = 0;
    const end = Math.min(100, Math.max(0, Math.round(score)));
    if (end === 0) {
      setDisplayValue(0);
      return;
    }
    const duration = 1200; // ms
    const increment = end / (duration / 16); // ~16ms per frame
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [score]);

  // Color mappings: 0-49 red, 50-69 yellow, 70-84 green, 85-100 cyan
  const getColor = (val) => {
    if (val < 50) return { stroke: '#f87171', bg: 'bg-rose-500/10', text: 'text-rose-400' };
    if (val < 70) return { stroke: '#fbbf24', bg: 'bg-amber-500/10', text: 'text-amber-400' };
    if (val < 85) return { stroke: '#4ade80', bg: 'bg-emerald-500/10', text: 'text-emerald-400' };
    return { stroke: '#22d3ee', bg: 'bg-cyan-500/10', text: 'text-cyan-400' };
  };

  const colors = getColor(score);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (displayValue / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center space-y-2">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background Track SVG */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-slate-800"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Active progress ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.stroke}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.1s ease-out' }}
          />
        </svg>

        {/* Text Center Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold font-mono ${colors.text}`}>
            {displayValue}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
            %
          </span>
        </div>
      </div>
      
      {label && (
        <span className="text-xs font-semibold text-slate-400 tracking-wide">
          {label}
        </span>
      )}
    </div>
  );
}
