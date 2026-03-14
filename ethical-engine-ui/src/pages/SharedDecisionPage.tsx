import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TreeVisualizer } from '../features/evaluation/components/TreeVisualizer';
import { BackgroundCanvas } from '../components/ui/BackgroundCanvas';
import { BrainCircuit, Landmark } from 'lucide-react';

export const SharedDecisionPage = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [decisionData, setDecisionData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadShared = async () => {
      try {
        if (!token) return;
        // We'll need a new backend endpoint: GET /api/decisions/shared/{token}
        const res = await fetch(`http://localhost:8080/api/decisions/shared/${token}`);
        if (!res.ok) throw new Error('Shared decision not found');
        const data = await res.json();
        setDecisionData(data);
        
        // Use a mock evaluation or expose evaluation for shared ones too if needed
        // For now, let's just show the tree
        setIsLoading(false);
      } catch (err) {
        console.error(err);
        navigate('/auth');
      }
    };
    loadShared();
  }, [token, navigate]);

  if (isLoading) return <div className="min-h-screen bg-engine-darkest flex items-center justify-center text-engine-accent">Synchronizing shared matrix...</div>;

  return (
    <div className="min-h-screen bg-engine-darkest text-gray-200 font-mono p-6 relative overflow-hidden">
      <BackgroundCanvas />
      
      <div className="max-w-6xl mx-auto relative z-10">
        <header className="flex items-center justify-between bg-engine-dark/60 backdrop-blur-md rounded-xl p-6 border border-engine-base shadow-2xl mb-8">
          <div className="flex items-center space-x-4">
            <BrainCircuit className="w-8 h-8 text-engine-accent" />
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-3">
                {decisionData?.name}
                <span className="text-[10px] bg-engine-accent/10 border border-engine-accent/30 text-engine-accent px-2 py-0.5 rounded-full">SHARED VIEW</span>
              </h1>
              <p className="text-xs text-gray-400">{decisionData?.description}</p>
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/auth')}
            className="flex items-center space-x-2 bg-engine-accent text-engine-dark px-4 py-2 rounded-lg font-bold text-xs uppercase"
          >
            <Landmark className="w-4 h-4" />
            <span>Join Engine</span>
          </button>
        </header>

        <TreeVisualizer 
          decisionId={decisionData?.id || 0}
          decisionName={decisionData?.name || "Shared Matrix"} 
          rootNodes={decisionData?.rootNodes || []}
          optimalPathIds={[]}
          onExpand={() => {}}
          isExpanding={false}
        />
      </div>
    </div>
  );
};
