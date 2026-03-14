import React from 'react';
import { History, ShieldCheck, ExternalLink, Clock } from 'lucide-react';

interface AuditEntry {
  id: number;
  timestamp: string;
  eventType: string;
  totalScore: number;
  optimalPathJson: string;
  integrityHash: string;
  weightsAtTime: {
    financialWeight: number;
    mentalHealthWeight: number;
    freeTimeWeight: number;
    moralWeight: number;
  };
}

interface AuditHistorySidebarProps {
  history: AuditEntry[];
  onSelect: (entry: AuditEntry) => void;
}

export const AuditHistorySidebar: React.FC<AuditHistorySidebarProps> = ({ history, onSelect }) => {
  return (
    <div className="bg-engine-dark/80 backdrop-blur-xl border border-engine-base rounded-2xl p-6 h-full flex flex-col shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-black text-white uppercase tracking-tighter flex items-center gap-2">
            <History className="w-5 h-5 text-engine-accent" />
            Audit Trail
          </h2>
          <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Decision Provenance</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {history.length === 0 && (
          <div className="text-center py-10 opacity-20 uppercase text-[10px] font-bold tracking-[0.2em]">
            No data records found.
          </div>
        )}
        
        {history.map((entry) => {
          const path = JSON.parse(entry.optimalPathJson);
          const date = new Date(entry.timestamp);
          
          return (
            <div 
              key={entry.id}
              onClick={() => onSelect(entry)}
              className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 hover:border-engine-accent/30 transition-all cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <div className={`p-1 rounded bg-white/5 group-hover:bg-engine-accent/20 transition-colors`}>
                    <Clock className="w-3 h-3 text-gray-400 group-hover:text-engine-accent" />
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                    {date.toLocaleTimeString()} · {date.toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-green-500/50" />
                    <span className="text-[8px] font-bold text-gray-600 uppercase tracking-widest">Signed</span>
                </div>
              </div>

              <div className="text-xs font-bold text-white mb-2 flex items-center justify-between">
                <span>{entry.eventType} Moment</span>
                <span className="text-engine-accent font-black">{entry.totalScore.toFixed(2)}</span>
              </div>

              <div className="text-[9px] text-gray-500 line-clamp-1 flex items-center gap-1 italic">
                 {path.join(" → ")}
              </div>

              <div className="mt-3 overflow-hidden text-[8px] opacity-0 group-hover:opacity-100 transition-opacity flex justify-between items-center text-gray-600 font-mono">
                 <span className="truncate max-w-[120px]">HASH: {entry.integrityHash}</span>
                 <ExternalLink className="w-2 h-2" />
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-6 pt-6 border-t border-white/5">
        <div className="bg-engine-accent/10 border border-engine-accent/20 rounded-lg p-3 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-engine-accent mt-0.5" />
            <p className="text-[9px] text-gray-400 font-medium leading-relaxed italic">
              All evaluations are cryptographically signed. Any tampering with environmental weights will invalidate the hash record.
            </p>
        </div>
      </div>
    </div>
  );
};
