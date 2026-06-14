import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, BookOpen, UserX, Eye, HeartHandshake } from 'lucide-react';
import EthicsWarning from '../components/ui/EthicsWarning.jsx';

export default function Ethics() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8 pb-12"
    >
      {/* Page Title Header */}
      <div className="space-y-2 text-center md:text-left">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white flex items-center justify-center md:justify-start space-x-2">
          <ShieldAlert className="w-8 h-8 text-amber-400" />
          <span>Ethical Practice Framework</span>
        </h2>
        <p className="text-sm text-slate-400">
          InterviewPilot AI is built strictly as an educational study aid. Deception systems are strictly banned.
        </p>
      </div>

      {/* Warning banner */}
      <EthicsWarning />

      {/* Grid Rules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="glass-card p-6 space-y-3">
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl w-fit">
            <UserX className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-slate-100">Banned Practices</h4>
          <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4 leading-relaxed">
            <li><strong>Live overlays</strong> showing AI answers during actual interviews.</li>
            <li><strong>AI proxies</strong> speaking on behalf of candidates in hiring loops.</li>
            <li><strong>Document forgery</strong> generating fake certifications or false experience.</li>
            <li><strong>Impersonation</strong> using deepfake avatars to fool human interviewers.</li>
          </ul>
        </div>

        <div className="glass-card p-6 space-y-3">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-xl w-fit">
            <Eye className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-slate-100">Privacy & Data Control</h4>
          <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4 leading-relaxed">
            <li><strong>LocalStorage:</strong> All parsed resume details, settings, and mock logs reside inside your browser database only.</li>
            <li><strong>No Cloud Uploads:</strong> Text and photos (for avatar generators) are processed locally.</li>
            <li><strong>Complete Purge:</strong> Deleting logs instantly removes all traces from your hard drive.</li>
          </ul>
        </div>

      </div>

      {/* Honor Code Section */}
      <div className="glass-card p-8 space-y-4">
        <h4 className="text-base font-bold text-slate-100 flex items-center space-x-2">
          <HeartHandshake className="w-5 h-5 text-brand-500" />
          <span>User Honor Code Agreement</span>
        </h4>
        <p className="text-xs text-slate-300 leading-relaxed">
          By practicing in InterviewPilot, you represent and agree that you are accessing the simulator for prep exercises only. You agree not to attempt to reverse-engineer or inject overlays during live tests. Our mission is to build organic candidate confidence through rehearsal, mock repetitions, and constructive technical feedback.
        </p>
        
        <div className="p-4 bg-surface-900/60 border border-slate-700/50 rounded-xl">
          <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">
            DECLARATION
          </span>
          <p className="text-xs text-amber-300 font-medium mt-1 leading-relaxed">
            "I agree to use this application as a training sandbox. I will not engage in deceptive hirable overlays or proxy attendance methods during live human tests."
          </p>
        </div>
      </div>
    </motion.div>
  );
}
