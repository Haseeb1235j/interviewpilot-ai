import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { 
  FileText, 
  Upload, 
  Trash2, 
  CheckCircle, 
  AlertTriangle, 
  Lightbulb, 
  Play, 
  BookOpen, 
  Edit,
  Save
} from 'lucide-react';
import { useUserStore } from '../store/userStore.js';
import { resumeService } from '../services/resumeService.js';

export default function ResumeMemory() {
  const navigate = useNavigate();
  const { resumeData, setResumeData, profile, setProfile } = useUserStore();
  
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editedData, setEditedData] = useState(null);

  // File dropzone handler
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setParsing(true);
    setParseError(null);

    try {
      const data = await resumeService.parse(file);
      setResumeData(data);
      
      // Auto-update profile target role if extracted from resume
      if (data.name) {
        setProfile({ 
          name: data.name, 
          targetRole: data.experience?.[0]?.title || profile.targetRole || 'Software Engineer' 
        });
      }
    } catch (err) {
      console.error(err);
      setParseError(err.message || 'Failed to parse file. Ensure it is a valid PDF, DOCX, or TXT.');
    } finally {
      setParsing(false);
    }
  }, [setResumeData, setProfile, profile.targetRole]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    }
  });

  const handleDelete = () => {
    setResumeData(null);
    setEditedData(null);
    setEditMode(false);
  };

  const handleEditClick = () => {
    setEditedData({ ...resumeData });
    setEditMode(true);
  };

  const handleSave = () => {
    setResumeData(editedData);
    setEditMode(false);
  };

  const handleSkillChange = (category, value) => {
    const skillsList = value.split(',').map(s => s.trim()).filter(Boolean);
    setEditedData(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        [category]: skillsList
      }
    }));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="space-y-2 text-center md:text-left">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white flex items-center justify-center md:justify-start space-x-2">
          <FileText className="w-8 h-8 text-cyan-400" />
          <span>Resume Memory</span>
        </h2>
        <p className="text-sm text-slate-400">
          Upload your resume to calibrate the interviewer AI, detect technical gaps, and generate questions matching your stack.
        </p>
      </div>

      {/* 1. Upload Deck */}
      {!resumeData && (
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          {...getRootProps()}
          className={`glass-card p-10 flex flex-col items-center justify-center border-2 border-dashed text-center cursor-pointer transition-all duration-300
            ${isDragActive ? 'border-brand-500 bg-brand-900/10' : 'border-slate-700/60 hover:border-brand-500/50'}`}
        >
          <input {...getInputProps()} />
          <Upload className={`w-12 h-12 mb-4 transition-colors ${isDragActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-cyan-500'}`} />
          {parsing ? (
            <div className="space-y-2">
              <span className="text-sm font-semibold text-slate-300 animate-pulse block">
                Parsing file and structuring fields...
              </span>
              <div className="h-1.5 w-48 bg-slate-800 rounded-full overflow-hidden mx-auto">
                <div className="h-full bg-cyan-400 animate-pulse-slow" style={{ width: '60%' }}></div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-bold text-slate-200">
                Drag & drop your resume here, or <span className="text-cyan-400 hover:underline">browse</span>
              </p>
              <p className="text-xs text-slate-500">
                Supports PDF, DOCX, and TXT up to 5MB
              </p>
            </div>
          )}

          {parseError && (
            <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-xs font-semibold">
              {parseError}
            </div>
          )}
        </motion.div>
      )}

      {/* 2. Structured resume Display */}
      {resumeData && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Left panel: Info, Weak claims, Focus areas */}
          <div className="space-y-6">
            
            {/* Candidate summary */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Candidate Profile</h4>
                <div className="flex space-x-2">
                  {editMode ? (
                    <button onClick={handleSave} className="text-emerald-400 hover:text-emerald-300 p-1">
                      <Save className="w-4 h-4" />
                    </button>
                  ) : (
                    <button onClick={handleEditClick} className="text-slate-400 hover:text-slate-200 p-1">
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={handleDelete} className="text-rose-400 hover:text-rose-300 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {editMode ? (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-500 font-bold mb-0.5">Name</label>
                    <input 
                      type="text" 
                      value={editedData.name || ''} 
                      onChange={(e) => setEditedData({ ...editedData, name: e.target.value })}
                      className="w-full bg-surface-900 border border-slate-700 rounded p-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-0.5">Email</label>
                    <input 
                      type="text" 
                      value={editedData.email || ''} 
                      onChange={(e) => setEditedData({ ...editedData, email: e.target.value })}
                      className="w-full bg-surface-900 border border-slate-700 rounded p-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-0.5">Summary</label>
                    <textarea 
                      value={editedData.summary || ''} 
                      onChange={(e) => setEditedData({ ...editedData, summary: e.target.value })}
                      className="w-full h-20 bg-surface-900 border border-slate-700 rounded p-2 text-slate-200 resize-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-lg font-bold text-white">{resumeData.name}</h3>
                    <span className="text-xs text-slate-400">{resumeData.email} &bull; {resumeData.phone}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {resumeData.summary}
                  </p>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="glass-card p-6 space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Calibrated Paths</h4>
              <div className="space-y-2 text-xs font-semibold">
                <button
                  onClick={() => navigate('/interview', { state: { role: resumeData.experience?.[0]?.title || 'Software Engineer' } })}
                  className="w-full flex items-center justify-between p-2.5 bg-brand-600/10 border border-brand-500/20 text-brand-400 rounded-lg hover:bg-brand-600/20 transition-all text-left"
                >
                  <span>Practice Resume Questions</span>
                  <Play className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => navigate('/skill-coach')}
                  className="w-full flex items-center justify-between p-2.5 bg-cyan-600/10 border border-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-600/20 transition-all text-left"
                >
                  <span>Review Skills Gaps</span>
                  <BookOpen className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => navigate('/project-dive')}
                  className="w-full flex items-center justify-between p-2.5 bg-accent-purple/10 border border-accent-purple/20 text-accent-purple rounded-lg hover:bg-accent-purple/20 transition-all text-left"
                >
                  <span>Mock Project Pitching</span>
                  <Play className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Focus areas & Weak claims */}
            {resumeData.weakClaims?.length > 0 && (
              <div className="glass-card p-6 space-y-3">
                <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center space-x-1">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Weak Claims (No Metrics)</span>
                </h4>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                  {resumeData.weakClaims.map((claim, idx) => (
                    <li key={idx} className="flex items-start space-x-1.5 p-2 bg-rose-500/5 rounded border border-rose-500/10">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 flex-shrink-0"></span>
                      <span>{claim}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {resumeData.suggestedFocusAreas?.length > 0 && (
              <div className="glass-card p-6 space-y-3">
                <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-1">
                  <Lightbulb className="w-4 h-4" />
                  <span>AI Focus Areas</span>
                </h4>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                  {resumeData.suggestedFocusAreas.map((area, idx) => (
                    <li key={idx} className="flex items-start space-x-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 flex-shrink-0"></span>
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right panel: Skills matrix, Experience, Projects */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Skills matrix */}
            <div className="glass-card p-6 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Skills Matrix</h4>
              
              {editMode ? (
                <div className="space-y-3 text-xs">
                  {Object.keys(editedData.skills || {}).map((category) => (
                    <div key={category}>
                      <label className="block text-slate-500 font-bold mb-0.5 capitalize">{category}</label>
                      <input 
                        type="text" 
                        value={editedData.skills[category]?.join(', ') || ''} 
                        onChange={(e) => handleSkillChange(category, e.target.value)}
                        className="w-full bg-surface-900 border border-slate-700 rounded p-2 text-slate-200"
                        placeholder="Comma separated"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(resumeData.skills || {}).map(([category, list]) => (
                    <div key={category} className="space-y-1.5">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold capitalize">
                        {category}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {list.length > 0 ? list.map((sk, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-semibold text-slate-300 border border-slate-700/60">
                            {sk}
                          </span>
                        )) : (
                          <span className="text-[10px] text-slate-600">None detected</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Experience timeline */}
            <div className="glass-card p-6 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Experience Timeline</h4>
              <div className="relative border-l border-slate-800 ml-2 pl-4 space-y-5">
                {resumeData.experience?.map((exp, idx) => (
                  <div key={idx} className="relative space-y-1">
                    {/* Circle bullet */}
                    <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-brand-500 border-2 border-surface-900"></span>
                    <div className="flex justify-between text-xs flex-col sm:flex-row">
                      <span className="font-bold text-slate-200">{exp.title} &bull; <span className="text-brand-400">{exp.company}</span></span>
                      <span className="text-[10px] text-slate-500">{exp.duration}</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{exp.description}</p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {exp.technologies?.map((tech, tIdx) => (
                        <span key={tIdx} className="text-[9px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-400 border border-slate-800">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Projects accordion */}
            <div className="glass-card p-6 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Highlighted Projects</h4>
              <div className="space-y-4">
                {resumeData.projects?.map((proj, idx) => (
                  <div key={idx} className="p-3 bg-surface-900/60 border border-slate-800/60 rounded-lg space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-200">{proj.name}</span>
                      {proj.link && <span className="text-[10px] text-cyan-400 truncate">{proj.link}</span>}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{proj.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {proj.technologies?.map((tech, tIdx) => (
                        <span key={tIdx} className="text-[9px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-400 border border-slate-800">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </motion.div>
      )}
    </div>
  );
}
