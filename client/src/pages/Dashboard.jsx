import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Terminal, 
  Mic, 
  UserCheck, 
  Award, 
  TrendingUp, 
  BrainCircuit, 
  CalendarClock,
  ArrowRight,
  ListTodo
} from 'lucide-react';
import { useUserStore } from '../store/userStore.js';
import ScoreMeter from '../components/ui/ScoreMeter.jsx';

export default function Dashboard() {
  const navigate = useNavigate();
  const { profile, resumeData, sessionHistory } = useUserStore();

  // Calculate statistics from session history
  const totalSessions = sessionHistory.length;
  
  const averageScore = totalSessions > 0 
    ? Math.round(sessionHistory.reduce((acc, val) => acc + (val.score || 0), 0) / totalSessions) 
    : 0;

  const bestScore = totalSessions > 0 
    ? Math.max(...sessionHistory.map(s => s.score || 0)) 
    : 0;

  const totalSkills = resumeData?.skills 
    ? Object.values(resumeData.skills).reduce((total, arr) => total + arr.length, 0)
    : 0;

  // Stagger variants for animations
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-10"
    >
      {/* 1. Header Hero Card */}
      <motion.div 
        variants={item}
        className="glass-card p-6 md:p-8 bg-gradient-to-r from-surface-800/80 via-surface-800/60 to-brand-900/10 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-2 text-center md:text-left">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">
            Ready for your next interview, {profile.name || 'Developer'}?
          </h2>
          <p className="text-sm text-slate-300 max-w-xl">
            Practice dynamically generated, resume-aware questions. Get granular feedback, scores, and real-time Viseme-driven avatar coaching.
          </p>
        </div>
        <button
          onClick={() => navigate('/interview')}
          className="btn-primary flex items-center space-x-2 shadow-lg hover:shadow-cyan-500/20 active:scale-95 transition-all text-sm py-3 px-6 shrink-0"
        >
          <span>Start Practice Session</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>

      {/* 2. Stats Grid */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Practice Runs', val: totalSessions, icon: BrainCircuit, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
          { label: 'Average Score', val: `${averageScore}%`, icon: TrendingUp, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
          { label: 'Best Score achieved', val: `${bestScore}%`, icon: Award, color: 'text-accent-purple bg-accent-purple/10 border-accent-purple/20' },
          { label: 'Resume Skills parsed', val: totalSkills, icon: FileText, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' }
        ].map((stat, i) => (
          <div key={i} className="glass-card p-4 flex items-center space-x-4">
            <div className={`p-2.5 rounded-lg border ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div className="flex-grow min-w-0">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold block">
                {stat.label}
              </span>
              <span className="text-xl font-bold font-mono text-white block mt-0.5">
                {stat.val}
              </span>
            </div>
          </div>
        ))}
      </motion.div>

      {/* 3. Launchpad Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Text Interview Room */}
        <motion.div 
          variants={item}
          onClick={() => navigate('/interview')}
          className="glass-card-interactive p-6 flex flex-col justify-between space-y-4 cursor-pointer"
        >
          <div className="space-y-2">
            <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl w-fit text-cyan-400">
              <Terminal className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-100">Text Room</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Standard mock interview room. Answer role-specific questions via keyboard, complete with keywords and step-by-step scoring metrics.
            </p>
          </div>
          <span className="text-xs font-semibold text-cyan-400 flex items-center space-x-1.5 group-hover:underline">
            <span>Launch Text Room</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </motion.div>

        {/* Voice Interview Room */}
        <motion.div 
          variants={item}
          onClick={() => navigate('/voice-interview')}
          className="glass-card-interactive p-6 flex flex-col justify-between space-y-4 cursor-pointer"
        >
          <div className="space-y-2">
            <div className="p-3 bg-accent-purple/10 border border-accent-purple/20 rounded-xl w-fit text-accent-purple">
              <Mic className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-100">Voice-Only</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Fully hands-free audio simulator. Speak answers using speech recognition (STT) and listen to questions read aloud (TTS).
            </p>
          </div>
          <span className="text-xs font-semibold text-accent-purple flex items-center space-x-1.5 group-hover:underline">
            <span>Launch Voice Mode</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </motion.div>

        {/* 3D Avatar Studio */}
        <motion.div 
          variants={item}
          onClick={() => navigate('/avatar-studio')}
          className="glass-card-interactive p-6 flex flex-col justify-between space-y-4 cursor-pointer"
        >
          <div className="space-y-2">
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl w-fit text-emerald-400">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-100">3D Avatar Studio</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Immersive practice simulation. Practice face-to-face with a 3D avatar interviewer featuring voice lip-sync and dynamic expressions.
            </p>
          </div>
          <span className="text-xs font-semibold text-emerald-400 flex items-center space-x-1.5 group-hover:underline">
            <span>Launch Avatar Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </motion.div>
      </div>

      {/* 4. Bottom widgets: Resume Status & Recent Runs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 cols: Recent History */}
        <motion.div variants={item} className="lg:col-span-2 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="text-sm font-bold text-slate-200">Recent Session Logs</h4>
            <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">
              Pruned to max 50
            </span>
          </div>

          {sessionHistory.length > 0 ? (
            <div className="space-y-3">
              {sessionHistory.slice(0, 4).map((session, index) => (
                <div 
                  key={index} 
                  onClick={() => navigate('/reports')}
                  className="p-3 bg-surface-900/60 border border-slate-800/60 rounded-lg flex items-center justify-between hover:border-slate-700 cursor-pointer transition-colors"
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-200 block capitalize">
                      {session.role} ({session.interviewType})
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {new Date(session.date).toLocaleDateString()} &bull; {session.durationMin} mins
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block font-semibold">AVERAGE</span>
                      <span className={`text-sm font-bold font-mono ${session.score >= 85 ? 'text-cyan-400' : session.score >= 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {session.score}%
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center space-y-3">
              <span className="p-3 bg-slate-800/40 rounded-full text-slate-500">
                <CalendarClock className="w-6 h-6" />
              </span>
              <div>
                <h5 className="text-xs font-bold text-slate-300">No mock run data found</h5>
                <p className="text-[10px] text-slate-500 mt-0.5">Start your first text/voice mock run to populate this timeline.</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Right Col: Resume Memory Status widget */}
        <motion.div variants={item} className="glass-card p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="text-sm font-bold text-slate-200">Resume Memory</h4>
              <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                Status
              </span>
            </div>

            {resumeData ? (
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-lg">
                  <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-grow min-w-0">
                    <span className="text-xs font-bold text-slate-200 block truncate">
                      {resumeData.name || 'Parsed Profile'}
                    </span>
                    <span className="text-[9px] text-emerald-400 font-semibold uppercase tracking-wider block mt-0.5">
                      ✓ Ready for mock room
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-semibold text-slate-400">
                  <div className="p-2 bg-surface-900/60 rounded-md border border-slate-800/40">
                    <span className="block text-slate-500 text-[8px] uppercase">Experience</span>
                    <span className="text-xs text-slate-300 font-bold block mt-0.5 truncate capitalize">
                      {typeof resumeData.experience === 'string'
                        ? resumeData.experience
                        : (Array.isArray(resumeData.experience) && resumeData.experience.length > 0
                            ? `${resumeData.experience[0].title} at ${resumeData.experience[0].company}`
                            : 'Fresher')}
                    </span>
                  </div>
                  <div className="p-2 bg-surface-900/60 rounded-md border border-slate-800/40">
                    <span className="block text-slate-500 text-[8px] uppercase">Weak Claims</span>
                    <span className="text-xs text-rose-400 font-bold block mt-0.5">
                      {resumeData.weakClaims?.length || 0}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="p-3 bg-slate-800/40 rounded-full text-slate-500">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-300">Resume is Empty</h5>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Upload your resume to receive personalized coaching and customized role questions.
                  </p>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => navigate('/resume')}
            className="w-full mt-4 btn-secondary text-xs flex items-center justify-center space-x-1"
          >
            <span>Manage Resume Memory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </motion.div>

      </div>
    </motion.div>
  );
}
