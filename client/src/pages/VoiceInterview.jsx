import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mic, Square, Play, Volume2, VolumeX, Sliders, ArrowLeft, RefreshCw, Star, Info } from 'lucide-react';

import { useInterviewStore } from '../store/interviewStore.js';
import { useUserStore } from '../store/userStore.js';
import { useInterview } from '../hooks/useInterview.js';
import { useVoice } from '../hooks/useVoice.js';
import { useStorage } from '../hooks/useStorage.js';

import EthicsWarning from '../components/ui/EthicsWarning.jsx';

export default function VoiceInterview() {
  const navigate = useNavigate();
  const store = useInterviewStore();
  const { settings, updateSettings, resumeData } = useUserStore();
  
  const {
    startSession,
    submitAnswer,
    proceedToNext,
    endSession,
    discardSession
  } = useInterview();

  const {
    isListening,
    isSpeaking,
    transcript,
    voiceError,
    supported,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    getAmplitude
  } = useVoice();

  const [localTranscript, setLocalTranscript] = useState('');
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef(null);
  const nextTimeoutRef = useRef(null);

  // Waveform visualization height array
  const [waveHeights, setWaveHeights] = useState(Array(18).fill(8));
  const animationRef = useRef(null);

  // Mount/Unmount cleanup
  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
      if (timerRef.current) clearInterval(timerRef.current);
      if (nextTimeoutRef.current) clearTimeout(nextTimeoutRef.current);
    };
  }, []);

  // Timer logic for speaking duration
  useEffect(() => {
    if (isListening) {
      setSeconds(0);
      timerRef.current = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [isListening]);

  // Waveform heights update loop (pulsing during record/playback)
  useEffect(() => {
    if (!isListening && !isSpeaking) {
      setWaveHeights(Array(18).fill(8));
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      return;
    }

    function animateWave() {
      const amp = getAmplitude ? getAmplitude() : 0.05;
      setWaveHeights(prev => {
        return prev.map(() => {
          const rand = Math.random() * 6;
          return Math.max(8, Math.min(72, amp * 90 + rand));
        });
      });
      animationRef.current = requestAnimationFrame(animateWave);
    }

    animateWave();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isListening, isSpeaking, getAmplitude]);

  // Sync vocal speech transcripts into local editable state
  useEffect(() => {
    if (transcript) {
      setLocalTranscript(transcript);
    }
  }, [transcript]);

  // Auto-speak questions when fetched
  useEffect(() => {
    if (store.status === 'speaking' && store.currentQuestion?.question && settings.aiVoiceEnabled) {
      speak(store.currentQuestion.question, {
        voice: settings.selectedVoice,
        speed: settings.voiceSpeed
      });
      // Transition state
      store.setStatus('waiting');
    }
  }, [store.status, store.currentQuestion, settings.aiVoiceEnabled, settings.selectedVoice, settings.voiceSpeed, speak]);

  // Auto-read feedback when evaluating succeeds
  useEffect(() => {
    if (store.status === 'feedback' && settings.aiVoiceEnabled) {
      const lastEval = store.evaluations[store.evaluations.length - 1];
      if (lastEval && !lastEval.skipped) {
        const readoutText = `You scored ${lastEval.score} percent. ${lastEval.encouragement || ''}. A recommended way to answer is: ${lastEval.shortAnswer || ''}`;
        speak(readoutText, {
          voice: settings.selectedVoice,
          speed: settings.voiceSpeed
        });

        // Trigger next question automatically after a 6-second summary pause
        if (nextTimeoutRef.current) clearTimeout(nextTimeoutRef.current);
        nextTimeoutRef.current = setTimeout(() => {
          if (store.currentQuestionIndex < store.questionCount) {
            proceedToNext();
          }
        }, 8000);
      }
    }
  }, [store.status, store.evaluations, settings.aiVoiceEnabled, settings.selectedVoice, settings.voiceSpeed, speak, proceedToNext]);

  const handleStartVoiceMock = () => {
    startSession({
      role: resumeData?.experience?.[0]?.title || 'Software Engineer',
      interviewType: 'behavioral',
      difficulty: 'medium',
      personalityMode: 'friendly-hr',
      questionCount: 5
    });
    setSeconds(0);
    setLocalTranscript('');
  };

  const handleSubmitVoiceAnswer = () => {
    stopListening();
    if (localTranscript.trim()) {
      submitAnswer(localTranscript.trim());
      setLocalTranscript('');
    }
  };

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12 flex flex-col h-full items-center">
      
      {/* ⚠️ Mandatory simulation disclaimer */}
      <EthicsWarning />

      {/* Browser compatibility check */}
      {!supported && (
        <div className="w-full p-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl flex items-center space-x-2 text-xs">
          <Info className="w-5 h-5 flex-shrink-0" />
          <span>Web Speech recognition is not supported in this browser. MediaRecorder files will be transcribed via Whisper backend fallback.</span>
        </div>
      )}

      {/* Conditional: Initial Setup vs Active Voice Room */}
      {!store.isActive && store.status === 'idle' ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full glass-card p-8 text-center flex flex-col items-center justify-center space-y-5"
        >
          <div className="p-4 bg-brand-900/10 border border-brand-500/20 rounded-full text-brand-400">
            <Mic className="w-8 h-8" />
          </div>
          
          <div>
            <h3 className="text-lg font-bold text-white">Voice-Only Practice Lounge</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 leading-relaxed">
              Answer 5 behavioral & culture fit questions hands-free. Listen to audio questions read by the AI, speak your responses, and review evaluations automatically.
            </p>
          </div>

          <button
            onClick={handleStartVoiceMock}
            className="btn-primary py-3 px-8 text-xs font-semibold flex items-center space-x-1.5 shadow-lg shadow-brand-500/20"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Launch Voice Interview</span>
          </button>
        </motion.div>
      ) : (
        /* ACTIVE VOICE SESSION ROOM */
        <div className="w-full flex flex-col items-center space-y-6">
          
          {/* Header controls back */}
          <div className="w-full flex justify-between items-center text-xs">
            <button
              onClick={() => { discardSession(); stopSpeaking(); stopListening(); }}
              className="flex items-center space-x-1 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quit Lounge</span>
            </button>

            <span className="font-mono text-slate-400 font-bold">
              QUESTION {store.currentQuestionIndex} OF {store.questionCount}
            </span>
          </div>

          {/* Centered waveform card */}
          <div className="w-full glass-card p-10 flex flex-col items-center justify-center space-y-6 relative overflow-hidden">
            
            {/* Pulsing glow background rings */}
            <div className={`absolute w-36 h-36 rounded-full border border-brand-500/5 blur-xl pointer-events-none scale-150 transition-all duration-300
              ${isListening ? 'bg-red-500/5 animate-pulse' : isSpeaking ? 'bg-cyan-500/5 animate-pulse-slow' : ''}`}
            ></div>

            {/* Timers & Indicators */}
            {isListening ? (
              <span className="text-xs font-mono font-bold text-rose-400 animate-pulse flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-red-600"></span>
                <span>🎙️ LISTENING: {formatTimer(seconds)}</span>
              </span>
            ) : isSpeaking ? (
              <span className="text-xs font-mono font-bold text-cyan-400 animate-pulse">
                🔊 AI SPEAKING...
              </span>
            ) : store.status === 'evaluating' ? (
              <span className="text-xs font-mono font-bold text-brand-400 animate-pulse flex items-center space-x-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>EVALUATING ANSWER...</span>
              </span>
            ) : (
              <span className="text-xs font-mono font-bold text-slate-500">
                LOBBY IDLE
              </span>
            )}

            {/* WAVEFORM BARS */}
            <div className="flex items-end justify-center h-20 space-x-1.5 select-none">
              {waveHeights.map((h, idx) => (
                <div
                  key={idx}
                  className={`w-1.5 rounded-full transition-all duration-75
                    ${isListening 
                      ? 'bg-gradient-to-t from-red-600 to-rose-400' 
                      : isSpeaking 
                        ? 'bg-gradient-to-t from-cyan-600 to-cyan-300' 
                        : 'bg-slate-700/60'}`}
                  style={{ height: `${h}px` }}
                ></div>
              ))}
            </div>

            {/* AI Question display text below waveform */}
            <div className="text-center space-y-2 max-w-lg">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">
                Active Question
              </span>
              <p className="text-base font-bold text-slate-100 leading-relaxed">
                {store.currentQuestion?.question || 'Calibrating AI question...'}
              </p>
            </div>

            {/* Mic trigger controls */}
            {!isListening && store.status === 'waiting' && (
              <button
                onClick={startListening}
                className="flex items-center space-x-1.5 px-6 py-3 rounded-full bg-gradient-to-r from-cyan-600 to-brand-600 hover:from-cyan-500 hover:to-brand-500 font-semibold text-xs text-white active:scale-95 transition-all shadow-md shadow-brand-500/20"
              >
                <Mic className="w-4 h-4" />
                <span>Start Answering</span>
              </button>
            )}

            {isListening && (
              <button
                onClick={handleSubmitVoiceAnswer}
                className="flex items-center space-x-1.5 px-6 py-3 rounded-full bg-rose-600 hover:bg-rose-500 font-semibold text-xs text-white active:scale-95 transition-all shadow-md shadow-red-500/20"
              >
                <Square className="w-4 h-4 fill-white" />
                <span>Submit Answer</span>
              </button>
            )}

          </div>

          {/* Transcript preview cards (only shows after stopping / answering) */}
          {(localTranscript || isListening) && (
            <div className="w-full glass-card p-4 space-y-2 text-xs">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block">
                Real-Time Transcript View
              </span>
              <textarea
                value={localTranscript}
                onChange={(e) => setLocalTranscript(e.target.value)}
                disabled={isListening}
                placeholder={isListening ? "Speak now. Your transcript will compile here..." : "Verify or edit details before submission."}
                className="w-full min-h-[80px] p-2.5 bg-surface-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-600 focus:outline-none"
              />
              {!isListening && localTranscript.trim() && (
                <div className="flex justify-end space-x-2 pt-1">
                  <button
                    onClick={handleSubmitVoiceAnswer}
                    className="btn-primary py-1.5 px-4 text-[10px]"
                  >
                    Resubmit Answer
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Live Evaluations Panel (Feedback view) */}
          {store.status === 'feedback' && store.evaluations.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full space-y-4"
            >
              <div className="p-4 bg-brand-900/10 border border-brand-500/20 rounded-xl text-xs flex justify-between items-center">
                <span className="text-slate-300 font-semibold flex items-center space-x-1.5">
                  <Star className="w-4 h-4 fill-cyan-400 text-cyan-400" />
                  <span>Question Score: <strong>{store.evaluations[store.evaluations.length - 1].score || 0}%</strong></span>
                </span>
                
                <button
                  onClick={() => { if (nextTimeoutRef.current) clearTimeout(nextTimeoutRef.current); proceedToNext(); }}
                  className="btn-primary py-1 px-4 text-[10px] font-bold"
                >
                  Skip Pause (Next Question) &rarr;
                </button>
              </div>

              {/* Readout suggestion */}
              <div className="p-4 bg-surface-800/40 border border-slate-800 rounded-xl text-xs space-y-1">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">STAR Strategy Tip</span>
                <p className="text-slate-300 leading-relaxed">
                  {store.evaluations[store.evaluations.length - 1].shortAnswer}
                </p>
              </div>
            </motion.div>
          )}

          {/* complete state details */}
          {store.status === 'complete' && (
            <div className="w-full glass-card p-6 text-center space-y-3">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                ✓ Session complete
              </span>
              <button
                onClick={() => navigate('/reports')}
                className="btn-primary py-2 px-6 text-xs font-semibold"
              >
                Open Analytics Summary
              </button>
            </div>
          )}

          {/* Voice controls panel */}
          <div className="w-full grid grid-cols-2 gap-4 text-xs font-semibold">
            {/* Speed slider */}
            <div className="glass-card p-3 space-y-1.5">
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>SPEED</span>
                <span className="font-mono text-cyan-400">{settings.voiceSpeed}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={settings.voiceSpeed}
                onChange={(e) => updateSettings({ voiceSpeed: parseFloat(e.target.value) })}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
            </div>

            {/* Mute settings */}
            <div className="glass-card p-3 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 block">AI VOICE READOUT</span>
                <span className="text-[9px] text-slate-600 block mt-0.5">Toggle text-to-speech audio</span>
              </div>

              <button
                onClick={() => updateSettings({ aiVoiceEnabled: !settings.aiVoiceEnabled })}
                className={`p-2.5 rounded-full flex items-center justify-center shrink-0 border transition-all
                  ${settings.aiVoiceEnabled 
                    ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' 
                    : 'bg-surface-850 text-slate-500 border-slate-700'}`}
              >
                {settings.aiVoiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
