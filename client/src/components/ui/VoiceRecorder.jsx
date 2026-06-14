import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Send, Trash2, AlertCircle } from 'lucide-react';

export default function VoiceRecorder({
  isListening = false,
  transcript = '',
  voiceError = null,
  startListening,
  stopListening,
  onSubmit,
  onCancel,
  getAmplitude
}) {
  const [editableTranscript, setEditableTranscript] = useState('');
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef(null);
  
  // Waveform animation height arrays
  const [heights, setHeights] = useState(Array(24).fill(12));
  const animRef = useRef(null);

  // Sync transcript prop to local editable state
  useEffect(() => {
    setEditableTranscript(transcript);
  }, [transcript]);

  // Handle timer count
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

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isListening]);

  // Update waveform visualization bars from voice amplitude
  useEffect(() => {
    if (!isListening) {
      setHeights(Array(24).fill(6));
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }

    function updateWaveform() {
      const amp = getAmplitude ? getAmplitude() : 0.1;
      
      setHeights(prev => {
        return prev.map(() => {
          const noise = Math.random() * 8;
          // Scale based on amplitude, cap boundaries
          return Math.max(6, Math.min(64, amp * 80 + noise));
        });
      });
      animRef.current = requestAnimationFrame(updateWaveform);
    }

    updateWaveform();

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isListening, getAmplitude]);

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  const handleSend = () => {
    if (onSubmit && editableTranscript.trim()) {
      onSubmit(editableTranscript);
      setEditableTranscript('');
    }
  };

  const handleCancelClick = () => {
    if (onCancel) {
      onCancel();
    }
    setEditableTranscript('');
  };

  return (
    <div className="w-full flex flex-col space-y-4">
      {/* 1. Recorder State & Waves */}
      <div className="flex flex-col items-center justify-center p-6 bg-surface-800/40 border border-slate-700/40 rounded-xl">
        {isListening ? (
          <div className="flex flex-col items-center space-y-4">
            <span className="text-red-400 text-xs font-mono font-bold tracking-wider animate-pulse flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-red-500 inline-block mr-1"></span>
              RECORDING: {formatTime(seconds)}
            </span>

            {/* Audio Waveform Bars */}
            <div className="flex items-end justify-center h-16 space-x-1 select-none">
              {heights.map((h, i) => (
                <div
                  key={i}
                  className="w-1.5 rounded-full bg-gradient-to-t from-accent-purple to-cyan-400 transition-all duration-75"
                  style={{ height: `${h}px` }}
                ></div>
              ))}
            </div>

            <button
              onClick={stopListening}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-500 font-semibold text-sm active:scale-95 transition-all shadow-lg shadow-red-600/20"
            >
              <Square className="w-4 h-4 fill-white" />
              <span>Stop Recording</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-3">
            <p className="text-sm text-slate-400 text-center max-w-sm">
              Press the button below, speak your answer clearly, and edit the transcript if needed.
            </p>
            <button
              onClick={startListening}
              className="flex items-center space-x-2 px-6 py-3 rounded-full bg-brand-600 hover:from-brand-600 hover:to-accent-green bg-gradient-to-r from-brand-600 to-cyan-500 font-semibold text-sm active:scale-95 transition-all shadow-lg shadow-brand-500/20"
            >
              <Mic className="w-4 h-4" />
              <span>Record My Answer</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. Voice Errors */}
      {voiceError && (
        <div className="flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{voiceError}</span>
        </div>
      )}

      {/* 3. Transcript Editor Card */}
      {(editableTranscript || isListening) && (
        <div className="flex flex-col space-y-3 bg-surface-800/80 border border-slate-700/50 rounded-xl p-4 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-700/50 pb-2">
            <span className="text-xs font-semibold text-slate-400 tracking-wider">
              SPEECH-TO-TEXT TRANSCRIPT
            </span>
            {isListening && (
              <span className="text-[10px] text-cyan-400 font-mono animate-pulse">
                Transcribing real-time...
              </span>
            )}
          </div>

          <textarea
            value={editableTranscript}
            onChange={(e) => setEditableTranscript(e.target.value)}
            disabled={isListening}
            placeholder={isListening ? "Listening to your voice..." : "Your transcript will appear here. You can click here to edit or add details manually before sending."}
            className="w-full min-h-[100px] text-sm bg-surface-900 border border-slate-700 rounded-lg p-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition-colors resize-y disabled:opacity-70"
          />

          {!isListening && editableTranscript.trim() && (
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={handleCancelClick}
                className="flex items-center space-x-1 text-xs text-slate-400 hover:text-slate-200 transition-colors px-2 py-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
              
              <button
                onClick={handleSend}
                className="flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-cyan-600 to-brand-600 hover:from-cyan-500 hover:to-brand-500 rounded-lg text-xs font-semibold shadow-md active:scale-95 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Answer</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
