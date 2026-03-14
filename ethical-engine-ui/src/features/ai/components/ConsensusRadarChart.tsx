import React from 'react';

interface RadarData {
  label: string;
  financial: number;
  mental: number;
  time: number;
  moral: number;
  color: string;
}

interface ConsensusRadarChartProps {
  profiles: RadarData[];
}

export const ConsensusRadarChart: React.FC<ConsensusRadarChartProps> = ({ profiles }) => {
  const size = 200;
  const center = size / 2;
  const radius = center - 20;

  const getPoint = (val: number, angle: number) => {
    const r = (val / 100) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return `${x},${y}`;
  };

  const axes = [
    { label: 'FIN', angle: -Math.PI / 2 },
    { label: 'MEN', angle: 0 },
    { label: 'TIM', angle: Math.PI / 2 },
    { label: 'MOR', angle: Math.PI },
  ];

  return (
    <div className="bg-engine-dark/40 border border-engine-base rounded-xl p-4 backdrop-blur-md">
      <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-4 text-center">Value Congruence Analysis</h3>
      
      <div className="relative flex justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Circular Grids */}
          {[0.2, 0.4, 0.6, 0.8, 1].map((r, i) => (
            <circle 
              key={i}
              cx={center} cy={center} 
              r={radius * r} 
              fill="none" 
              stroke="rgba(255,255,255,0.05)" 
              strokeWidth="1"
            />
          ))}

          {/* Axes */}
          {axes.map((axis, i) => (
            <g key={i}>
              <line 
                x1={center} y1={center} 
                x2={center + radius * Math.cos(axis.angle)} 
                y2={center + radius * Math.sin(axis.angle)} 
                stroke="rgba(255,255,255,0.1)"
              />
              <text 
                x={center + (radius + 15) * Math.cos(axis.angle)} 
                y={center + (radius + 15) * Math.sin(axis.angle)}
                textAnchor="middle" fill="#666" fontSize="8" fontWeight="bold"
              >
                {axis.label}
              </text>
            </g>
          ))}

          {/* Polygons */}
          {profiles.map((p, i) => (
            <polygon 
              key={i}
              points={axes.map(ax => {
                const val = ax.label === 'FIN' ? p.financial :
                           ax.label === 'MEN' ? p.mental :
                           ax.label === 'TIM' ? p.time : p.moral;
                return getPoint(val, ax.angle);
              }).join(' ')}
              fill={p.color + '22'}
              stroke={p.color}
              strokeWidth="2"
              className="transition-all duration-700 hover:fill-opacity-50"
            />
          ))}
        </svg>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        {profiles.map((p, i) => (
          <div key={i} className="flex items-center space-x-1.5 px-2 py-1 bg-white/5 rounded-full border border-white/10">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="text-[8px] text-gray-400 font-bold uppercase truncate max-w-[60px]">{p.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
