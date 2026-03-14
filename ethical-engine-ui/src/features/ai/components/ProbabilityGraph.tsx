import { Activity } from 'lucide-react';

interface ProbabilityGraphProps {
  distribution: number[];
  mean: number;
  stdDev: number;
}

export const ProbabilityGraph: React.FC<ProbabilityGraphProps> = ({ distribution, mean, stdDev }) => {
  // Simple SVG-based normal distribution visualization
  const max = Math.max(...distribution);
  const min = Math.min(...distribution);
  const range = max - min || 1;

  // Sorting to find density buckets (simplified)
  const buckets = new Array(20).fill(0);
  distribution.forEach(val => {
    const idx = Math.min(19, Math.floor(((val - min) / range) * 20));
    buckets[idx]++;
  });

  const maxBucket = Math.max(...buckets) || 1;

  return (
    <div className="bg-engine-darkest/50 border border-engine-lighter/30 rounded-lg p-3">
      <div className="text-[9px] uppercase tracking-widest text-gray-500 mb-3 flex justify-between items-center">
        <div className="flex items-center space-x-1">
          <Activity className="w-3 h-3 text-engine-accent" />
          <span>Stochastic Distribution</span>
        </div>
        <span className="text-engine-accent">σ: {stdDev.toFixed(2)}</span>
      </div>
      
      <div className="relative h-20 flex items-end justify-between px-1 gap-1">
        {buckets.map((count, i) => (
          <div 
            key={i} 
            className="flex-1 bg-engine-accent/20 border-t border-engine-accent/50 transition-all duration-700"
            style={{ 
              height: `${(count / maxBucket) * 100}%`,
              opacity: 0.3 + (count / maxBucket) * 0.7 
            }}
          />
        ))}
        
        {/* Mean Indicator */}
        <div 
          className="absolute top-0 bottom-0 w-px bg-white/50 z-10"
          style={{ left: '50%' }}
        />
      </div>
      
      <div className="flex justify-between text-[8px] text-gray-600 mt-2 font-mono">
        <span>{min.toFixed(1)}</span>
        <span className="text-white">μ: {mean.toFixed(1)}</span>
        <span>{max.toFixed(1)}</span>
      </div>
    </div>
  );
};
