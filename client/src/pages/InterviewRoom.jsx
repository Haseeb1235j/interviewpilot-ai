import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Terminal, 
  Play, 
  HelpCircle, 
  Send, 
  Mic, 
  SkipForward, 
  ChevronRight, 
  AlertTriangle,
  RefreshCw,
  Clock,
  Sparkles,
  AlertCircle
} from 'lucide-react';

import { useInterviewStore } from '../store/interviewStore.js';
import { useUserStore } from '../store/userStore.js';
import { useInterview } from '../hooks/useInterview.js';
import { useVoice } from '../hooks/useVoice.js';
import { useStorage } from '../hooks/useStorage.js';
import { ROLES } from '../constants/roles.js';
import { INTERVIEW_TYPES } from '../constants/interviewTypes.js';

import ScoreMeter from '../components/ui/ScoreMeter.jsx';
import StreamingText from '../components/ui/StreamingText.jsx';
import EvaluationCard from '../components/ui/EvaluationCard.jsx';
import EthicsWarning from '../components/ui/EthicsWarning.jsx';

export default function InterviewRoom() {
  const location = useLocation();
  const navigate = useNavigate();
  const store = useInterviewStore();
  const { settings, updateSettings, resumeData } = useUserStore();
  
  const {
    startSession,
    submitAnswer,
    proceedToNext,
    skipQuestion,
    retryLastQuestion,
    endSession,
    restoreSession,
    discardSession
  } = useInterview();

  const {
    isListening,
    isSpeaking,
    transcript,
    voiceError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    getAmplitude
  } = useVoice();

  const { load } = useStorage();

  // Setup form states
  const [selectedRole, setSelectedRole] = useState('frontend');
  const [selectedType, setSelectedType] = useState('mixed');
  const [selectedDiff, setSelectedDiff] = useState('medium');
  const [selectedPers, setSelectedPers] = useState('friendly-hr');
  const [qCount, setQCount] = useState(10);
  
  // Active session input states
  const [answerInput, setAnswerInput] = useState('');
  const [hintUsed, setHintUsed] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const timerRef = useRef(null);

  // Recovery State modal
  const [recoveryData, setRecoveryData] = useState(null);
  
  // Chat list auto-scroll ref
  const chatBottomRef = useRef(null);

  // Check for crash recovery cache on mount
  useEffect(() => {
    const cached = load('ip_active_session');
    if (cached && cached.isActive) {
      setRecoveryData(cached);
    }
  }, [load]);

  // Sync route state configs if navigated from Resume page
  useEffect(() => {
    if (location.state) {
      const state = location.state;
      if (state.role) {
        const matchingRole = ROLES.find(r => r.label.toLowerCase() === state.role.toLowerCase() || r.id === state.role.toLowerCase());
        if (matchingRole) setSelectedRole(matchingRole.id);
      }
      if (state.interviewType) setSelectedType(state.interviewType);
      if (state.personalityMode) setSelectedPers(state.personalityMode);
    }
  }, [location.state]);

  // Handle Session Elapsed Timer
  useEffect(() => {
    if (store.isActive && !store.isPaused && store.status !== 'complete') {
      timerRef.current = setInterval(() => {
        setSecondsElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [store.isActive, store.isPaused, store.status]);

  // Auto-scroll chat panels
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [store.messages, store.status]);

  // Sync vocal speech transcripts into active answer textbox
  useEffect(() => {
    if (transcript) {
      setAnswerInput(transcript);
    }
  }, [transcript]);

  // Auto-speak questions when speaking state activates
  useEffect(() => {
    if (store.status === 'speaking' && store.currentQuestion?.question && settings.aiVoiceEnabled) {
      speak(store.currentQuestion.question, {
        voice: settings.selectedVoice,
        speed: settings.voiceSpeed
      });
      // Once speaking is triggered, hook handles state transitions or can transition locally
      store.setStatus('waiting');
    }
  }, [store.status, store.currentQuestion, settings.aiVoiceEnabled, settings.selectedVoice, settings.voiceSpeed, speak]);

  const handleStart = () => {
    const matchedRoleLabel = ROLES.find(r => r.id === selectedRole)?.label || 'Software Engineer';
    
    startSession({
      role: matchedRoleLabel,
      interviewType: selectedType,
      difficulty: selectedDiff,
      personalityMode: selectedPers,
      questionCount: qCount
    });
    setSecondsElapsed(0);
  };

  const handleSendAnswer = () => {
    if (answerInput.trim()) {
      submitAnswer(answerInput.trim());
      setAnswerInput('');
      setHintUsed(false);
      stopSpeaking();
    }
  };

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  const handleConfirmResume = () => {
    restoreSession(recoveryData);
    setRecoveryData(null);
  };

  const handleDiscardResume = () => {
    discardSession();
    setRecoveryData(null);
  };

  // Live average score calculation
  const liveAverage = store.evaluations.length > 0
    ? Math.round(store.evaluations.reduce((sum, e) => sum + (e.score || 0), 0) / store.evaluations.length)
    : 0;

  return (
    <div className="w-full h-full flex flex-col relative space-y-6">
      
      {/* ⚠️ Ethics simulation warning badge */}
      <EthicsWarning />

      {/* 1. Recovery Dialog Modal overlay */}
      {recoveryData && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card max-w-md p-6 space-y-4 glow-cyan/10">
            <div className="flex items-center space-x-2 text-amber-400">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
              <h4 className="font-bold text-sm">Resume Unfinished Session?</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              We detected an incomplete interview session for the role of <strong>{recoveryData.role}</strong> at question <strong>{recoveryData.currentQuestionIndex} of {recoveryData.questionCount}</strong>.
            </p>
            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={handleDiscardResume}
                className="text-xs text-slate-400 hover:text-slate-200 px-3 py-1.5"
              >
                Discard
              </button>
              <button
                onClick={handleConfirmResume}
                className="btn-primary py-1.5 px-4 text-xs font-semibold"
              >
                Resume Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conditional: Setup Mode vs Active Session Room */}
      {!store.isActive && store.status === 'idle' ? (
        /* SETUP MODE PANEL */
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-3xl mx-auto w-full glass-card p-6 md:p-8 space-y-6"
        >
          <div className="flex items-center space-x-2.5 border-b border-slate-800 pb-4">
            <Terminal className="w-6 h-6 text-cyan-400" />
            <div>
              <h3 className="text-lg font-extrabold text-white">Setup Practice Interview</h3>
              <p className="text-xs text-slate-400">Configure parameters to generate personalized mock questions.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-semibold">
            {/* Target Role */}
            <div className="space-y-1.5">
              <label className="text-slate-400">Target Role Title</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full bg-surface-900 border border-slate-700 rounded-lg p-2.5 text-slate-300 focus:outline-none"
              >
                {ROLES.map(r => (
                  <option key={r.id} value={r.id}>{r.label}</option>
                ))}
              </select>
            </div>

            {/* Interview Type */}
            <div className="space-y-1.5">
              <label className="text-slate-400">Focus Category</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full bg-surface-900 border border-slate-700 rounded-lg p-2.5 text-slate-300 focus:outline-none"
              >
                {INTERVIEW_TYPES.map(t => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>

            {/* Difficulty */}
            <div className="space-y-1.5">
              <label className="text-slate-400">Difficulty Level</label>
              <div className="flex space-x-2">
                {['easy', 'medium', 'hard'].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDiff(d)}
                    className={`flex-grow p-2 rounded-lg border uppercase font-mono tracking-wider font-bold transition-all text-[10px]
                      ${selectedDiff === d 
                        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' 
                        : 'bg-surface-900 border-slate-700 text-slate-400 hover:text-slate-200'}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Personality Mode */}
            <div className="space-y-1.5">
              <label className="text-slate-400">Interviewer Style / Tone</label>
              <select
                value={selectedPers}
                onChange={(e) => setSelectedPers(e.target.value)}
                className="w-full bg-surface-900 border border-slate-700 rounded-lg p-2.5 text-slate-300 focus:outline-none"
              >
                <option value="friendly-hr">Warm Friendly HR Recruiter</option>
                <option value="strict-technical">Strict Direct Senior Engineer</option>
                <option value="startup-founder">Startup Founder / Product oriented</option>
                <option value="fresher-recruiter">Patient Graduate Recruiter</option>
                <option value="project-deep-dive">Project Deep-Dive Specific</option>
              </select>
            </div>

            {/* Question count */}
            <div className="space-y-1.5">
              <label className="text-slate-400">Question Quantity</label>
              <select
                value={qCount}
                onChange={(e) => setQCount(parseInt(e.target.value, 10))}
                className="w-full bg-surface-900 border border-slate-700 rounded-lg p-2.5 text-slate-300 focus:outline-none"
              >
                {[5, 8, 10, 15, 20].map(c => (
                  <option key={c} value={c}>{c} Questions</option>
                ))}
              </select>
            </div>

            {/* Strict mode setting info link */}
            <div className="p-3 bg-surface-900/60 rounded-lg border border-slate-800/80 flex items-start space-x-2 text-[10px] text-slate-400 leading-normal">
              <HelpCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>
                {resumeData ? '✓ resume data detected. AI questions will calibrate to your stack.' : '💡 Upload a resume in Resume Memory for personalized stack questions.'}
              </span>
            </div>
          </div>

          <button
            onClick={handleStart}
            className="w-full btn-primary py-3 flex items-center justify-center space-x-2 text-sm font-semibold"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Launch Mock Sandbox</span>
          </button>
        </motion.div>
      ) : (
        /* ACTIVE MOCK SANDBOX SESSION */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start flex-grow overflow-hidden h-full min-h-[600px]">
          
          {/* Left panel: Info stats (260px) */}
          <div className="lg:col-span-1 glass-card p-4 space-y-5 flex flex-col h-full overflow-y-auto">
            <div className="border-b border-slate-800 pb-2.5">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Target role</span>
              <h4 className="text-sm font-extrabold text-slate-200 block truncate">{store.role}</h4>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 inline-block uppercase mt-1">
                {store.interviewType}
              </span>
            </div>

            {/* Progress stats */}
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 bg-surface-900/60 border border-slate-850 rounded-lg">
                <span className="text-[8px] text-slate-500 uppercase font-bold block">Progress</span>
                <span className="text-sm font-bold text-slate-200 block font-mono mt-0.5">
                  {store.currentQuestionIndex} / {store.questionCount}
                </span>
              </div>
              <div className="p-3 bg-surface-900/60 border border-slate-850 rounded-lg">
                <span className="text-[8px] text-slate-500 uppercase font-bold block">Live Avg</span>
                <span className={`text-sm font-bold block font-mono mt-0.5 ${liveAverage >= 85 ? 'text-cyan-400' : liveAverage >= 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {liveAverage}%
                </span>
              </div>
            </div>

            {/* Timer badge */}
            <div className="flex items-center justify-between p-3 bg-surface-900/40 border border-slate-800 rounded-lg text-xs">
              <span className="text-slate-400 flex items-center space-x-1">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>Session Time</span>
              </span>
              <span className="font-mono font-bold text-slate-200">{formatTimer(secondsElapsed)}</span>
            </div>

            {/* Question Log navigation */}
            <div className="flex-grow space-y-2.5">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Question Replay Timeline</span>
              <div className="space-y-1.5 overflow-y-auto max-h-[200px] pr-1">
                {store.questions.map((q, idx) => {
                  const ev = store.evaluations[idx];
                  return (
                    <div 
                      key={idx} 
                      className={`p-2 bg-surface-900/40 border border-slate-850 rounded text-[10px] flex justify-between items-center
                        ${idx === store.currentQuestionIndex - 1 ? 'border-brand-500/30 bg-brand-900/10' : ''}`}
                    >
                      <span className="truncate max-w-[120px] text-slate-300 font-medium">Q{idx+1}: {q}</span>
                      <span className={`font-mono font-bold shrink-0 ${ev?.score >= 85 ? 'text-cyan-400' : ev?.score >= 70 ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {ev ? `${ev.score}%` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={endSession}
              className="w-full mt-4 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold py-2 rounded-lg text-xs transition-all text-center"
            >
              End Interview (Get Report)
            </button>
          </div>

          {/* Center Chat Panel: Messages and Input area (flex-grow) */}
          <div className="lg:col-span-2 flex flex-col h-[600px] glass-card overflow-hidden">
            
            {/* Messages Scroll Area */}
            <div className="flex-grow p-4 overflow-y-auto space-y-4">
              {store.messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] space-y-1
                    ${msg.role === 'ai' ? 'mr-auto items-start' : 'ml-auto items-end'}`}
                >
                  {/* Bubble body card */}
                  <div className={`p-4 rounded-xl text-xs leading-relaxed
                    ${msg.role === 'ai' 
                      ? 'bg-surface-800 border-l-4 border-cyan-400 text-slate-200' 
                      : 'bg-brand-900/30 border border-brand-500/20 text-slate-200'}`}
                  >
                    {msg.role === 'ai' ? (
                      <StreamingText text={msg.content} isLiveStream={false} />
                    ) : (
                      <p className="whitespace-pre-line">{msg.content}</p>
                    )}
                  </div>

                  {/* Attachment evaluation results if present on user answer */}
                  {msg.role === 'user' && msg.evaluation && (
                    <div className="w-full mt-2 self-start">
                      <EvaluationCard evaluation={msg.evaluation} />
                    </div>
                  )}

                  <span className="text-[9px] text-slate-500 font-mono tracking-tighter px-1 mt-0.5">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}

              {/* Skeletal Thinking Dots */}
              {store.isThinking && (
                <div className="mr-auto items-start max-w-[80%] flex flex-col space-y-1">
                  <div className="p-4 rounded-xl bg-surface-850 text-xs flex items-center space-x-1.5 border-l-2 border-slate-700 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    <span className="text-[10px] text-slate-500 font-semibold pl-1">AI Interviewer is formulating question...</span>
                  </div>
                </div>
              )}

              {/* Evaluation Spinner */}
              {store.isEvaluating && (
                <div className="ml-auto items-end max-w-[80%] flex flex-col space-y-1">
                  <div className="p-4 rounded-xl bg-surface-850 text-xs flex items-center space-x-2 border border-slate-700 animate-pulse">
                    <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                    <span className="text-[10px] text-slate-400 font-semibold">Running AI keyword comparisons & scoring evaluation...</span>
                  </div>
                </div>
              )}

              <div ref={chatBottomRef}></div>
            </div>

            {/* Input controls bar */}
            {store.status === 'waiting' || store.status === 'answering' ? (
              <div className="p-4 border-t border-slate-800 bg-surface-900/60 flex flex-col space-y-2">
                <div className="flex items-center space-x-3">
                  <textarea
                    value={answerInput}
                    onChange={(e) => {
                      setAnswerInput(e.target.value);
                      if (store.status === 'waiting') store.setStatus('answering');
                    }}
                    placeholder="Type your answer in detail or click the mic to speak..."
                    className="flex-grow min-h-[48px] max-h-[120px] bg-surface-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 resize-none resize-y"
                  />

                  {/* Microphone Button */}
                  <button
                    onClick={isListening ? stopListening : startListening}
                    className={`p-3 rounded-full flex items-center justify-center shrink-0 shadow-md active:scale-90 transition-all
                      ${isListening 
                        ? 'bg-rose-600 text-white animate-pulse-slow' 
                        : 'bg-surface-850 hover:bg-slate-800 text-slate-400 hover:text-slate-200'}`}
                  >
                    <Mic className="w-4 h-4" />
                  </button>

                  {/* Send Button */}
                  <button
                    onClick={handleSendAnswer}
                    disabled={!answerInput.trim()}
                    className="p-3 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 disabled:hover:bg-brand-600 rounded-full flex items-center justify-center text-white shrink-0 shadow-md active:scale-90 transition-all"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                {voiceError && (
                  <div className="text-[10px] text-rose-400 flex items-center space-x-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{voiceError}</span>
                  </div>
                )}
              </div>
            ) : store.status === 'feedback' ? (
              <div className="p-4 border-t border-slate-800 bg-surface-900/60 flex items-center justify-end">
                <button
                  onClick={proceedToNext}
                  className="btn-primary py-2 px-5 flex items-center space-x-1.5 text-xs font-semibold"
                >
                  <span>Next Question</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : store.status === 'complete' ? (
              <div className="p-4 border-t border-slate-800 bg-surface-900/60 flex items-center justify-center space-y-2 flex-col">
                <span className="text-xs text-emerald-400 font-bold tracking-widest uppercase">
                  ✓ Mock Sandbox Completed
                </span>
                <button
                  onClick={() => navigate('/reports')}
                  className="btn-primary py-2 px-6 text-xs font-semibold"
                >
                  View Performance Analytics
                </button>
              </div>
            ) : null}

          </div>

          {/* Right panel: expected keywords, tips, and hints (280px) */}
          <div className="lg:col-span-1 space-y-4 h-full overflow-y-auto">
            {/* Current question highlighted card */}
            <div className="glass-card p-5 space-y-3 bg-gradient-to-br from-brand-900/10 via-surface-800/80 to-surface-850">
              <span className="text-[9px] text-cyan-400 font-bold uppercase tracking-widest">Active Question</span>
              <p className="text-xs font-bold text-slate-200 leading-relaxed">
                {store.currentQuestion?.question || 'Calibrating AI question...'}
              </p>
            </div>

            {/* Expected keywords chips */}
            {store.currentQuestion?.expectedKeywords && (
              <div className="glass-card p-5 space-y-2">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Expected Keywords</span>
                <div className="flex flex-wrap gap-1.5">
                  {store.currentQuestion.expectedKeywords.map((kw, idx) => (
                    <span key={idx} className="text-[9px] font-semibold bg-slate-800 text-slate-400 border border-slate-750 px-2 py-0.5 rounded">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Tips panel & Hints */}
            <div className="glass-card p-5 space-y-4">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Tips & Assistance</span>
              
              <div className="space-y-3">
                {/* Get hint */}
                {hintUsed ? (
                  <div className="p-3 bg-cyan-500/5 border border-cyan-500/15 rounded text-[10px] text-cyan-400 leading-normal">
                    <span className="font-bold block text-[8px] uppercase">HINTS:</span>
                    <ul className="list-disc pl-3.5 space-y-1">
                      {store.currentQuestion?.hints?.map((h, i) => <li key={i}>{h}</li>) || <li>Think of definition and practical implementation.</li>}
                    </ul>
                  </div>
                ) : (
                  <button
                    onClick={() => setHintUsed(true)}
                    disabled={store.status !== 'waiting' && store.status !== 'answering'}
                    className="w-full text-center py-2 bg-surface-900 border border-slate-700/60 rounded text-[10px] font-semibold text-slate-300 hover:text-cyan-400 active:scale-95 disabled:opacity-40 transition-all"
                  >
                    Reveal Answer Hints
                  </button>
                )}

                {/* Skip Question */}
                <button
                  onClick={skipQuestion}
                  disabled={store.status !== 'waiting' && store.status !== 'answering'}
                  className="w-full text-center py-2 bg-slate-900 border border-slate-700/60 rounded text-[10px] font-semibold text-slate-400 hover:text-amber-400 active:scale-95 disabled:opacity-40 transition-all flex items-center justify-center space-x-1"
                >
                  <SkipForward className="w-3 h-3" />
                  <span>Skip Question (Score: 0%)</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
