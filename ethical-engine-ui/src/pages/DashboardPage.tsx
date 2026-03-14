import { useEffect, useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, Clock, ChevronRight, LogOut, ArrowLeft } from 'lucide-react';
import { api } from '../lib/api-client';

interface DecisionSummary {
  id: number;
  name: string;
  description: string;
}

export const DashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [decisions, setDecisions] = useState<DecisionSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await api.listDecisions();
        setDecisions(data);
      } catch (error) {
        console.error("Failed to fetch history", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-engine-darkest text-gray-200 font-mono p-6">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <header className="flex items-center justify-between bg-engine-dark rounded-xl p-6 border border-engine-base shadow-2xl">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/')}
              className="p-2 hover:bg-engine-base rounded-lg transition-colors group"
            >
              <ArrowLeft className="w-6 h-6 text-gray-400 group-hover:text-white" />
            </button>
            <div className="bg-engine-accent/20 p-2 rounded-lg">
              <BrainCircuit className="w-6 h-6 text-engine-accent" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Neural Dashboard</h1>
              <p className="text-xs text-gray-400 mt-1">Identified as: <span className="text-engine-accent">{user?.name}</span></p>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-2 text-red-400 hover:text-red-300 transition-colors text-sm font-semibold uppercase tracking-wider"
          >
            <LogOut className="w-4 h-4" />
            <span>Terminate Session</span>
          </button>
        </header>

        {/* History Grid */}
        <div className="bg-engine-dark rounded-xl border border-engine-lighter p-8 shadow-2xl">
          <div className="flex items-center space-x-3 mb-6">
            <Clock className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-semibold tracking-wider uppercase text-gray-300">Decision History</h2>
          </div>

          {isLoading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-20 bg-engine-base rounded-lg"></div>
              <div className="h-20 bg-engine-base rounded-lg"></div>
            </div>
          ) : decisions.length === 0 ? (
            <div className="text-center py-12 text-gray-500 border border-dashed border-engine-base rounded-lg">
              No previous decisions found in the neural archives. <br/> 
              Return to the Engine to generate a new path.
            </div>
          ) : (
            <div className="space-y-4">
              {decisions.map((decision) => (
                <div 
                  key={decision.id}
                  onClick={() => navigate(`/?decisionId=${decision.id}`)}
                  className="group flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-engine-base border border-engine-lighter hover:border-engine-accent cursor-pointer rounded-lg transition-all"
                >
                  <div>
                    <h3 className="text-white font-semibold text-lg">{decision.name}</h3>
                    <p className="text-sm text-gray-400 mt-1">{decision.description}</p>
                  </div>
                  <div className="mt-4 sm:mt-0 flex items-center space-x-2 text-engine-accent opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-sm font-medium uppercase tracking-wider">Load Path</span>
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
