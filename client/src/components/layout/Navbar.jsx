import React from 'react';
import { Menu, LogOut, ShieldAlert } from 'lucide-react';
import AIStatusBadge from '../ui/AIStatusBadge.jsx';
import { useUserStore } from '../../store/userStore.js';

export default function Navbar({ onToggleSidebar }) {
  const { profile } = useUserStore();

  return (
    <header className="h-16 w-full glass-card border-none rounded-none border-b border-slate-800/80 bg-surface-900/50 backdrop-blur-md px-4 flex items-center justify-between z-40 relative">
      {/* Left side: Hamburger button + title */}
      <div className="flex items-center space-x-3">
        <button 
          onClick={onToggleSidebar}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 lg:hidden focus:outline-none transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="flex items-center space-x-2">
          <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 via-brand-500 to-accent-purple bg-clip-text text-transparent tracking-wide">
            InterviewPilot AI
          </span>
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-brand-900/30 text-brand-400 border border-brand-500/20">
            v3.0
          </span>
        </div>
      </div>

      {/* Right side: Status and Profile info */}
      <div className="flex items-center space-x-4">
        {/* API connection indicator */}
        <AIStatusBadge />

        {/* User profile capsule */}
        <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-surface-800/40 border border-slate-700/30">
          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-accent-purple flex items-center justify-center font-bold text-xs text-white">
            {profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <span className="text-xs font-semibold text-slate-200 max-w-[100px] truncate">
            {profile.name || 'User'}
          </span>
        </div>
      </div>
    </header>
  );
}
