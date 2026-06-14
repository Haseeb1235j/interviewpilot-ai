import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function EthicsWarning({ inline = false }) {
  if (inline) {
    return (
      <div className="flex items-center space-x-2 text-xs text-amber-400/90 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-lg glow-cyan/10">
        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
        <span>This is a practice simulation. Do not use in real interviews.</span>
      </div>
    );
  }

  return (
    <div className="w-full bg-gradient-to-r from-amber-600/30 via-amber-500/20 to-amber-600/30 border-y border-amber-500/20 text-center py-2 px-4 shadow-md">
      <div className="max-w-4xl mx-auto flex items-center justify-center space-x-2.5 text-xs md:text-sm font-medium text-amber-300">
        <AlertTriangle className="w-4 h-4 flex-shrink-0 animate-pulse text-amber-400" />
        <span>This is a practice simulation. Do not use in real interviews.</span>
      </div>
    </div>
  );
}
