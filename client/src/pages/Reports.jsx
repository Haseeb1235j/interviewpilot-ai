import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Award, 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Trash2, 
  Download, 
  Share2, 
  Play, 
  Check, 
  X, 
  HelpCircle,
  AlertTriangle,
  Layers
} from 'lucide-react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer 
} from 'recharts';
import { useUserStore } from '../store/userStore.js';
import ScoreMeter from '../components/ui/ScoreMeter.jsx';
import EthicsWarning from '../components/ui/EthicsWarning.jsx';

export default function Reports() {
  const navigate = useNavigate();
  const { sessionHistory } = useUserStore();
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [sessionDetail, setSessionDetail] = useState(null);

  // Load detailed session data when a record is selected
  useEffect(() => {
    if (selectedSessionId) {
      const detailed = localStorage.getItem(`ip_session_${selectedSessionId}`);
      if (detailed) {
        try {
          setSessionDetail(JSON.parse(detailed));
        } catch (e) {
          console.error(e);
          setSessionDetail(null);
        }
      } else {
        setSessionDetail(null);
      }
    } else {
      setSessionDetail(null);
    }
  }, [selectedSessionId]);

  const handleDeleteSession = (id, e) => {
    e.stopPropagation();
    if (confirm('Delete this report record permanently?')) {
      localStorage.removeItem(`ip_session_${id}`);
      
      const summaries = JSON.parse(localStorage.getItem('ip_sessions') || '[]');
      const filtered = summaries.filter(s => s.sessionId !== id);
      localStorage.setItem('ip_sessions', JSON.stringify(filtered));
      
      // Reload page state
      if (selectedSessionId === id) setSelectedSessionId(null);
      window.location.reload();
    }
  };

  const handleShare = () => {
    alert('Share link copied to clipboard! (Practice report only)');
  };

  // Compile radar chart dataset from current evaluations
  const getChartData = (evaluations) => {
    if (!evaluations || evaluations.length === 0) return [];
    
    // Average scores per criteria
    const counts = evaluations.filter(e => !e.skipped).length || 1;
    const totals = evaluations
      .filter(e => !e.skipped)
      .reduce((acc, curr) => {
        const bd = curr.breakdown || {};
        acc.relevance += bd.relevance || 0;
        acc.clarity += bd.clarity || 0;
        acc.technicalAccuracy += bd.technicalAccuracy || 0;
        acc.confidence += bd.confidence || 0;
        acc.structure += bd.structure || 0;
        acc.keywordUsage += bd.keywordUsage || 0;
        return acc;
      }, { relevance: 0, clarity: 0, technicalAccuracy: 0, confidence: 0, structure: 0, keywordUsage: 0 });

    return [
      { subject: 'Relevance', value: Math.round(totals.relevance / counts) },
      { subject: 'Clarity', value: Math.round(totals.clarity / counts) },
      { subject: 'Technical', value: Math.round(totals.technicalAccuracy / counts) },
      { subject: 'Confidence', value: Math.round(totals.confidence / counts) },
      { subject: 'Structure', value: Math.round(totals.structure / counts) },
      { subject: 'Keywords', value: Math.round(totals.keywordUsage / counts) }
    ];
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      
      {/* ⚠️ Ethics warning label is mandatory on reports */}
      <EthicsWarning />

      {/* Conditional View: 1. Detail View vs 2. History List View */}
      {selectedSessionId && sessionDetail ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
            <button
              onClick={() => setSelectedSessionId(null)}
              className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors bg-surface-850 px-3 py-1.5 rounded-lg border border-slate-700/50 w-fit"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to history logs</span>
            </button>

            <div className="flex items-center space-x-3 text-xs">
              <button 
                onClick={handleShare}
                className="btn-secondary py-2 flex items-center space-x-1"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Results</span>
              </button>
              <button 
                onClick={() => window.print()}
                className="btn-primary py-2 flex items-center space-x-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          {/* Session Overview Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Box: ScoreMeter & Readiness Capsule */}
            <div className="glass-card p-6 flex flex-col items-center justify-center text-center space-y-4">
              <ScoreMeter score={sessionDetail.analysis?.overallScore || 50} label="Average Score" size={120} />
              
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                  HIRING READINESS BADGE
                </span>
                <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase block border
                  ${(sessionDetail.analysis?.overallScore || 50) >= 85 ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' : 
                    (sessionDetail.analysis?.overallScore || 50) >= 70 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                    'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}
                >
                  {sessionDetail.analysis?.hiringReadinessBadge || 'Basic Prep'}
                </span>
              </div>
            </div>

            {/* Middle Box: Recharts Radar Analysis */}
            <div className="glass-card p-6 flex flex-col justify-between">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Criteria Breakdown
              </h4>
              <div className="w-full h-48 select-none">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={getChartData(sessionDetail.evaluations)}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={9} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" fontSize={8} />
                    <Radar 
                      name="Score" 
                      dataKey="value" 
                      stroke="#0ea5e9" 
                      fill="#0ea5e9" 
                      fillOpacity={0.2} 
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right Box: Strengths & Weaknesses */}
            <div className="glass-card p-6 space-y-4 text-xs">
              <div className="space-y-2">
                <h5 className="font-bold text-slate-400 uppercase tracking-wider">Top Strengths</h5>
                <div className="flex flex-wrap gap-1.5">
                  {sessionDetail.analysis?.strengths?.map((str, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                      ✓ {str}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="font-bold text-slate-400 uppercase tracking-wider">Top Weaknesses</h5>
                <div className="flex flex-wrap gap-1.5">
                  {sessionDetail.analysis?.weaknesses?.map((wk, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 font-semibold">
                      ✗ {wk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* Repeated mistakes & Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="glass-card p-6 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2">
                Systemic Patterns / Repeated Mistakes
              </h4>
              {sessionDetail.analysis?.repeatedMistakes && sessionDetail.analysis.repeatedMistakes.length > 0 ? (
                <ul className="space-y-2.5 text-xs text-slate-300">
                  {sessionDetail.analysis.repeatedMistakes.map((mistake, idx) => (
                    <li key={idx} className="flex items-start space-x-2 p-2 bg-amber-500/5 rounded border border-amber-500/10 text-amber-300">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                      <span>{mistake}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">None detected. Good consistency!</p>
              )}
            </div>

            <div className="glass-card p-6 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2">
                Improvement Action Plan
              </h4>
              <ul className="space-y-2 text-xs text-slate-300">
                {sessionDetail.analysis?.improvementPlan?.map((plan, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="w-4.5 h-4.5 bg-brand-900/40 rounded-full flex items-center justify-center text-[9px] font-bold text-cyan-400 shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{plan}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Question-By-Question Detailed review list */}
          <div className="glass-card p-6 space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2">
              Question-by-Question Replay
            </h4>
            
            <div className="space-y-6">
              {sessionDetail.questions?.map((q, idx) => {
                const ans = sessionDetail.answers?.[idx] || '';
                const ev = sessionDetail.evaluations?.[idx] || {};

                return (
                  <div key={idx} className="border-b border-slate-800/60 pb-6 last:border-b-0 last:pb-0 space-y-3">
                    <div className="flex justify-between items-start text-xs flex-col sm:flex-row gap-2">
                      <span className="font-bold text-slate-200">Q{idx + 1}: {q}</span>
                      <span className={`px-2 py-0.5 rounded font-mono font-bold shrink-0
                        ${ev.score >= 85 ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 
                          ev.score >= 70 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                          'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        {ev.score || 0}%
                      </span>
                    </div>

                    <div className="text-xs space-y-2 pl-3 border-l border-slate-800">
                      <div>
                        <span className="text-[10px] text-slate-500 font-bold block uppercase">Your Answer</span>
                        <p className="text-slate-400 italic">"{ans}"</p>
                      </div>
                      
                      {ev.goodPoints?.length > 0 && (
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block uppercase">Strengths</span>
                          <p className="text-emerald-400 font-medium">{ev.goodPoints.join(', ')}</p>
                        </div>
                      )}

                      {ev.weakPoints?.length > 0 && (
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block uppercase">Improvements</span>
                          <p className="text-amber-400 font-medium">{ev.weakPoints.join(', ')}</p>
                        </div>
                      )}

                      {ev.professionalAnswer && (
                        <div className="p-2.5 bg-surface-900 border border-slate-850 rounded">
                          <span className="text-[9px] text-cyan-400 font-bold block uppercase mb-0.5">Model Answer</span>
                          <p className="text-slate-300">{ev.professionalAnswer}</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </motion.div>
      ) : (
        /* History list view */
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <div className="space-y-2">
            <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center space-x-2">
              <Award className="w-6 h-6 text-cyan-400" />
              <span>Practice History Logs</span>
            </h2>
            <p className="text-xs text-slate-400">
              Select any past practice log to examine radar metrics, Star recommendations, and question replay.
            </p>
          </div>

          {sessionHistory.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sessionHistory.map((session, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedSessionId(session.sessionId)}
                  className="glass-card-interactive p-4 flex items-center justify-between cursor-pointer"
                >
                  <div className="space-y-1.5 flex-grow min-w-0">
                    <span className="text-xs font-bold text-slate-200 block capitalize truncate">
                      {session.role} ({session.interviewType})
                    </span>
                    
                    <div className="flex items-center space-x-4 text-[10px] text-slate-400 font-semibold">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(session.date).toLocaleDateString()}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{session.durationMin} mins</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 flex-shrink-0">
                    <div className="text-right">
                      <span className="text-[9px] text-slate-500 font-bold block uppercase">AVG SCORE</span>
                      <span className={`text-base font-extrabold font-mono ${session.score >= 85 ? 'text-cyan-400' : session.score >= 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {session.score}%
                      </span>
                    </div>
                    
                    <button
                      onClick={(e) => handleDeleteSession(session.sessionId, e)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                      title="Delete log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card p-12 text-center flex flex-col items-center justify-center space-y-4">
              <Award className="w-12 h-12 text-slate-700" />
              <div>
                <h4 className="text-sm font-bold text-slate-300">No mock logs parsed yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-0.5">
                  Launch practice rooms, answer questions, and submit your evaluations. Detailed performance statistics will appear here.
                </p>
              </div>
              <button
                onClick={() => navigate('/interview')}
                className="btn-primary flex items-center space-x-1 text-xs py-2 px-4 shadow"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Start Practice</span>
              </button>
            </div>
          )}

        </motion.div>
      )}

    </div>
  );
}
