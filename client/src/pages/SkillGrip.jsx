import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Search, CheckSquare, Star, ArrowRight, Play, CheckCircle2, ChevronRight, RefreshCw } from 'lucide-react';
import { useUserStore } from '../store/userStore.js';
import { interviewService } from '../services/interviewService.js';
import ScoreMeter from '../components/ui/ScoreMeter.jsx';

export default function SkillGrip() {
  const { resumeData } = useUserStore();
  const [skills, setSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [coachingData, setCoachingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [customSkill, setCustomSkill] = useState('');
  const [confidence, setConfidence] = useState(50);
  const [checklists, setChecklists] = useState({});

  // Sync skills from parsed resume
  useEffect(() => {
    if (resumeData?.skills) {
      const allSkills = Object.values(resumeData.skills).flat();
      const unique = [...new Set(allSkills)].filter(Boolean);
      setSkills(unique);
      if (unique.length > 0 && !selectedSkill) {
        setSelectedSkill(unique[0]);
      }
    }
  }, [resumeData, selectedSkill]);

  // Load confidence rating from LocalStorage
  useEffect(() => {
    if (selectedSkill) {
      const stored = localStorage.getItem(`ip_skill_conf_${selectedSkill}`);
      setConfidence(stored ? parseInt(stored, 10) : 50);
    }
  }, [selectedSkill]);

  // Fetch coaching data
  const loadCoachingModule = async (skillName) => {
    if (!skillName) return;
    setLoading(true);
    setCoachingData(null);
    try {
      const data = await interviewService.getSkillCoach({
        skill: skillName,
        role: resumeData?.experience?.[0]?.title || 'Software Engineer',
        resumeData
      });
      setCoachingData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedSkill) {
      loadCoachingModule(selectedSkill);
    }
  }, [selectedSkill]);

  const handleConfidenceChange = (val) => {
    setConfidence(val);
    localStorage.setItem(`ip_skill_conf_${selectedSkill}`, val);
    
    // Save to global skill progress
    const progress = JSON.parse(localStorage.getItem('ip_skill_progress') || '{}');
    progress[selectedSkill] = val;
    localStorage.setItem('ip_skill_progress', JSON.stringify(progress));
  };

  const handleCustomSkillSubmit = (e) => {
    e.preventDefault();
    if (customSkill.trim()) {
      setSkills(prev => [...new Set([customSkill.trim(), ...prev])]);
      setSelectedSkill(customSkill.trim());
      setCustomSkill('');
    }
  };

  const toggleCheck = (idx) => {
    setChecklists(prev => ({
      ...prev,
      [`${selectedSkill}_${idx}`]: !prev[`${selectedSkill}_${idx}`]
    }));
  };

  // Filter skills by search query
  const filteredSkills = skills.filter(s => s.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 pb-12">
      
      {/* Left sidebar: Skill list & custom adder */}
      <div className="lg:col-span-1 glass-card p-4 flex flex-col space-y-4 h-fit max-h-[600px]">
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
          <Cpu className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-200">Skill Library</h3>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills..."
            className="w-full pl-9 pr-3 py-2 bg-surface-900 border border-slate-700 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-brand-500"
          />
        </div>

        {/* Skill list scroll */}
        <div className="flex-grow overflow-y-auto space-y-1 pr-1 text-xs">
          {filteredSkills.map(sk => (
            <button
              key={sk}
              onClick={() => setSelectedSkill(sk)}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors font-medium
                ${selectedSkill === sk 
                  ? 'bg-brand-600/20 text-cyan-400 border border-brand-500/30' 
                  : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'}`}
            >
              {sk}
            </button>
          ))}
          {filteredSkills.length === 0 && (
            <span className="text-[10px] text-slate-500 block text-center py-4">No skills loaded. Add a custom skill below.</span>
          )}
        </div>

        {/* Custom skill input */}
        <form onSubmit={handleCustomSkillSubmit} className="pt-2 border-t border-slate-800 flex space-x-2">
          <input
            type="text"
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            placeholder="Add skill..."
            className="flex-grow px-2 py-1.5 bg-surface-900 border border-slate-700 rounded text-xs text-slate-300 focus:outline-none"
          />
          <button
            type="submit"
            className="bg-brand-600 hover:bg-brand-500 text-white px-2.5 rounded text-xs font-semibold"
          >
            Add
          </button>
        </form>
      </div>

      {/* Right Content Panel: AI Teaching Deck */}
      <div className="lg:col-span-3 space-y-6">
        
        {loading && (
          <div className="glass-card p-12 flex flex-col items-center justify-center space-y-4">
            <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
            <span className="text-xs text-slate-400 font-semibold animate-pulse">
              Generating AI coaching module for {selectedSkill}...
            </span>
          </div>
        )}

        {!loading && coachingData && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Header description */}
            <div className="glass-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 flex-grow">
                <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                  <span>Coaching Sandbox:</span>
                  <span className="text-cyan-400 underline decoration-brand-500 decoration-2">{coachingData.skillName}</span>
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
                  {coachingData.what}
                </p>
              </div>

              {/* Confidence Slider widget */}
              <div className="p-4 bg-surface-900/40 border border-slate-800 rounded-lg flex flex-col items-center space-y-1.5 shrink-0">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">My Confidence</span>
                <span className={`text-sm font-bold font-mono ${confidence >= 80 ? 'text-cyan-400' : confidence >= 50 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {confidence}%
                </span>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={confidence}
                  onChange={(e) => handleConfidenceChange(parseInt(e.target.value, 10))}
                  className="w-24 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
                />
              </div>
            </div>

            {/* Why interviewers ask & Checklist */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="glass-card p-5 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Interviewer Intent</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {coachingData.why}
                </p>
                <div className="p-3 bg-surface-900/60 border border-slate-800/40 rounded-lg text-[10px] text-slate-400 leading-relaxed">
                  <span className="font-bold text-brand-400 block mb-0.5">Resume Context Pitch:</span>
                  {coachingData.howYouUsedIt}
                </div>
              </div>

              <div className="glass-card p-5 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Core Concepts Checklist</h4>
                <div className="space-y-2">
                  {coachingData.conceptsToKnow?.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => toggleCheck(idx)}
                      className="w-full flex items-start space-x-2 text-left text-xs text-slate-300 hover:text-slate-100 transition-colors py-0.5"
                    >
                      {checklists[`${selectedSkill}_${idx}`] ? (
                        <CheckCircle2 className="w-4.5 h-4.5 text-cyan-400 flex-shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded border border-slate-700 flex-shrink-0 inline-block"></span>
                      )}
                      <span className={checklists[`${selectedSkill}_${idx}`] ? 'line-through text-slate-500' : ''}>
                        {item}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Interview questions */}
            <div className="glass-card p-6 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2">
                Sample Practice Questions
              </h4>
              <div className="space-y-4">
                {coachingData.interviewQuestions?.map((q, idx) => (
                  <div key={idx} className="space-y-2 p-3 bg-surface-900/60 border border-slate-800/60 rounded-lg">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-bold text-slate-200">{q.question}</span>
                      <span className="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 border border-slate-700 capitalize">
                        {q.difficulty}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 leading-relaxed pl-3 border-l-2 border-brand-500">
                      <span className="text-[10px] text-slate-500 font-bold block uppercase mb-0.5">Model Answer</span>
                      {q.answer}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Daily practice challenge task */}
            <div className="glass-card p-5 bg-gradient-to-r from-cyan-950/20 via-surface-800/60 to-cyan-950/10 border border-cyan-500/20 space-y-2.5">
              <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center space-x-1.5">
                <Star className="w-4 h-4 fill-cyan-400" />
                <span>Hands-On Challenge Task</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {coachingData.practiceTask}
              </p>
            </div>

          </motion.div>
        )}
      </div>

    </div>
  );
}
