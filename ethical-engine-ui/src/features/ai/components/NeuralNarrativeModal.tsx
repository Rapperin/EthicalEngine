import React from 'react';
import { X, Sparkles, BookOpen, Clock, Fingerprint } from 'lucide-react';

interface NeuralNarrativeModalProps {
  isOpen: boolean;
  onClose: () => void;
  narrative: string;
  isLoading: boolean;
}

export const NeuralNarrativeModal: React.FC<NeuralNarrativeModalProps> = ({ 
  isOpen, 
  onClose, 
  narrative,
  isLoading 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-engine-dark border border-engine-lighter w-full max-w-2xl rounded-2xl shadow-[0_0_50px_rgba(45,212,191,0.15)] overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-engine-base flex items-center justify-between bg-gradient-to-r from-engine-dark to-engine-base">
          <div className="flex items-center space-x-3">
            <div className="bg-engine-accent/20 p-2 rounded-lg">
              <Sparkles className="w-5 h-5 text-engine-accent" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Neural Narrative Simulation</h2>
              <div className="flex items-center space-x-4 mt-1">
                <span className="text-[10px] text-engine-accent flex items-center gap-1 uppercase tracking-widest font-black">
                  <Fingerprint className="w-3 h-3" /> Encrypted Dossier
                </span>
                <span className="text-[10px] text-gray-500 flex items-center gap-1 uppercase tracking-widest">
                  <Clock className="w-3 h-3" /> 5-Year Projection
                </span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto custom-scrollbar flex-1 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 animate-pulse">
              <BookOpen className="w-12 h-12 text-engine-accent mb-4 opacity-50" />
              <p className="text-gray-400 font-mono text-sm tracking-widest uppercase">Synthesizing probability matrix...</p>
              <div className="mt-4 flex space-x-1">
                <div className="w-1 h-4 bg-engine-accent animate-bounce"></div>
                <div className="w-1 h-4 bg-engine-accent animate-bounce delay-75"></div>
                <div className="w-1 h-4 bg-engine-accent animate-bounce delay-150"></div>
              </div>
            </div>
          ) : (
            <div className="prose prose-invert max-w-none font-sans leading-relaxed">
              <div dangerouslySetInnerHTML={{ 
                // Simple markdown-to-html transformation (could use a library like marked)
                __html: narrative
                  .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold text-engine-accent mb-4">$1</h1>')
                  .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold text-white mt-6 mb-3">$1</h2>')
                  .replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold text-gray-200 mt-4 mb-2">$1</h3>')
                  .replace(/\*\*(.*)\*\*/gim, '<strong class="text-engine-accent">$1</strong>')
                  .replace(/^\* (.*$)/gim, '<li class="ml-4 text-gray-300 italic mb-1">$1</li>')
                  .replace(/\n/gim, '<br />')
              }} />
            </div>
          )}
        </div>

        {/* Footer */}
        {!isLoading && (
          <div className="p-4 border-t border-engine-base bg-engine-base/50 flex justify-end">
            <button 
              onClick={onClose}
              className="px-6 py-2 bg-engine-accent/10 border border-engine-accent/30 text-engine-accent hover:bg-engine-accent hover:text-white rounded-lg transition-all text-sm font-bold uppercase tracking-widest"
            >
              Close Dossier
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
