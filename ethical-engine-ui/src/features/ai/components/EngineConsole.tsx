import React, { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';

interface EngineConsoleProps {
  logs: string[];
}

export const EngineConsole: React.FC<EngineConsoleProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-[#0a0a0c] border border-engine-lighter rounded-xl overflow-hidden shadow-2xl h-full flex flex-col font-mono">
      <div className="bg-engine-dark border-b border-engine-lighter p-2 px-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-engine-accent" />
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-400">Neural Engine Console v5.0.0</span>
        </div>
        <div className="flex space-x-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/50"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/20 border border-green-500/50"></div>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 p-4 space-y-2 overflow-y-auto scrollbar-hide text-[11px] leading-relaxed"
      >
        {logs.length === 0 ? (
          <div className="text-gray-600 animate-pulse">Waiting for neural input...</div>
        ) : (
          logs.map((log, i) => (
            <div key={i} className="flex space-x-3 group">
              <span className="text-engine-accent shrink-0 opacity-50">[{new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
              <span className="text-gray-300 group-last:text-white group-last:font-bold transition-all duration-300">
                <span className="text-engine-accent mr-2">{'>'}</span>
                {log}
              </span>
            </div>
          ))
        )}
      </div>
      
      <div className="bg-engine-dark/50 p-2 px-4 border-t border-engine-lighter/50 flex items-center justify-between text-[9px] text-gray-500 uppercase tracking-widest">
        <span>Status: <span className="text-green-500">Online</span></span>
        <span>Depth: 12.4 | NPS: 4.2k</span>
      </div>
    </div>
  );
};
