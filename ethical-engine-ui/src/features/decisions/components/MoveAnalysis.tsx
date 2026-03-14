import React from 'react';
import { GitCommit, Activity, Target } from 'lucide-react';

interface MoveInfo {
  id: number;
  name: string;
  score: number;
  path: string[];
}

interface MoveAnalysisProps {
  moves: MoveInfo[];
  bestMoveId?: number;
}

export const MoveAnalysis: React.FC<MoveAnalysisProps> = ({ moves, bestMoveId }) => {
  return (
    <div className="bg-engine-dark rounded-xl border border-engine-base shadow-2xl flex flex-col h-full overflow-hidden">
      <div className="flex items-center space-x-2 p-4 border-b border-engine-base bg-engine-darkest/50">
        <Activity className="text-engine-lighter w-5 h-5" />
        <h2 className="text-sm font-semibold tracking-wide text-gray-300 uppercase">Engine Analysis</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {moves.map((move, index) => {
          const isBest = move.id === bestMoveId;
          return (
            <div 
              key={move.id} 
              className={`flex items-center p-3 rounded-lg text-sm font-mono transition-colors ${
                isBest 
                  ? 'bg-engine-base border border-engine-lighter/30 shadow-inner' 
                  : 'hover:bg-engine-base/50 text-gray-400'
              }`}
            >
              <div className="w-8 text-engine-lighter text-xs">{index + 1}.</div>
              <div className="flex-1 flex flex-col justify-center">
                 <div className="flex items-center space-x-2">
                    {isBest && <Target className="w-3 h-3 text-engine-accent" />}
                    <span className={isBest ? 'text-gray-100 font-bold' : ''}>{move.name}</span>
                 </div>
                 <div className="text-[10px] text-engine-lighter tracking-wider mt-1 flex items-center space-x-1">
                    <GitCommit className="w-3 h-3" />
                    <span>{move.path.join(' ➔ ')}</span>
                 </div>
              </div>
              <div className={`font-bold tabular-nums ${move.score >= 0 ? 'text-engine-advantage' : 'text-red-400'}`}>
                {move.score > 0 ? '+' : ''}{move.score.toFixed(2)}
              </div>
            </div>
          );
        })}
        {moves.length === 0 && (
          <div className="h-full flex items-center justify-center text-engine-lighter font-mono text-sm opacity-50">
            Awaiting decision input...
          </div>
        )}
      </div>
    </div>
  );
};
