import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, ChevronDown, ChevronUp, Star, Lightbulb, RefreshCw } from 'lucide-react';
import ScoreMeter from './ScoreMeter.jsx';

export default function EvaluationCard({ evaluation }) {
  const [isOpen, setIsOpen] = useState(true);

  if (!evaluation) return null;

  const {
    score = 0,
    breakdown = {},
    readinessLevel = "Basic Prep",
    goodPoints = [],
    weakPoints = [],
    mistakes = [],
    betterAnswer = "",
    shortAnswer = "",
    professionalAnswer = "",
    keywordsToRemember = [],
    missingKeywords = [],
    nextFollowUpQuestion = "",
    teachingNote = "",
    encouragement = ""
  } = evaluation;

  // Stagger animation container
  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.1,
        duration: 0.4
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 5 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full bg-surface-800/80 backdrop-blur-md border border-slate-700/50 rounded-xl p-6 shadow-xl space-y-6"
    >
      {/* 1. Header Score & Readiness */}
      <div className="flex flex-col md:flex-row items-center md:items-start justify-between space-y-4 md:space-y-0 md:space-x-6 border-b border-slate-700/50 pb-5">
        <div className="flex-shrink-0">
          <ScoreMeter score={score} label="Score" size={100} />
        </div>
        
        <div className="flex-grow text-center md:text-left space-y-2">
          <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-3">
            <h4 className="text-lg font-bold text-white">Answer Evaluation</h4>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide capitalize
              ${score >= 85 ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 
                score >= 70 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              }`}
            >
              {readinessLevel}
            </span>
          </div>
          
          <p className="text-sm text-slate-300 italic">
            "{encouragement || 'Keep practicing to master this concept.'}"
          </p>

          {teachingNote && (
            <div className="inline-flex items-center space-x-1 text-xs text-brand-500/90 font-medium">
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Coaching Note: {teachingNote}</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Score Breakdown Bars */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-b border-slate-700/50 pb-5">
        {Object.entries(breakdown).map(([key, val]) => {
          // Format label from camelCase to Title Case
          const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
          return (
            <div key={key} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">{label}</span>
                <span className="font-mono font-bold text-slate-200">{val}%</span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500
                    ${val >= 85 ? 'bg-cyan-400' : val >= 70 ? 'bg-emerald-400' : 'bg-amber-400'}`}
                  style={{ width: `${val}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Strengths and Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-slate-700/50 pb-5">
        {/* Strengths */}
        <div className="space-y-2">
          <h5 className="text-xs font-bold tracking-wider text-emerald-400 uppercase flex items-center space-x-1.5">
            <Check className="w-4 h-4" />
            <span>Key Strengths</span>
          </h5>
          {goodPoints.length > 0 ? (
            <ul className="space-y-1.5">
              {goodPoints.map((pt, i) => (
                <li key={i} className="text-xs text-slate-300 flex items-start space-x-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0"></span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">None identified.</p>
          )}
        </div>

        {/* Weaknesses / Mistakes */}
        <div className="space-y-2">
          <h5 className="text-xs font-bold tracking-wider text-rose-400 uppercase flex items-center space-x-1.5">
            <X className="w-4 h-4" />
            <span>Areas to Improve</span>
          </h5>
          {(weakPoints.length > 0 || mistakes.length > 0) ? (
            <ul className="space-y-1.5">
              {[...weakPoints, ...mistakes].map((pt, i) => (
                <li key={i} className="text-xs text-slate-300 flex items-start space-x-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 flex-shrink-0"></span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">None identified. Perfect start!</p>
          )}
        </div>
      </div>

      {/* 4. Expected & Missing Keywords */}
      {(keywordsToRemember.length > 0 || missingKeywords.length > 0) && (
        <div className="space-y-2.5 border-b border-slate-700/50 pb-5">
          <h5 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
            Keyword Analysis
          </h5>
          <div className="flex flex-wrap gap-2">
            {keywordsToRemember.map((kw, i) => (
              <span key={i} className="px-2 py-1 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                ✓ {kw}
              </span>
            ))}
            {missingKeywords.map((kw, i) => (
              <span key={i} className="px-2 py-1 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                ✗ {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 5. Accordion for Refined/Better Answers */}
      <div className="border border-slate-700/40 rounded-lg overflow-hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between p-3 text-sm font-semibold bg-surface-900/60 hover:bg-surface-900 text-slate-200 transition-colors"
        >
          <div className="flex items-center space-x-2">
            <RefreshCw className="w-4 h-4 text-brand-500" />
            <span>How to answer this better</span>
          </div>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="bg-surface-900/40 border-t border-slate-800"
            >
              <div className="p-4 space-y-4 text-sm leading-relaxed">
                {betterAnswer && (
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-400 uppercase block">Refined answer structure:</span>
                    <p className="text-slate-300">{betterAnswer}</p>
                  </div>
                )}

                {shortAnswer && (
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-400 uppercase block">30-second version:</span>
                    <p className="text-slate-300 italic">"{shortAnswer}"</p>
                  </div>
                )}

                {professionalAnswer && (
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-400 uppercase block">Full professional (STAR format):</span>
                    <p className="text-slate-300 border-l-2 border-brand-600 pl-3">{professionalAnswer}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 6. Follow-up Question Prompter */}
      {nextFollowUpQuestion && (
        <div className="p-4 bg-brand-900/10 border border-brand-600/20 rounded-xl flex flex-col space-y-1 bg-opacity-10 glow-cyan/5">
          <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest flex items-center space-x-1">
            <Star className="w-3.5 h-3.5 fill-cyan-400 animate-spin" style={{ animationDuration: '4s' }} />
            <span>Suggested Follow-Up</span>
          </span>
          <p className="text-sm font-semibold text-slate-200">
            {nextFollowUpQuestion}
          </p>
        </div>
      )}
    </motion.div>
  );
}
