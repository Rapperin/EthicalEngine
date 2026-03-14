import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { EvaluationBar } from '../features/evaluation/components/EvaluationBar';
import { EngineSettings } from '../features/decisions/components/EngineSettings';
import { MoveAnalysis } from '../features/decisions/components/MoveAnalysis';
import { AIAssistantModal } from '../features/ai/components/AIAssistantModal';
import { TreeVisualizer } from '../features/evaluation/components/TreeVisualizer';
import { EngineConsole } from '../features/ai/components/EngineConsole';
import { BackgroundCanvas } from '../components/ui/BackgroundCanvas';
import { NeuralNarrativeModal } from '../features/ai/components/NeuralNarrativeModal';
import { ProbabilityGraph } from '../features/ai/components/ProbabilityGraph';
import { ConsensusRadarChart } from '../features/ai/components/ConsensusRadarChart';
import { ScenarioPlaythrough } from '../features/ai/components/ScenarioPlaythrough';
import { AuditHistorySidebar } from '../features/ai/components/AuditHistorySidebar';
import { BrainCircuit, Play, Bot, Sparkles, Activity, Users, Save, PlaySquare, Zap, History } from 'lucide-react';
import { api, ValueProfile, EvaluationResult, SimulationResult } from '../lib/api-client';

function EnginePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const decisionIdParam = searchParams.get('decisionId');
  
  const [currentDecisionId, setCurrentDecisionId] = useState<number | null>(
    decisionIdParam ? parseInt(decisionIdParam) : null
  );
  
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  
  const [isNarrativeOpen, setIsNarrativeOpen] = useState(false);
  const [isNarrativeLoading, setIsNarrativeLoading] = useState(false);
  const [narrativeContent, setNarrativeContent] = useState('');
  
  const [weights, setWeights] = useState<ValueProfile>({
    financialWeight: 0.5,
    mentalHealthWeight: 0.5,
    freeTimeWeight: 0.2,
    moralWeight: 0.1,
  });

  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult>({
    bestMoveName: '--',
    totalScore: 0.0,
    moves: [],
    optimalPath: []
  });

  const [isExpanding, setIsExpanding] = useState(false);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [decisionData, setDecisionData] = useState<any>(null);
  const [simulationData, setSimulationData] = useState<SimulationResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [snapshots, setSnapshots] = useState<any[]>([]);
  const [consensusData, setConsensusData] = useState<any>(null);
  const [isPlaythroughMode, setIsPlaythroughMode] = useState(false);
  const [sensitivityData, setSensitivityData] = useState<any>(null);
  const [auditHistory, setAuditHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const addLog = (msg: string) => {
    setConsoleLogs(prev => [...prev.slice(-19), msg]);
  };

  const fetchAuditHistory = async () => {
    if (!currentDecisionId) return;
    try {
      const history = await api.getAuditHistory(currentDecisionId);
      setAuditHistory(history);
    } catch (err) {
      console.error(err);
    }
  };

  const handleHistoricalSelect = (entry: any) => {
    addLog(`Recalling neural state: ${entry.eventType} (${new Date(entry.timestamp).toLocaleTimeString()})`);
    setWeights(entry.weightsAtTime);
  };

  const handleRunSensitivity = async () => {
    if (!currentDecisionId) return;
    try {
      addLog("Analyzing pathway fragility (What-If analysis)...");
      const res = await api.getSensitivity(currentDecisionId);
      setSensitivityData(res);
      addLog(`Sensitivity Analysis complete. Stability Score: ${res.overallStabilityScore.toFixed(1)}%`);
    } catch (err) {
      console.error(err);
      addLog("Sensitivity Error: Variable collapse detected.");
    }
  };

  const handleSaveSnapshot = async () => {
    if (!currentDecisionId) return;
    const name = prompt("Stakeholder/Persona Name:");
    if (!name) return;
    try {
      addLog(`Capturing moral snapshot: ${name}...`);
      await api.saveSnapshot(currentDecisionId, {
        name,
        description: "Stakeholder configuration",
        ...weights
      });
      const updated = await api.listSnapshots(currentDecisionId);
      setSnapshots(updated);
      addLog(`Snapshot ${name} archived in consensus matrix.`);
    } catch (err) {
      console.error(err);
      addLog("Snapshot Error: Memory sector corruption.");
    }
  };

  const handleCalculateConsensus = async () => {
    if (!currentDecisionId) return;
    try {
      addLog("Synthesizing multi-stakeholder consensus...");
      const result = await api.getConsensus(currentDecisionId);
      setConsensusData(result);
      addLog(`Consensus achieved. Optimal Path: ${result.consensusMove}`);
    } catch (err) {
      console.error(err);
      addLog("Consensus Error: Philosophical divergence too high.");
    }
  };

  const handleSimulatePath = async () => {
    if (!currentDecisionId || evaluationResult.optimalPath.length === 0) return;
    setIsSimulating(true);
    addLog("Initiating Monte Carlo simulation (1000 iterations)...");
    try {
      const nodeIds = evaluationResult.optimalPath.map(n => n.id).filter(Boolean) as number[];
      const data = await api.runSimulation(currentDecisionId, nodeIds);
      setSimulationData(data);
      addLog(`Simulation complete: μ=${data.meanScore.toFixed(2)}, σ=${data.standardDeviation.toFixed(2)}`);
    } catch (err) {
      console.error("Simulation failed", err);
      addLog("Simulation Error: Stochastic divergence.");
    } finally {
      setIsSimulating(false);
    }
  };

  const loadDecision = useCallback(async (id: number) => {
    try {
      setIsEvaluating(true);
      addLog(`Loading decision instance #${id}...`);
      const decision = await api.getDecision(id);
      setDecisionData(decision);
      if (decision.valueProfile) {
        setWeights(decision.valueProfile);
      }
      
      addLog("Initializing neural weights...");
      // Perform initial evaluation
      const result = await api.evaluate(id);
      setEvaluationResult(result);
      addLog(`Evaluation complete. Best move: ${result.bestMoveName}`);
    } catch (err) {
      console.error("Failed to load decision", err);
      addLog("CRITICAL: Matrix load failed.");
    } finally {
      setIsEvaluating(false);
    }
  }, []);

  useEffect(() => {
    const id = searchParams.get('decisionId');
    if (id) {
      const parsedId = parseInt(id);
      setCurrentDecisionId(parsedId);
      loadDecision(parsedId);
      fetchAuditHistory();
    }
  }, [searchParams, loadDecision]);

  const runEvaluation = async (id: number) => {
    setIsEvaluating(true);
    try {
      // 1. Sync weights to backend
      await api.setProfile(id, weights);
      // 2. Evaluate
      const result = await api.evaluate(id);
      setEvaluationResult(result);
    } catch (err) {
      console.error("Evaluation failed", err);
    } finally {
      setIsEvaluating(false);
      fetchAuditHistory();
    }
  };

  useEffect(() => {
    if (currentDecisionId) {
      runEvaluation(currentDecisionId);
    }
  }, [weights]);

  const handleGenerateAI = async (topic: string) => {
    setIsAIModalOpen(false);
    setIsEvaluating(true);
    setConsoleLogs([]);
    addLog(`Initiating neural generation for topic: "${topic}"`);
    try {
      addLog("Consulting LLM engine for probability branches...");
      const decision = await api.generateAI(topic);
      addLog("Syncing branches to PostgreSQL...");
      setCurrentDecisionId(decision.id);
      navigate(`?decisionId=${decision.id}`);
      addLog("Neural matrix established.");
    } catch (err) {
      console.error("AI Generation failed", err);
      addLog("AI Error: Neural collapse detected.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleExpandBranch = async (nodeId: number) => {
    if (!currentDecisionId) return;
    setIsExpanding(true);
    addLog(`Expanding neural branch #${nodeId}...`);
    try {
      addLog("LLM deep-diving into sub-consequences...");
      await api.expandNode(nodeId);
      addLog("Branch expansion synced. Re-evaluating tree...");
      
      // Refresh data
      const decision = await api.getDecision(currentDecisionId);
      setDecisionData(decision);
      const result = await api.evaluate(currentDecisionId);
      setEvaluationResult(result);
      addLog("Deep analysis complete. Optimal path updated.");
    } catch (err) {
      console.error("Expansion failed", err);
      addLog("Expansion Error: Logic gate failure.");
    } finally {
      setIsExpanding(false);
    }
  };

  const handleNarrateOptimalPath = async () => {
    if (!currentDecisionId || evaluationResult.optimalPath.length === 0) return;
    
    setIsNarrativeOpen(true);
    setIsNarrativeLoading(true);
    try {
      const nodeIds = evaluationResult.optimalPath.map(n => n.id).filter(Boolean) as number[];
      const data = await api.generateNarrative(currentDecisionId, nodeIds);
      setNarrativeContent(data.narrative);
    } catch (err) {
      console.error("Narrative failed", err);
      setNarrativeContent("# Error\nFailed to generate neural narrative simulation.");
    } finally {
      setIsNarrativeLoading(false);
    }
  };

  const handlePersonaSelect = (persona: any) => {
    addLog(`Applying neural archetype: "${persona.name}"`);
    setWeights({
      financialWeight: persona.financialWeight,
      mentalHealthWeight: persona.mentalHealthWeight,
      freeTimeWeight: persona.freeTimeWeight,
      moralWeight: persona.moralWeight,
    });
  };

  const handleWeightChange = (key: string, value: number) => {
    setWeights(prev => ({ ...prev, [key]: value }));
  };

  const optimalPathIds = evaluationResult.optimalPath.map(n => n.id!).filter(Boolean);

  const [sharingToken, setSharingToken] = useState<string | null>(null);

  const handleShare = async () => {
    if (!currentDecisionId) return;
    try {
      addLog("Generating neural sharing token...");
      const result = await api.toggleSharing(currentDecisionId, true);
      setSharingToken(result.sharingToken);
      const link = `${window.location.origin}/shared/${result.sharingToken}`;
      addLog(`Decision shared. Link copied to matrix.`);
      navigator.clipboard.writeText(link);
      alert(`Collaborative Link Generated & Copied:\n${link}`);
    } catch (err) {
      console.error("Sharing failed", err);
      addLog("Sharing Error: Consensus link failure.");
    }
  };

  const handleExport = async () => {
    if (!currentDecisionId) return;
    try {
      addLog("Compiling neurological dossier...");
      const result = await api.getDossier(currentDecisionId);
      const blob = new Blob([result.dossier], { type: 'text/markdown' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ethical-dossier-${currentDecisionId}.md`;
      a.click();
      addLog("Dossier compiled and exported successfully.");
    } catch (err) {
      console.error("Export failed", err);
      addLog("Export Error: Data corruption in dossier stream.");
    }
  };

  useEffect(() => {
    if (currentDecisionId) {
      api.listSnapshots(currentDecisionId).then(setSnapshots).catch(console.error);
    }
  }, [currentDecisionId]);

  return (
    <div className="min-h-screen bg-engine-darkest text-gray-200 font-mono p-6 flex flex-col md:flex-row gap-6 relative overflow-hidden">
      
      {/* Premium Background */}
      <BackgroundCanvas />

      {/* Left Sidebar: Evaluation Bar */}
      <div className="flex-shrink-0 flex items-center justify-center relative z-10">
        <EvaluationBar score={evaluationResult.totalScore} isEvaluating={isEvaluating} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col gap-6 max-w-5xl mx-auto relative z-10">
        
        {/* Header */}
        <header className="flex items-center justify-between bg-engine-dark/60 backdrop-blur-md rounded-xl p-6 border border-engine-base shadow-2xl">
          <div className="flex items-center space-x-4">
            <div className="bg-engine-accent/20 p-3 rounded-lg">
              <BrainCircuit className="w-8 h-8 text-engine-accent" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3 text-white">
                Ethical Engine 
                <span className="text-engine-accent text-sm bg-engine-accent/10 px-2 py-0.5 rounded-full border border-engine-accent/30">v2.1 Visionary</span>
              </h1>
              <p className="text-sm text-gray-400 mt-1">Global AI Decision Analysis Framework</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={handleExport}
              className="text-gray-400 hover:text-white transition-colors text-[10px] font-bold uppercase tracking-widest border border-engine-base px-3 py-1.5 rounded hover:bg-engine-base/30"
            >
              Export Dossier
            </button>

            <button 
              onClick={handleShare}
              className="text-gray-400 hover:text-white transition-colors text-[10px] font-bold uppercase tracking-widest border border-engine-base px-3 py-1.5 rounded hover:bg-engine-base/30"
            >
              {sharingToken ? 'Link Copied' : 'Share Decision'}
            </button>

            <button 
              onClick={() => setIsAIModalOpen(true)}
              className="flex items-center space-x-2 bg-engine-accent/10 hover:bg-engine-accent/20 border border-engine-accent/50 text-engine-accent px-4 py-2 rounded-lg transition-colors group"
            >
              <Bot className="w-4 h-4 group-hover:animate-pulse" />
              <span className="text-sm font-semibold uppercase tracking-wider">Ask AI Engine</span>
            </button>

            <button 
              onClick={() => navigate('/dashboard')}
              className="text-gray-400 hover:text-white transition-colors text-sm font-semibold uppercase tracking-wider"
            >
              Dashboard
            </button>

            <button 
              onClick={() => setShowHistory(!showHistory)}
              className={`p-2 rounded-lg transition-all ${showHistory ? 'bg-engine-accent/20 text-engine-accent border border-engine-accent/30' : 'text-gray-400 hover:text-white border border-engine-base'}`}
            >
              <History className="w-5 h-5" />
            </button>
          </div>
        </header>

        <div className="flex gap-6 flex-1 min-h-0">
          <div className={`flex-1 flex flex-col gap-6 ${showHistory ? 'max-w-3xl' : 'max-w-5xl md:px-10'}`}>
            {/* Big Recommended Move Display */}
            <div className="bg-gradient-to-br from-engine-dark/80 to-engine-base/80 backdrop-blur-md rounded-xl p-8 border border-engine-lighter shadow-2xl text-center relative overflow-hidden group">
               <div className="absolute inset-x-0 top-0 h-1 bg-engine-accent opacity-50 group-hover:opacity-100 transition-opacity"></div>
               <h2 className="text-sm font-semibold tracking-[0.2em] text-gray-400 uppercase mb-4">Best Recommended Move</h2>
               <div className="flex justify-center items-center space-x-8">
                 {isEvaluating ? (
                    <div className="animate-pulse flex items-center space-x-3 text-4xl font-bold text-gray-500">
                       <span>Analyzing</span>
                    </div>
                 ) : (
                    <>
                      <Play className="w-6 h-6 text-engine-accent fill-engine-accent" />
                      <span className="text-5xl font-black tracking-tight text-white drop-shadow-lg">
                        {evaluationResult.bestMoveName}
                      </span>
                      
                      {evaluationResult.optimalPath.length > 0 && (
                        <div className="flex items-center space-x-3 text-white">
                          <button 
                            onClick={handleNarrateOptimalPath}
                            className="flex items-center space-x-2 bg-engine-accent text-engine-dark px-4 py-2 rounded-full hover:scale-105 transition-transform font-black text-xs uppercase tracking-tighter"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>Simulate Future</span>
                          </button>

                          <button 
                            onClick={handleSimulatePath}
                            disabled={isSimulating}
                            className="flex items-center space-x-2 bg-white/10 text-white border border-white/20 px-4 py-2 rounded-full hover:bg-white/20 transition-all font-bold text-xs uppercase tracking-tighter disabled:opacity-50"
                          >
                            <Activity className={`w-4 h-4 ${isSimulating ? 'animate-spin' : ''}`} />
                            <span>{isSimulating ? 'Simulating...' : 'Run Monte Carlo'}</span>
                          </button>

                          <div className="h-6 w-px bg-white/10 mx-2" />

                          <button 
                            onClick={handleSaveSnapshot}
                            className="flex items-center space-x-2 bg-blue-500/10 text-blue-400 border border-blue-500/30 px-4 py-2 rounded-full hover:bg-blue-500/20 transition-all font-bold text-xs uppercase tracking-tighter"
                          >
                            <Save className="w-4 h-4" />
                            <span>Save Profile</span>
                          </button>

                          <button 
                            onClick={handleCalculateConsensus}
                            className="flex items-center space-x-2 bg-purple-500/10 text-purple-400 border border-purple-500/30 px-4 py-2 rounded-full hover:bg-purple-500/20 transition-all font-bold text-xs uppercase tracking-tighter"
                          >
                            <Users className="w-4 h-4" />
                            <span>Consensus</span>
                          </button>

                          <div className="h-6 w-px bg-white/10 mx-2" />

                          <button 
                            onClick={handleRunSensitivity}
                            className="flex items-center space-x-2 bg-yellow-500/10 text-yellow-500 border border-yellow-500/30 px-4 py-2 rounded-full hover:bg-yellow-500/20 transition-all font-bold text-xs uppercase tracking-tighter"
                          >
                            <Zap className="w-4 h-4" />
                            <span>Sensitivity</span>
                          </button>

                          <button 
                            onClick={() => setIsPlaythroughMode(true)}
                            className="flex items-center space-x-2 bg-engine-accent/10 text-engine-accent border border-engine-base px-4 py-2 rounded-full hover:bg-engine-accent/20 transition-all font-bold text-xs uppercase tracking-tighter shadow-[0_0_10px_rgba(0,255,136,0.1)]"
                          >
                            <PlaySquare className="w-4 h-4" />
                            <span>Simulator</span>
                          </button>
                        </div>
                      )}
                    </>
                 )}
               </div>
            </div>

            {isPlaythroughMode && decisionData ? (
              <ScenarioPlaythrough 
                rootNodes={decisionData.rootNodes} 
                onFinish={() => setIsPlaythroughMode(false)} 
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1">
                  <EngineSettings weights={weights} onChange={handleWeightChange} onPersonaSelect={handlePersonaSelect} />
                  
                  {sensitivityData && (
                    <div className="mt-6 bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] font-bold text-yellow-500/60 uppercase">Trajectory Stability</span>
                        <span className="text-sm font-black text-yellow-500">{sensitivityData.overallStabilityScore.toFixed(0)}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-500 transition-all duration-1000" style={{ width: `${sensitivityData.overallStabilityScore}%` }} />
                      </div>
                      <p className="text-[9px] text-gray-500 mt-3 uppercase tracking-tighter font-bold">
                        {sensitivityData.bifurcationPoints && Object.keys(sensitivityData.bifurcationPoints).length > 0 ? `${Object.keys(sensitivityData.bifurcationPoints).length} Bifurcation Points Detected` : 'Pathway remains robust under perturbation.'}
                      </p>
                    </div>
                  )}
                </div>
                
                <div className="md:col-span-1 flex flex-col gap-6">
                  <MoveAnalysis moves={evaluationResult.moves} bestMoveId={evaluationResult.moves[0]?.id} />
                  
                  {consensusData && (
                    <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4 backdrop-blur-md">
                      <div className="flex items-center space-x-2 text-purple-400 mb-2">
                        <Users className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Stakeholder Consensus</span>
                      </div>
                      <div className="text-white text-sm font-bold">
                        Recommended: {consensusData.consensusMove}
                      </div>
                      <p className="text-[10px] text-gray-500 mt-1">This path minimizes moral discontentment across {consensusData.profileCount} silhouettes.</p>
                    </div>
                  )}

                  {snapshots.length > 0 && (
                    <ConsensusRadarChart 
                      profiles={snapshots.map((s, i) => ({
                        label: s.name,
                        financial: s.weights.financialWeight * 100,
                        mental: s.weights.mentalHealthWeight * 100,
                        time: s.weights.freeTimeWeight * 100,
                        moral: s.weights.moralWeight * 100,
                        color: ['#00ff88', '#a855f7', '#3b82f6', '#eab308'][i % 4]
                      }))}
                    />
                  )}

                  {simulationData && (
                    <ProbabilityGraph 
                      distribution={simulationData.distribution} 
                      mean={simulationData.meanScore} 
                      stdDev={simulationData.standardDeviation} 
                    />
                  )}
                </div>

                <div className="md:col-span-1">
                  <EngineConsole logs={consoleLogs} />
                </div>
              </div>
            )}

            {/* Full Width Tree Visualizer */}
            <div className="mt-8 mb-12">
               <TreeVisualizer 
                 decisionId={currentDecisionId || 0}
                 decisionName={decisionData?.name || "Neural Matrix"} 
                 rootNodes={decisionData?.rootNodes || []}
                 optimalPathIds={optimalPathIds}
                 onExpand={handleExpandBranch}
                 isExpanding={isExpanding}
               />
            </div>
          </div>
          
          {showHistory && (
            <div className="w-80 flex-shrink-0 animate-in slide-in-from-right duration-300">
               <AuditHistorySidebar history={auditHistory} onSelect={handleHistoricalSelect} />
            </div>
          )}
        </div>
      </div>

      <AIAssistantModal 
        isOpen={isAIModalOpen} 
        setIsOpen={setIsAIModalOpen} 
        onGenerate={handleGenerateAI} 
      />

      <NeuralNarrativeModal 
        isOpen={isNarrativeOpen}
        onClose={() => setIsNarrativeOpen(false)}
        narrative={narrativeContent}
        isLoading={isNarrativeLoading}
      />
    </div>
  );
}

export default EnginePage;
