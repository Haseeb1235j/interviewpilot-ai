import React, { useState, useEffect } from 'react';
import { ShieldCheck, Info, WifiOff } from 'lucide-react';
import { interviewService } from '../../services/interviewService.js';

export default function AIStatusBadge() {
  const [status, setStatus] = useState('loading'); // 'loading' | 'real' | 'demo' | 'offline'
  const [details, setDetails] = useState(null);

  useEffect(() => {
    async function checkHealth() {
      try {
        const data = await interviewService.checkHealth();
        if (data.realAI) {
          setStatus('real');
        } else {
          setStatus('demo');
        }
        setDetails(data);
      } catch (err) {
        setStatus('offline');
      }
    }
    checkHealth();
    
    // Poll health status every 20 seconds
    const interval = setInterval(checkHealth, 20000);
    return () => clearInterval(interval);
  }, []);

  if (status === 'loading') {
    return (
      <div className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700 animate-pulse">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
        <span>Checking API...</span>
      </div>
    );
  }

  if (status === 'real') {
    return (
      <div 
        className="group relative inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm shadow-emerald-500/5 cursor-pointer"
      >
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>Real AI Active</span>
        
        {/* Tooltip */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-48 p-2 rounded bg-slate-900 border border-slate-700 text-[10px] text-slate-300 text-center shadow-xl z-50">
          Connected to {details?.aiProvider} ({details?.aiModel}). Real-time personalized coaching is live.
        </div>
      </div>
    );
  }

  if (status === 'demo') {
    return (
      <div 
        className="group relative inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-sm shadow-amber-500/5 cursor-pointer"
      >
        <Info className="w-3.5 h-3.5 animate-pulse" />
        <span>Demo Mode</span>

        {/* Tooltip */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-52 p-2 rounded bg-slate-900 border border-slate-700 text-[10px] text-slate-300 text-center shadow-xl z-50">
          Running on mock dataset. Set OpenAI/Anthropic keys in backend environment to unlock live AI.
        </div>
      </div>
    );
  }

  return (
    <div 
      className="group relative inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-sm shadow-rose-500/5 cursor-pointer"
    >
      <WifiOff className="w-3.5 h-3.5 animate-bounce" />
      <span>Backend Offline</span>

      {/* Tooltip */}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-56 p-2 rounded bg-slate-900 border border-slate-700 text-[10px] text-slate-300 text-center shadow-xl z-50">
        Could not connect to the backend server at {import.meta.env.VITE_API_URL || 'http://localhost:3001'}. Verify the port is correct.
      </div>
    </div>
  );
}
