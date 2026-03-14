import React from 'react';

interface EvaluationBarProps {
  score: number; // e.g. +2.5 or -1.4
  isEvaluating?: boolean;
}

export const EvaluationBar: React.FC<EvaluationBarProps> = ({ score, isEvaluating = false }) => {
  // Normalize score between -10 to +10 for visual representation
  // 0 means balanced (50%). Positive means white/advantage (fills up), Negative means black/disadvantage (fills down)
  const clampedScore = Math.max(-10, Math.min(10, score));
  const percentage = 50 + (clampedScore * 5); // 0 score = 50%

  return (
    <div className="w-12 h-full min-h-[400px] bg-engine-disadvantage rounded-md overflow-hidden flex flex-col justify-end relative shadow-lg ring-1 ring-engine-base">
      
      {/* Advantage Area (White/Positive) */}
      <div 
        className="w-full bg-engine-advantage transition-all duration-700 ease-out"
        style={{ height: `${percentage}%` }}
      />
      
      {/* Score Overlay */}
      <div className={`absolute inset-0 flex items-center justify-center font-bold text-sm tracking-tighter ${score >= 0 ? 'text-engine-disadvantage top-4 flex-col justify-start' : 'text-engine-advantage bottom-4 flex-col justify-end'}`}>
         {isEvaluating ? (
            <span className="animate-pulse">...</span>
         ) : (
            <span>{score > 0 ? '+' : ''}{(score).toFixed(1)}</span>
         )}
      </div>

    </div>
  );
};
