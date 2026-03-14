import React, { useCallback, useEffect } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Activity } from 'lucide-react';
import { OutcomeNode } from '../../../lib/api-client';

interface TreeVisualizerProps {
  decisionId: number;
  decisionName: string;
  rootNodes: OutcomeNode[];
  optimalPathIds: number[];
  onExpand: (nodeId: number) => void;
  isExpanding: boolean;
}

export const TreeVisualizer: React.FC<TreeVisualizerProps> = ({ 
  decisionName, 
  rootNodes, 
  optimalPathIds,
  onExpand,
  isExpanding
}) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [heatmapMode, setHeatmapMode] = React.useState<'none' | 'financial' | 'mental' | 'time' | 'moral'>('none');
  const [isTimelineMode, setIsTimelineMode] = React.useState(false);

  const getHeatmapColor = (value: number) => {
    if (value > 40) return '#00ff88'; // Vibrant Green
    if (value > 0) return '#4ade80';  // Soft Green
    if (value === 0) return '#2a2a35'; // Neutral
    if (value > -40) return '#f87171'; // Soft Red
    return '#ff4444'; // Hard Red
  };

  useEffect(() => {
    const newNodes: Node[] = [];
    const newEdges: Edge[] = [];

    // 1. Root Node
    newNodes.push({
      id: 'root',
      type: 'input',
      position: { x: 500, y: 0 },
      data: { 
        label: (
          <div className="p-2 font-bold text-lg text-engine-accent text-center">
            {decisionName}
          </div>
        )
      },
      style: {
        background: '#0a0a0c',
        border: '2px solid #00ff88',
        borderRadius: '8px',
        color: '#e5e7eb',
        minWidth: '200px'
      }
    });

    const traverse = (parentNodeId: string, nodeList: OutcomeNode[], level: number, offset: number) => {
      const spacing = isTimelineMode ? { x: 400, y: 150 } : { x: 300, y: 250 };
      
      nodeList.forEach((node, index) => {
        const nodeId = `node-${node.id}`;
        
        let xPos, yPos;
        if (isTimelineMode) {
          xPos = level * spacing.x;
          yPos = offset + (index * spacing.y);
        } else {
          const totalWidth = (nodeList.length - 1) * spacing.x;
          xPos = offset - totalWidth / 2 + (index * spacing.x);
          yPos = level * spacing.y;
        }

        const isOptimal = node.id ? optimalPathIds.includes(node.id) : false;
        
        let borderColor = isOptimal ? '#a855f7' : '#2a2a35';
        if (heatmapMode !== 'none') {
          const val = heatmapMode === 'financial' ? node.financialImpact :
                      heatmapMode === 'mental' ? node.mentalHealthImpact :
                      heatmapMode === 'time' ? node.freeTimeImpact :
                      node.moralImpact;
          borderColor = getHeatmapColor(val);
        }

        const glow = isOptimal ? '0 0 20px rgba(168, 85, 247, 0.4)' : 'none';

        newNodes.push({
          id: nodeId,
          position: { x: xPos, y: yPos },
          data: { 
            label: (
              <div className="p-4 text-center w-full relative group/node">
                <div className="font-bold text-white mb-2">{node.name}</div>
                
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono mb-3">
                   <div className={`flex justify-between border-b border-white/5 pb-1 ${heatmapMode === 'financial' ? 'text-green-400 font-bold' : ''}`}>
                     <span className="text-gray-500">FIN</span>
                     <span className={node.financialImpact >= 0 ? 'text-green-400' : 'text-red-400'}>{node.financialImpact > 0 ? '+':''}{node.financialImpact}</span>
                   </div>
                   <div className={`flex justify-between border-b border-white/5 pb-1 ${heatmapMode === 'mental' ? 'text-purple-400 font-bold' : ''}`}>
                     <span className="text-gray-500">MEN</span>
                     <span className={node.mentalHealthImpact >= 0 ? 'text-green-400' : 'text-red-400'}>{node.mentalHealthImpact > 0 ? '+':''}{node.mentalHealthImpact}</span>
                   </div>
                   <div className={`flex justify-between border-b border-white/5 pb-1 ${heatmapMode === 'time' ? 'text-blue-400 font-bold' : ''}`}>
                     <span className="text-gray-500">TIM</span>
                     <span className={node.freeTimeImpact >= 0 ? 'text-green-400' : 'text-red-400'}>{node.freeTimeImpact > 0 ? '+':''}{node.freeTimeImpact}</span>
                   </div>
                   <div className={`flex justify-between border-b border-white/5 pb-1 ${heatmapMode === 'moral' ? 'text-yellow-400 font-bold' : ''}`}>
                     <span className="text-gray-500">MOR</span>
                     <span className={node.moralImpact >= 0 ? 'text-green-400' : 'text-red-400'}>{node.moralImpact > 0 ? '+':''}{node.moralImpact}</span>
                   </div>
                </div>

                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (node.id) onExpand(node.id);
                  }}
                  disabled={isExpanding}
                  className="mt-2 w-full py-1 bg-engine-accent/5 hover:bg-engine-accent/20 border border-engine-accent/20 hover:border-engine-accent/50 text-[9px] uppercase tracking-widest text-engine-accent rounded transition-all flex items-center justify-center space-x-1 disabled:opacity-50"
                >
                  {isExpanding ? 'Analyzing...' : <><span>Expand Branch</span></>}
                </button>

                {isOptimal && (
                  <div className="absolute -top-2 -right-2 bg-purple-500 text-[8px] px-1.5 py-0.5 rounded-full text-white font-bold uppercase animate-pulse">
                    Optimal Move
                  </div>
                )}
              </div>
            )
          },
          style: {
            background: 'rgba(20, 20, 25, 0.9)',
            border: `2px solid ${borderColor}`,
            borderRadius: '12px',
            color: '#e5e7eb',
            minWidth: '220px',
            boxShadow: glow
          }
        });

        newEdges.push({
          id: `e-${parentNodeId}-${nodeId}`,
          source: parentNodeId,
          target: nodeId,
          animated: isOptimal,
          style: { stroke: isOptimal ? '#a855f7' : '#2a2a35', strokeWidth: isOptimal ? 3 : 1 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: isOptimal ? '#a855f7' : '#2a2a35',
          },
        });

        if (node.children && node.children.length > 0) {
          traverse(nodeId, node.children, level + 1, yPos);
        }
      });
    };

    traverse('root', rootNodes, 1, isTimelineMode ? 0 : 500);

    setNodes(newNodes);
    setEdges(newEdges);
  }, [decisionName, rootNodes, optimalPathIds, isExpanding, onExpand, isTimelineMode, heatmapMode]);

  const onConnect = useCallback((params: Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  return (
    <div className="w-full h-full min-h-[600px] border border-engine-lighter rounded-xl overflow-hidden bg-engine-darkest relative shadow-2xl">
      <div className="absolute top-4 left-4 z-10 flex space-x-2">
        <button 
          onClick={() => setIsTimelineMode(!isTimelineMode)}
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-widest uppercase transition-all border ${
            isTimelineMode 
              ? 'bg-engine-accent text-engine-dark border-engine-accent shadow-[0_0_15px_rgba(0,255,136,0.3)]' 
              : 'bg-engine-dark/80 text-gray-400 border-engine-base hover:text-white'
          }`}
        >
          <Activity className="w-3 h-3" />
          <span>{isTimelineMode ? 'Timeline Mode' : 'Tree Mode'}</span>
        </button>
        <div className="bg-purple-500/20 backdrop-blur-sm border border-purple-500/50 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-widest uppercase text-purple-400">
          Optimal Path Highlight Active
        </div>

        <div className="bg-engine-dark/80 backdrop-blur-sm border border-engine-base p-1 rounded-lg flex space-x-1">
          {(['none', 'financial', 'mental', 'time', 'moral'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setHeatmapMode(mode)}
              className={`px-3 py-1 rounded text-[9px] uppercase tracking-tighter transition-all font-bold ${
                heatmapMode === mode 
                  ? 'bg-engine-accent text-engine-dark' 
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {mode === 'none' ? 'Default' : mode}
            </button>
          ))}
        </div>
      </div>
      
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        attributionPosition="bottom-right"
      >
        <MiniMap 
          nodeColor={(n: any) => n.id === 'root' ? '#00ff88' : (optimalPathIds.some(id => n.id === `node-${id}`) ? '#a855f7' : '#2a2a35')}
          maskColor="rgba(10, 10, 12, 0.7)"
          style={{ backgroundColor: '#141419', border: '1px solid #2a2a35' }}
        />
        <Controls className="bg-engine-dark border-engine-base fill-white" />
        <Background color="#2a2a35" gap={20} size={1} />
      </ReactFlow>
    </div>
  );
};
