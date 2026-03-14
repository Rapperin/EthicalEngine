import React, { useState } from 'react';
import { OutcomeNode } from '../../../lib/api-client';
import { ArrowLeft, ArrowRight, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react';

interface ScenarioPlaythroughProps {
  rootNodes: OutcomeNode[];
  onFinish: () => void;
}

export const ScenarioPlaythrough: React.FC<ScenarioPlaythroughProps> = ({ rootNodes, onFinish }) => {
  const [currentNode, setCurrentNode] = useState<OutcomeNode | null>(rootNodes[0] || null);
  const [history, setHistory] = useState<OutcomeNode[]>([]);
  const [ledger, setLedger] = useState({
    financial: 0,
    mental: 0,
    time: 0,
    moral: 0
  });

  const handleNavigate = (node: OutcomeNode) => {
    setHistory([...history, currentNode!]);
    setLedger({
      financial: ledger.financial + node.financialImpact,
      mental: ledger.mental + node.mentalHealthImpact,
      time: ledger.time + node.freeTimeImpact,
      moral: ledger.moral + node.moralImpact
    });
    setCurrentNode(node);
  };

  const handleBack = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setLedger({
      financial: ledger.financial - currentNode!.financialImpact,
      mental: ledger.mental - currentNode!.mentalHealthImpact,
      time: ledger.time - currentNode!.freeTimeImpact,
      moral: ledger.moral - currentNode!.moralImpact
    });
    setHistory(history.slice(0, -1));
    setCurrentNode(prev);
  };

  if (!currentNode) return null;

  return (
    <div className="bg-engine-darkest/80 backdrop-blur-xl border border-engine-base rounded-2xl p-8 max-w-4xl mx-auto shadow-2xl">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tighter flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-engine-accent" />
            Playthrough Mode
          </h2>
          <p className="text-gray-500 text-xs uppercase tracking-widest font-bold">Step {history.length + 1}: Interactive Ethics</p>
        </div>
        <button 
          onClick={onFinish}
          className="text-gray-500 hover:text-white transition-colors"
        >
          Exit Simulator
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        {/* Ledger */}
        <div className="md:col-span-1 bg-white/5 rounded-xl p-4 border border-white/10">
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Moral Ledger
          </h3>
          <div className="space-y-3">
            {[
              { label: 'FIN', val: ledger.financial, color: 'text-green-400' },
              { label: 'MEN', val: ledger.mental, color: 'text-purple-400' },
              { label: 'TIM', val: ledger.time, color: 'text-blue-400' },
              { label: 'MOR', val: ledger.moral, color: 'text-yellow-400' }
            ].map(item => (
              <div key={item.label} className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-[10px] font-bold text-gray-500">{item.label}</span>
                <span className={`text-sm font-black ${item.color}`}>
                  {item.val > 0 ? '+' : ''}{item.val}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Current Node */}
        <div className="md:col-span-2">
          <div className="bg-engine-dark border-2 border-engine-accent p-6 rounded-xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-2">
               <ShieldAlert className="w-4 h-4 text-engine-accent opacity-20" />
             </div>
             <h4 className="text-xl font-bold text-white mb-2">{currentNode.name}</h4>
             <p className="text-gray-400 text-sm leading-relaxed mb-6">
               The current juncture presents several pathing options. Each choice will permanently alter your ethical score trajectory.
             </p>

             <div className="space-y-3">
               {currentNode.children?.map(child => (
                 <button 
                  key={child.id}
                  onClick={() => handleNavigate(child)}
                  className="w-full flex justify-between items-center bg-white/5 hover:bg-engine-accent/20 border border-white/10 hover:border-engine-accent/50 p-4 rounded-lg group transition-all"
                 >
                   <span className="text-white font-bold group-hover:text-engine-accent">{child.name}</span>
                   <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-engine-accent group-hover:translate-x-1 transition-all" />
                 </button>
               ))}
               {(!currentNode.children || currentNode.children.length === 0) && (
                 <div className="text-center py-8 border-2 border-dashed border-white/5 rounded-lg text-gray-600 uppercase text-[10px] font-bold tracking-widest">
                   Outcome Horizon Reached
                 </div>
               )}
             </div>
          </div>
          
          {history.length > 0 && (
            <button 
              onClick={handleBack}
              className="mt-4 flex items-center gap-2 text-[10px] font-bold text-gray-500 hover:text-white uppercase transition-colors"
            >
              <ArrowLeft className="w-3 h-3" />
              Undo Decision Step
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
