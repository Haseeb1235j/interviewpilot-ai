import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FolderGit2, AlertOctagon, ShieldAlert, Cpu, ArrowRight, Play, RefreshCw } from 'lucide-react';
import { useUserStore } from '../store/userStore.js';
import { interviewService } from '../services/interviewService.js';

export default function ProjectDive() {
  const navigate = useNavigate();
  const { resumeData } = useUserStore();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [coachingData, setCoachingData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Sync projects list
  useEffect(() => {
    if (resumeData?.projects) {
      setProjects(resumeData.projects);
      if (resumeData.projects.length > 0 && !selectedProject) {
        setSelectedProject(resumeData.projects[0]);
      }
    }
  }, [resumeData, selectedProject]);

  const loadProjectCoaching = async (proj) => {
    if (!proj) return;
    setLoading(true);
    setCoachingData(null);
    try {
      const data = await interviewService.getProjectCoach({
        projectName: proj.name,
        projectDescription: proj.description,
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
    if (selectedProject) {
      loadProjectCoaching(selectedProject);
    }
  }, [selectedProject]);

  const handlePracticeLaunch = () => {
    if (selectedProject) {
      // Launch a customized practice interview specifically for this project
      navigate('/interview', {
        state: {
          role: resumeData?.experience?.[0]?.title || 'Software Engineer',
          interviewType: 'technical',
          personalityMode: 'project-deep-dive',
          sessionGoal: `Deep dive practice for project: ${selectedProject.name}`
        }
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 pb-12">
      
      {/* Left panel: projects list selector */}
      <div className="lg:col-span-1 glass-card p-4 space-y-4 h-fit">
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
          <FolderGit2 className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-200">My Projects</h3>
        </div>

        <div className="space-y-2 text-xs">
          {projects.map((proj, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedProject(proj)}
              className={`w-full text-left p-3 rounded-lg border transition-all duration-200
                ${selectedProject?.name === proj.name 
                  ? 'bg-brand-600/20 text-cyan-400 border-brand-500/30' 
                  : 'bg-surface-800/20 border-slate-800/40 text-slate-400 hover:text-slate-200'}`}
            >
              <span className="font-bold block text-slate-200">{proj.name}</span>
              <span className="text-[10px] text-slate-500 block truncate mt-0.5">{proj.description}</span>
            </button>
          ))}
          {projects.length === 0 && (
            <div className="text-center py-6 text-slate-500">
              No projects found. Upload a resume with projects to calibrate.
            </div>
          )}
        </div>
      </div>

      {/* Right panel: AI analysis deck */}
      <div className="lg:col-span-3 space-y-6">
        
        {loading && (
          <div className="glass-card p-12 flex flex-col items-center justify-center space-y-4">
            <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
            <span className="text-xs text-slate-400 font-semibold animate-pulse">
              Running deep technical project analysis for {selectedProject?.name}...
            </span>
          </div>
        )}

        {!loading && coachingData && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Top overview & launch */}
            <div className="glass-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-100">{coachingData.projectName}</h2>
                <p className="text-xs text-slate-400 max-w-lg mt-0.5">
                  Analyze pitch dynamics, review database normalization schemas, and prepare for trap questions.
                </p>
              </div>

              <button
                onClick={handlePracticeLaunch}
                className="btn-primary flex items-center space-x-1.5 text-xs py-2.5 px-4 shrink-0 shadow-md"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Practice Pitching</span>
              </button>
            </div>

            {/* Pitches */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="glass-card p-5 space-y-2">
                <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">30-Second Elevator Pitch</h4>
                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "{coachingData.thirtySecondPitch}"
                </p>
              </div>

              <div className="glass-card p-5 space-y-2">
                <h4 className="text-xs font-bold text-accent-purple uppercase tracking-wider">60-Second Comprehensive Pitch</h4>
                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "{coachingData.sixtySecondExplanation}"
                </p>
              </div>

            </div>

            {/* Architectural & DB summary */}
            <div className="glass-card p-6 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2">
                Technical Stack & Architecture
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
                <div className="space-y-1.5 p-3 bg-surface-900/40 rounded-lg">
                  <span className="font-bold text-slate-400 block uppercase text-[9px]">Backend & Routing</span>
                  <p className="leading-relaxed">{coachingData.technicalAnswer}</p>
                </div>
                <div className="space-y-1.5 p-3 bg-surface-900/40 rounded-lg">
                  <span className="font-bold text-slate-400 block uppercase text-[9px]">Database Schema</span>
                  <p className="leading-relaxed">{coachingData.databaseExplanation}</p>
                </div>
                <div className="space-y-1.5 p-3 bg-surface-900/40 rounded-lg">
                  <span className="font-bold text-slate-400 block uppercase text-[9px]">API & Security</span>
                  <p className="leading-relaxed">{coachingData.apiExplanation}</p>
                </div>
              </div>
            </div>

            {/* Obstacles & trap questions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="glass-card p-5 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overcoming Obstacles</h4>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">Core Challenge:</span>
                  <p className="text-xs text-slate-300 leading-relaxed">{coachingData.challengesFaced}</p>
                </div>
                <div className="space-y-1 pt-1">
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">Future Improvements:</span>
                  <p className="text-xs text-slate-300 leading-relaxed">{coachingData.improvements}</p>
                </div>
              </div>

              {/* Trap questions */}
              <div className="glass-card p-5 border border-rose-500/20 bg-rose-500/5 space-y-3 bg-opacity-10">
                <h4 className="text-xs font-bold text-rose-400 uppercase tracking-widest flex items-center space-x-1.5">
                  <AlertOctagon className="w-4.5 h-4.5" />
                  <span>Interviewer Trap Questions</span>
                </h4>
                
                <div className="space-y-3">
                  {coachingData.interviewerTrapQuestions?.map((trap, idx) => (
                    <div key={idx} className="p-2 bg-surface-900/60 rounded border border-slate-800 text-xs">
                      <span className="font-bold text-rose-400 block">Question {idx + 1}:</span>
                      <p className="text-slate-300 font-medium mt-0.5">"{trap}"</p>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-surface-900 border border-slate-700/50 rounded-lg text-xs leading-relaxed text-slate-300">
                  <span className="text-[10px] font-bold text-cyan-400 block uppercase mb-0.5">Optimal strategy</span>
                  {coachingData.bestAnswer}
                </div>
              </div>

            </div>

          </motion.div>
        )}
      </div>

    </div>
  );
}
