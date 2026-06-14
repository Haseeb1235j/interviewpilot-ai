import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings as SettingsIcon, 
  Cpu, 
  Volume2, 
  User, 
  Database,
  RefreshCw,
  Sliders,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useUserStore } from '../store/userStore.js';
import { interviewService } from '../services/interviewService.js';
import AIStatusBadge from '../components/ui/AIStatusBadge.jsx';

export default function Settings() {
  const { settings, updateSettings, clearAll, resumeData } = useUserStore();
  const [testingConnection, setTestingConnection] = useState(false);
  const [connStatus, setConnStatus] = useState(null); // null | 'ok' | 'fail'
  const [confirmClear, setConfirmClear] = useState(false);

  // Sync dark mode class
  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  const testConnection = async () => {
    setTestingConnection(true);
    setConnStatus(null);
    try {
      const data = await interviewService.checkHealth();
      if (data.server === 'ok') {
        setConnStatus('ok');
      } else {
        setConnStatus('fail');
      }
    } catch (e) {
      setConnStatus('fail');
    } finally {
      setTestingConnection(false);
    }
  };

  const handleExportData = () => {
    const data = {};
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('ip_')) {
        try {
          data[key] = JSON.parse(localStorage.getItem(key));
        } catch (e) {
          data[key] = localStorage.getItem(key);
        }
      }
    });

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interviewpilot_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearAll = () => {
    clearAll();
    setConfirmClear(false);
    alert('All local profile, resume, settings, and mock run logs have been purged.');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8 pb-12"
    >
      {/* Title */}
      <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
        <SettingsIcon className="w-7 h-7 text-cyan-400" />
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white">System Settings</h2>
          <p className="text-xs text-slate-400">Configure AI endpoints, Speech outputs, 3D animations, and data purge tools.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* 1. API & AI Configuration */}
        <div className="glass-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>AI Provider & Models</span>
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Active Provider
              </label>
              <div className="p-3 bg-surface-900 border border-slate-800 rounded-lg flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">
                  Selectable in server `.env`
                </span>
                <AIStatusBadge />
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={testConnection}
                disabled={testingConnection}
                className="w-full btn-secondary text-xs flex items-center justify-center space-x-1.5 py-2.5"
              >
                {testingConnection ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <span>Test API Connection</span>
                )}
              </button>

              {connStatus === 'ok' && (
                <div className="mt-2 text-xs text-emerald-400 font-semibold flex items-center space-x-1 justify-center">
                  <CheckCircle className="w-4 h-4" />
                  <span>Connection OK! Backend is responding.</span>
                </div>
              )}
              {connStatus === 'fail' && (
                <div className="mt-2 text-xs text-rose-400 font-semibold flex items-center space-x-1 justify-center">
                  <XCircle className="w-4 h-4" />
                  <span>Connection failed. Is the server running on port 3001?</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 2. Voice settings */}
        <div className="glass-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
            <Volume2 className="w-4 h-4 text-accent-purple" />
            <span>Voice & Speech Settings</span>
          </h3>

          <div className="space-y-4">
            {/* Toggle AI speech output */}
            <div className="flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-slate-200 block">AI Speech Readout</span>
                <span className="text-[10px] text-slate-500">Read question automatically using TTS.</span>
              </div>
              <input 
                type="checkbox" 
                checked={settings.aiVoiceEnabled} 
                onChange={(e) => updateSettings({ aiVoiceEnabled: e.target.checked })}
                className="w-8 h-4 rounded-full bg-slate-700 accent-brand-500 cursor-pointer"
              />
            </div>

            {/* Voice select */}
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Preferred Voice (OpenAI TTS)
              </label>
              <select
                value={settings.selectedVoice}
                onChange={(e) => updateSettings({ selectedVoice: e.target.value })}
                className="w-full text-xs bg-surface-900 border border-slate-700 rounded-lg p-2 text-slate-300 focus:outline-none"
              >
                {['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'].map(v => (
                  <option key={v} value={v}>{v.charAt(0).toUpperCase() + v.slice(1)}</option>
                ))}
              </select>
            </div>

            {/* Speed slider */}
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase mb-1">
                <span>Reading Pace</span>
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
          </div>
        </div>

        {/* 3. Session preferences */}
        <div className="glass-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-amber-400" />
            <span>Practice Session Configuration</span>
          </h3>

          <div className="space-y-4 text-xs">
            {/* Strict Mode (No hints) */}
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-200 block">Strict Mode</span>
                <span className="text-[10px] text-slate-500">Deducts tips and hides hints.</span>
              </div>
              <input 
                type="checkbox" 
                checked={settings.strictMode} 
                onChange={(e) => updateSettings({ strictMode: e.target.checked })}
                className="w-8 h-4 rounded-full bg-slate-700 accent-brand-500 cursor-pointer"
              />
            </div>

            {/* Question count */}
            <div className="flex justify-between items-center">
              <div>
                <span className="font-semibold text-slate-200 block">Default Count</span>
                <span className="text-[10px] text-slate-500">Number of questions per run.</span>
              </div>
              <select
                value={settings.questionCount || 10}
                onChange={(e) => updateSettings({ questionCount: parseInt(e.target.value, 10) })}
                className="bg-surface-900 border border-slate-700 rounded p-1 text-slate-300 focus:outline-none"
              >
                {[5, 8, 10, 15, 20].map(c => (
                  <option key={c} value={c}>{c} Questions</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 4. Local Storage Backup & Data Cleansers */}
        <div className="glass-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
            <Database className="w-4 h-4 text-rose-400" />
            <span>Data Operations</span>
          </h3>

          <div className="space-y-3 text-xs">
            <button
              onClick={handleExportData}
              className="w-full btn-secondary py-2.5 text-center text-slate-200 font-semibold"
            >
              Export Local Settings & Runs (JSON)
            </button>

            {confirmClear ? (
              <div className="p-3 border border-red-500/30 rounded-lg space-y-2.5 bg-red-500/5">
                <span className="text-xs text-rose-400 font-bold block">
                  Are you absolutely sure? This clears all past sessions and structured resume data.
                </span>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="text-xs text-slate-400 hover:text-slate-200 font-semibold px-2 py-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleClearAll}
                    className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs px-3 py-1.5 rounded"
                  >
                    Clear Everything
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="w-full bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/20 text-rose-400 font-bold py-2.5 rounded-lg active:scale-95 transition-all text-center"
              >
                Purge All Local Data
              </button>
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
}
