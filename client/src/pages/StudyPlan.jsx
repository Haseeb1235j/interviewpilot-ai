import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Play, CheckCircle2, Clock, BookOpen, Sparkles, RefreshCw } from 'lucide-react';
import { useUserStore } from '../store/userStore.js';
import { interviewService } from '../services/interviewService.js';

export default function StudyPlan() {
  const navigate = useNavigate();
  const { resumeData, profile } = useUserStore();

  const [loading, setLoading] = useState(false);
  const [studyPlan, setStudyPlan] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});

  // Input states
  const [role, setRole] = useState(profile.targetRole || 'Software Engineer');
  const [hours, setHours] = useState(2);
  const [days, setDays] = useState(5);

  // Load existing plan from LocalStorage
  useEffect(() => {
    const cached = localStorage.getItem('ip_study_plan');
    if (cached) {
      try {
        setStudyPlan(JSON.parse(cached));
      } catch (e) {
        console.error(e);
      }
    }

    const cachedChecks = localStorage.getItem('ip_study_plan_checks');
    if (cachedChecks) {
      try {
        setCheckedItems(JSON.parse(cachedChecks));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await interviewService.generateStudyPlan({
        role,
        availableDaysPerWeek: days,
        hoursPerDay: hours,
        resumeData
      });
      setStudyPlan(data);
      localStorage.setItem('ip_study_plan', JSON.stringify(data));
      
      // Reset checks
      setCheckedItems({});
      localStorage.removeItem('ip_study_plan_checks');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleCheck = (day, topic) => {
    const key = `${day}_${topic}`;
    const updated = {
      ...checkedItems,
      [key]: !checkedItems[key]
    };
    setCheckedItems(updated);
    localStorage.setItem('ip_study_plan_checks', JSON.stringify(updated));
  };

  const handlePracticeLaunch = (topic) => {
    navigate('/interview', {
      state: {
        role,
        interviewType: 'mixed',
        difficulty: 'medium',
        sessionGoal: `Focused practice on study topic: ${topic}`
      }
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Title */}
      <div className="space-y-2 text-center md:text-left">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white flex items-center justify-center md:justify-start space-x-2">
          <Calendar className="w-8 h-8 text-cyan-400" />
          <span>7-Day Study Roadmap</span>
        </h2>
        <p className="text-sm text-slate-400">
          Build a daily syllabus optimized for your target role, track checklist completion, and trigger mock practice runs.
        </p>
      </div>

      {/* Configuration Form */}
      <div className="glass-card p-6">
        <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end text-xs font-semibold">
          <div className="space-y-1">
            <label className="text-slate-400">Target Role</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full p-2.5 bg-surface-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-400">Hours Per Day</label>
            <select
              value={hours}
              onChange={(e) => setHours(parseInt(e.target.value, 10))}
              className="w-full p-2.5 bg-surface-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none"
            >
              {[1, 2, 3, 4, 6].map(h => (
                <option key={h} value={h}>{h} Hours</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-slate-400">Days Per Week</label>
            <select
              value={days}
              onChange={(e) => setDays(parseInt(e.target.value, 10))}
              className="w-full p-2.5 bg-surface-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none"
            >
              {[3, 4, 5, 6, 7].map(d => (
                <option key={d} value={d}>{d} Days</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-2.5 flex items-center justify-center space-x-1"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Build Syllabus</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Loading */}
      {loading && (
        <div className="glass-card p-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-4">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <span className="text-xs font-semibold animate-pulse">Designing study plan and mapping mock milestones...</span>
        </div>
      )}

      {/* Plan Columns Display */}
      {!loading && studyPlan && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          {/* Summary badge row */}
          <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-300">
            <div className="p-3 bg-surface-800/40 border border-slate-700/30 rounded-xl flex items-center space-x-2">
              <Clock className="w-4.5 h-4.5 text-cyan-400" />
              <span>Projected Readiness: <strong className="text-cyan-400">{studyPlan.readinessProjection}</strong></span>
            </div>
            <div className="p-3 bg-surface-800/40 border border-slate-700/30 rounded-xl flex items-center space-x-2">
              <BookOpen className="w-4.5 h-4.5 text-accent-purple" />
              <span>Priority: <strong className="text-accent-purple">{studyPlan.prioritySkills?.join(', ')}</strong></span>
            </div>
          </div>

          {/* Kanban Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4 items-start">
            {studyPlan.plan?.days?.map((dayObj) => {
              // Calculate daily progress percentage
              const topics = dayObj.topics || [];
              const checkedCount = topics.filter(t => checkedItems[`${dayObj.day}_${t}`]).length;
              const progressPct = topics.length > 0 ? Math.round((checkedCount / topics.length) * 100) : 0;

              return (
                <div key={dayObj.day} className="glass-card p-4 flex flex-col space-y-3 min-w-[150px]">
                  {/* Column Header */}
                  <div className="border-b border-slate-800 pb-2 space-y-0.5">
                    <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest block">
                      DAY {dayObj.day}
                    </span>
                    <span className="text-xs font-bold text-slate-200 block truncate" title={dayObj.focus}>
                      {dayObj.focus}
                    </span>
                    
                    {/* Tiny Progress bar */}
                    <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden mt-1.5">
                      <div className="h-full bg-emerald-400 transition-all duration-300" style={{ width: `${progressPct}%` }}></div>
                    </div>
                  </div>

                  {/* Topics List */}
                  <div className="space-y-2 flex-grow min-h-[120px]">
                    {topics.map((topic, tIdx) => {
                      const isChecked = checkedItems[`${dayObj.day}_${topic}`];
                      return (
                        <div 
                          key={tIdx}
                          className="p-2 bg-surface-900/60 border border-slate-850 rounded text-[10px] space-y-1.5 flex flex-col justify-between"
                        >
                          <button
                            onClick={() => toggleCheck(dayObj.day, topic)}
                            className="flex items-start space-x-1.5 text-left text-slate-300 hover:text-slate-100 transition-colors w-full font-medium"
                          >
                            {isChecked ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <span className="w-3.5 h-3.5 rounded border border-slate-700 shrink-0 inline-block mt-0.5"></span>
                            )}
                            <span className={isChecked ? 'line-through text-slate-500' : 'text-slate-300'}>
                              {topic}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom Milestone & Practice launch */}
                  <div className="pt-2 border-t border-slate-850 space-y-2">
                    <div className="text-[9px] text-slate-500 font-semibold leading-tight">
                      <span className="text-[8px] text-slate-600 block uppercase">MILESTONE</span>
                      {dayObj.milestone}
                    </div>
                    
                    <button
                      onClick={() => handlePracticeLaunch(dayObj.focus)}
                      className="w-full flex items-center justify-center space-x-1 py-1.5 bg-brand-600/10 border border-brand-500/20 rounded text-[9px] font-bold text-brand-400 hover:bg-brand-600/20 transition-all"
                    >
                      <Play className="w-2.5 h-2.5" />
                      <span>Practice Day</span>
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Empty State */}
      {!loading && !studyPlan && (
        <div className="glass-card p-12 text-center flex flex-col items-center justify-center space-y-3">
          <Calendar className="w-12 h-12 text-slate-600" />
          <h4 className="text-sm font-bold text-slate-300">No Study Roadmap Generated</h4>
          <p className="text-xs text-slate-500 max-w-sm">
            Configure your target options above to generate a customized 7-day Kanban study guide.
          </p>
        </div>
      )}
    </div>
  );
}
