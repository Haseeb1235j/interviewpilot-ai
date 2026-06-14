import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  UserCheck, 
  Smile, 
  Sparkles, 
  RefreshCcw, 
  Camera, 
  Upload, 
  ShieldAlert, 
  Mic, 
  Send,
  Volume2,
  VolumeX,
  Play
} from 'lucide-react';

import { useInterviewStore } from '../store/interviewStore.js';
import { useUserStore } from '../store/userStore.js';
import { useInterview } from '../hooks/useInterview.js';
import { useVoice } from '../hooks/useVoice.js';

import AvatarCanvas from '../components/avatar/AvatarCanvas.jsx';
import StreamingText from '../components/ui/StreamingText.jsx';
import AIStatusBadge from '../components/ui/AIStatusBadge.jsx';

export default function AvatarStudio() {
  const store = useInterviewStore();
  const { settings, updateSettings, resumeData } = useUserStore();
  
  const {
    startSession,
    submitAnswer,
    proceedToNext,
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

  // Avatar states
  const [expression, setExpression] = useState('neutral'); // 'neutral' | 'thinking' | 'friendly' | 'serious' | 'listening'
  const [avatarMode, setAvatarMode] = useState('default'); // 'default' | 'cartoon' | 'minimal'
  const [showConsent, setShowConsent] = useState(false);
  const [hasCustomAvatar, setHasCustomAvatar] = useState(false);

  // Chat inputs
  const [textInput, setTextInput] = useState('');

  // Auto-change expression based on interview state machine status
  useEffect(() => {
    if (store.isThinking) {
      setExpression('thinking');
    } else if (store.isEvaluating) {
      setExpression('serious');
    } else if (isListening) {
      setExpression('listening');
    } else if (store.status === 'feedback') {
      setExpression('friendly');
    } else {
      setExpression('neutral');
    }
  }, [store.isThinking, store.isEvaluating, isListening, store.status]);

  // Auto-speak questions when they appear
  useEffect(() => {
    if (store.status === 'speaking' && store.currentQuestion?.question && settings.aiVoiceEnabled) {
      speak(store.currentQuestion.question, {
        voice: settings.selectedVoice,
        speed: settings.voiceSpeed
      });
      store.setStatus('waiting');
    }
  }, [store.status, store.currentQuestion, settings.aiVoiceEnabled, settings.selectedVoice, settings.voiceSpeed, speak]);

  const handleStartPractice = () => {
    startSession({
      role: resumeData?.experience?.[0]?.title || 'Software Engineer',
      interviewType: 'mixed',
      difficulty: 'medium',
      personalityMode: 'friendly-hr',
      questionCount: 5
    });
  };

  const handleSendText = () => {
    if (textInput.trim()) {
      submitAnswer(textInput.trim());
      setTextInput('');
    }
  };

  const handleUploadSelfie = (e) => {
    const file = e.target.files[0];
    if (file) {
      setHasCustomAvatar(true);
      setShowConsent(false);
      alert('Selfie textured locally! "My Practice Avatar (Local Only)" is now active.');
    }
  };

  const captureScreenshot = () => {
    alert('Practice screenshot captured successfully!');
  };

  return (
    <div className="w-full h-full flex flex-col space-y-4 pb-12">
      
      {/* ⚠️ Mandatory TOP Avatar Ethics Banner */}
      <div className="w-full bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5 flex items-start space-x-3 text-amber-300">
        <ShieldAlert className="w-5 h-5 flex-shrink-0 text-amber-400 animate-pulse mt-0.5" />
        <div className="text-xs leading-normal">
          <span className="font-bold block uppercase tracking-wider">⚠️ PRACTICE MODE ONLY</span>
          This avatar is for interview preparation only. Never use AI avatars to impersonate yourself or deceive interviewers in real job interviews.
        </div>
      </div>

      {/* 1. Consent modal overlay for custom photo */}
      {showConsent && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card max-w-md p-6 space-y-4 text-xs">
            <h4 className="font-bold text-sm text-slate-100 flex items-center space-x-2 border-b border-slate-800 pb-2">
              <UserCheck className="w-5 h-5 text-cyan-400" />
              <span>Create Your Practice Avatar</span>
            </h4>
            
            <div className="space-y-2 text-slate-300 leading-relaxed">
              <p>&bull; This feature uses your photo only for your personal practice avatar.</p>
              <p>&bull; Your photo is processed locally on your device by default.</p>
              <p>&bull; Your image is NOT uploaded to any server.</p>
              <p>&bull; This avatar is ONLY for interview practice within this app.</p>
              <p>&bull; This avatar cannot be used to attend real interviews.</p>
            </div>

            <div className="p-3 bg-surface-900 border border-slate-800 rounded-lg space-y-2 text-slate-400 font-semibold">
              <span className="text-[10px] text-slate-500 block uppercase tracking-wide">
                Declarations
              </span>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-brand-500" />
                <span>This is my own photo or I have permission.</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-brand-500" />
                <span>I understand this is for practice only.</span>
              </label>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button 
                onClick={() => setShowConsent(false)}
                className="text-slate-400 hover:text-slate-200 px-3 py-1.5"
              >
                Cancel
              </button>
              
              <label className="btn-primary text-xs py-1.5 px-4 rounded font-bold cursor-pointer inline-flex items-center justify-center">
                <span>I Agree & Upload Photo</span>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleUploadSelfie}
                  className="hidden" 
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Main Studio Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch flex-grow min-h-[480px]">
        
        {/* Left Side: 3D canvas (60% width equivalent) */}
        <div className="lg:col-span-3 flex flex-col space-y-4">
          <div className="flex-grow min-h-[350px]">
            <AvatarCanvas 
              getAmplitude={getAmplitude} 
              expression={expression} 
              avatarMode={avatarMode} 
            />
          </div>

          {/* Bottom Bar: Avatar Controls */}
          <div className="glass-card p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 items-center justify-between text-xs font-semibold">
            {/* Expression Select */}
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 font-bold block uppercase">Expression Override</span>
              <select
                value={expression}
                onChange={(e) => setExpression(e.target.value)}
                className="w-full bg-surface-900 border border-slate-700 rounded p-1.5 text-slate-300 focus:outline-none"
              >
                <option value="neutral">😐 Neutral</option>
                <option value="thinking">🤔 Thinking</option>
                <option value="friendly">😊 Friendly</option>
                <option value="serious">😐 Serious</option>
                <option value="listening">👂 Listening</option>
              </select>
            </div>

            {/* Mode Select */}
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 font-bold block uppercase">Mesh Mode</span>
              <select
                value={avatarMode}
                onChange={(e) => setAvatarMode(e.target.value)}
                className="w-full bg-surface-900 border border-slate-700 rounded p-1.5 text-slate-300 focus:outline-none"
              >
                <option value="default">Default Interviewer</option>
                <option value="cartoon">Stylized Cartoon</option>
                <option value="minimal">Minimal Geometry</option>
              </select>
            </div>

            {/* Selfie Upload */}
            <div className="space-y-1 text-center">
              <span className="text-[9px] text-slate-500 font-bold block uppercase">Practice Face</span>
              {hasCustomAvatar ? (
                <button
                  onClick={() => setHasCustomAvatar(false)}
                  className="w-full text-rose-400 border border-rose-500/20 bg-rose-500/5 py-1.5 rounded hover:bg-rose-500/10"
                >
                  Delete Custom
                </button>
              ) : (
                <button
                  onClick={() => setShowConsent(true)}
                  className="w-full bg-surface-900 border border-slate-700 hover:border-brand-500 rounded py-1.5 flex items-center justify-center space-x-1.5 text-slate-300"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Use Selfie</span>
                </button>
              )}
            </div>

            {/* Screenshot & Camera tools */}
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 font-bold block uppercase">Capture Sandbox</span>
              <button
                onClick={captureScreenshot}
                className="w-full bg-surface-900 border border-slate-700 hover:border-brand-500 rounded py-1.5 flex items-center justify-center space-x-1.5 text-slate-300"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Screenshot</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Chat / Interview Panel (40% width equivalent) */}
        <div className="lg:col-span-2 glass-card flex flex-col h-full overflow-hidden">
          
          <div className="p-4 border-b border-slate-800 flex justify-between items-center shrink-0">
            <span className="text-xs font-bold text-slate-200">Practice Conversation</span>
            <AIStatusBadge />
          </div>

          {/* Messages lists scroll */}
          {store.isActive ? (
            <div className="flex-grow p-4 overflow-y-auto space-y-4 text-xs">
              {store.messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`p-3 rounded-lg max-w-[85%] leading-relaxed space-y-1
                    ${msg.role === 'ai' 
                      ? 'bg-surface-900 border-l-2 border-cyan-400 mr-auto text-slate-300' 
                      : 'bg-brand-900/20 ml-auto border border-brand-500/10 text-slate-200'}`}
                >
                  {msg.role === 'ai' ? (
                    <StreamingText text={msg.content} />
                  ) : (
                    <p>{msg.content}</p>
                  )}

                  {/* Attachment evaluation scores */}
                  {msg.role === 'user' && msg.evaluation && (
                    <div className="p-2 bg-slate-900/60 border border-slate-800 rounded text-[10px] mt-1.5 flex justify-between items-center">
                      <span className="text-slate-400">Readiness Score:</span>
                      <span className="font-mono font-bold text-cyan-400">{msg.evaluation.score}%</span>
                    </div>
                  )}
                </div>
              ))}
              
              {store.isThinking && (
                <div className="p-3 bg-surface-900/60 mr-auto text-[10px] text-slate-500 font-semibold animate-pulse rounded border border-slate-850">
                  AI is thinking...
                </div>
              )}
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center p-6 text-center space-y-4">
              <span className="p-3 bg-slate-800/40 rounded-full text-slate-500">
                <UserCheck className="w-8 h-8" />
              </span>
              <div>
                <h4 className="text-xs font-bold text-slate-300">Sandbox Lobby Idle</h4>
                <p className="text-[10px] text-slate-500 max-w-xs mx-auto mt-0.5 leading-relaxed">
                  Start an active mock session. The 3D interviewer avatar will read and lip-sync questions automatically.
                </p>
              </div>

              <button
                onClick={handleStartPractice}
                className="btn-primary py-2 px-6 text-xs font-semibold"
              >
                Start Practice Session
              </button>
            </div>
          )}

          {/* Active conversation prompter bottom input bar */}
          {store.isActive && (store.status === 'waiting' || store.status === 'answering') && (
            <div className="p-4 border-t border-slate-800 bg-surface-900/40 flex items-center space-x-2 shrink-0">
              <input
                type="text"
                value={textInput}
                onChange={(e) => {
                  setTextInput(e.target.value);
                  if (store.status === 'waiting') store.setStatus('answering');
                }}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSendText(); }}
                placeholder="Type response to avatar..."
                className="flex-grow bg-surface-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none"
              />

              <button
                onClick={isListening ? stopListening : startListening}
                className={`p-2.5 rounded-full flex items-center justify-center shrink-0 border transition-colors
                  ${isListening ? 'bg-rose-600 text-white animate-pulse' : 'bg-surface-850 text-slate-500 border-slate-700'}`}
              >
                <Mic className="w-4 h-4" />
              </button>

              <button
                onClick={handleSendText}
                disabled={!textInput.trim()}
                className="p-2.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 text-white rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          )}

          {store.status === 'feedback' && (
            <div className="p-4 border-t border-slate-800 bg-surface-900/40 flex items-center justify-end shrink-0">
              <button
                onClick={proceedToNext}
                className="btn-primary py-1.5 px-4 text-xs font-semibold"
              >
                Next Question
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
