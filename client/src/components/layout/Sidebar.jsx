import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Terminal, 
  Mic, 
  UserCheck, 
  Cpu, 
  FolderGit2, 
  Award, 
  Calendar, 
  Settings, 
  ShieldAlert,
  X 
} from 'lucide-react';
import { useUserStore } from '../../store/userStore.js';

export default function Sidebar({ isOpen, onClose }) {
  const { resumeData } = useUserStore();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Resume Memory', path: '/resume', icon: FileText },
    { name: 'Interview Room', path: '/interview', icon: Terminal },
    { name: 'Voice Interview', path: '/voice-interview', icon: Mic },
    { name: 'Avatar Studio', path: '/avatar-studio', icon: UserCheck },
    { name: 'Skill Coach', path: '/skill-coach', icon: Cpu },
    { name: 'Project Dive', path: '/project-dive', icon: FolderGit2 },
    { name: 'Session Reports', path: '/reports', icon: Award },
    { name: 'Study Plan', path: '/study-plan', icon: Calendar },
    { name: 'Settings', path: '/settings', icon: Settings },
    { name: 'Ethics & Privacy', path: '/ethics', icon: ShieldAlert }
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
        ></div>
      )}

      {/* Sidebar Panel Container */}
      <aside 
        className={`fixed inset-y-0 left-0 w-64 bg-surface-900 border-r border-slate-800/80 z-50 transform lg:translate-x-0 lg:static transition-transform duration-300 ease-in-out flex flex-col h-full
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Mobile Header Title */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800/50">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-accent-purple bg-clip-text text-transparent">
              InterviewPilot
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Link list */}
        <nav className="flex-grow py-6 px-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => { if (window.innerWidth < 1024) onClose(); }}
              className={({ isActive }) => 
                `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group
                ${isActive 
                  ? 'bg-brand-600 text-white glow-cyan/10' 
                  : 'text-slate-400 hover:bg-surface-800 hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={`w-4.5 h-4.5 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
                  <span>{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Resume Quick upload warning */}
        <div className="p-4 border-t border-slate-800/50 bg-surface-950/20">
          {resumeData ? (
            <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-lg text-center">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">
                Resume Loaded
              </span>
              <span className="text-xs text-slate-400 font-semibold truncate block mt-0.5 max-w-[200px]">
                {resumeData.name}
              </span>
            </div>
          ) : (
            <NavLink 
              to="/resume"
              onClick={() => { if (window.innerWidth < 1024) onClose(); }}
              className="block p-3 bg-brand-900/10 border border-brand-500/20 rounded-lg text-center hover:bg-brand-900/20 transition-all group"
            >
              <span className="text-[10px] font-bold text-brand-400 uppercase tracking-widest block">
                No Resume Found
              </span>
              <span className="text-xs text-slate-300 font-semibold mt-1 inline-block hover:underline">
                Upload Resume →
              </span>
            </NavLink>
          )}
        </div>
      </aside>
    </>
  );
}
