import React, { useState } from 'react';
import { Bot, Sparkles, X, Loader2 } from 'lucide-react';

interface AIPromptProps {
  onGenerate: (topic: string) => Promise<void>;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const AIAssistantModal: React.FC<AIPromptProps> = ({ onGenerate, isOpen, setIsOpen }) => {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    
    setIsGenerating(true);
    await onGenerate(topic);
    setIsGenerating(false);
    setIsOpen(false);
    setTopic('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-engine-dark border border-engine-lighter rounded-2xl w-full max-w-lg shadow-2xl relative overflow-hidden">
        
        {/* Glow effect */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-engine-accent via-purple-500 to-engine-accent"></div>

        <button 
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-engine-base p-2 rounded-lg">
              <Bot className="w-6 h-6 text-engine-accent" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">AI Engine Assistant</h2>
          </div>

          <p className="text-sm text-gray-400 mb-6 font-mono leading-relaxed">
            Enter a critical life decision. The AI Engine will calculate the most probable outcome branches and assign sociological & economic impact weights automatically.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
               <input
                 type="text"
                 value={topic}
                 onChange={(e) => setTopic(e.target.value)}
                 disabled={isGenerating}
                 placeholder="e.g., Should I quit my Corporate Job and build a startup?"
                 className="w-full bg-engine-darkest border border-engine-base rounded-lg px-4 py-3 text-sm text-gray-200 focus:outline-none focus:border-engine-accent focus:ring-1 focus:ring-engine-accent transition-all disabled:opacity-50"
               />
            </div>

            <button
              type="submit"
              disabled={isGenerating || !topic.trim()}
              className="w-full relative group bg-engine-base hover:bg-engine-light border border-engine-lighter rounded-lg px-4 py-3 flex items-center justify-center space-x-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
               {isGenerating ? (
                 <>
                   <Loader2 className="w-5 h-5 text-engine-accent animate-spin" />
                   <span className="text-sm font-semibold tracking-wide text-white">Synthesizing Futures...</span>
                 </>
               ) : (
                 <>
                   <Sparkles className="w-5 h-5 text-engine-accent group-hover:scale-110 transition-transform" />
                   <span className="text-sm font-semibold tracking-wide text-white">Generate Decision Tree</span>
                 </>
               )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
