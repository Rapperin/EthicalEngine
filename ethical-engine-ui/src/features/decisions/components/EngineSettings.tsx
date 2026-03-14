import React, { useState, useEffect } from 'react';
import { Settings, SlidersHorizontal } from 'lucide-react';
import { api } from '../../../lib/api-client';

interface EngineSettingsProps {
  weights: {
    financialWeight: number;
    mentalHealthWeight: number;
    freeTimeWeight: number;
    moralWeight: number;
  };
  onChange: (key: string, value: number) => void;
  onPersonaSelect?: (weights: any) => void;
}

export const EngineSettings: React.FC<EngineSettingsProps> = ({ weights, onChange, onPersonaSelect }) => {
  const [personas, setPersonas] = useState<any[]>([]);

  useEffect(() => {
    api.listPersonas().then(setPersonas).catch(console.error);
  }, []);
  
  const sliders = [
    { key: 'financialWeight', label: 'Financial Security', color: 'bg-green-500' },
    { key: 'mentalHealthWeight', label: 'Mental Health', color: 'bg-purple-500' },
    { key: 'freeTimeWeight', label: 'Free Time', color: 'bg-blue-400' },
    { key: 'moralWeight', label: 'Moral Impact', color: 'bg-yellow-500' },
  ];

  return (
    <div className="bg-engine-dark rounded-xl p-6 border border-engine-base shadow-2xl">
      <div className="flex items-center space-x-2 mb-6 border-b border-engine-base pb-3">
        <Settings className="text-engine-accent w-5 h-5" />
        <h2 className="text-lg font-semibold tracking-wide text-gray-100 uppercase text-sm">Engine Depth & Weights</h2>
      </div>

      {/* Persona Selector */}
      <div className="mb-8 space-y-3">
        <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Moral Archetypes</div>
        <div className="grid grid-cols-1 gap-2">
          {personas.map(p => (
            <button
              key={p.id}
              onClick={() => onPersonaSelect?.(p)}
              className="text-left p-3 rounded-lg border border-engine-base hover:border-engine-accent/50 bg-engine-base/30 hover:bg-engine-accent/5 transition-all group"
            >
              <div className="text-xs font-bold text-white group-hover:text-engine-accent">{p.name}</div>
              <div className="text-[10px] text-gray-500 line-clamp-1 mt-0.5">{p.description}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {sliders.map((s) => (
          <div key={s.key} className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400 font-mono">
              <span>{s.label}</span>
              <span>{(weights[s.key as keyof typeof weights] * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={weights[s.key as keyof typeof weights]}
              onChange={(e) => onChange(s.key, parseFloat(e.target.value))}
              className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-engine-base outline-none accent-engine-accent`}
            />
          </div>
        ))}
      </div>
      
      <div className="mt-8 pt-4 border-t border-engine-base text-xs text-gray-500 flex items-center space-x-2">
         <SlidersHorizontal className="w-4 h-4" />
         <span>Adjust weights to re-evaluate the position.</span>
      </div>
    </div>
  );
};
