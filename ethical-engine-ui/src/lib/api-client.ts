const API_BASE = (import.meta.env.VITE_API_URL as string) || 'http://localhost:8080/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export interface ValueProfile {
  financialWeight: number;
  mentalHealthWeight: number;
  freeTimeWeight: number;
  moralWeight: number;
}

export interface MoveInfo {
  id: number;
  name: string;
  score: number;
  path: string[];
}

export interface OutcomeNode {
  id?: number;
  name: string;
  description?: string;
  financialImpact: number;
  mentalHealthImpact: number;
  freeTimeImpact: number;
  moralImpact: number;
  children?: OutcomeNode[];
}

export interface EvaluationResult {
  totalScore: number;
  bestMoveName: string;
  moves: MoveInfo[];
  optimalPath: OutcomeNode[];
}

export interface SimulationResult {
  meanScore: number;
  standardDeviation: number;
  confidenceIntervalUpper: number;
  confidenceIntervalLower: number;
  distribution: number[];
  riskMetrics: Record<string, number>;
}

export const api = {
  // Create a new decision tree block
  createDecision: async (name: string, description: string) => {
    const res = await fetch(`${API_BASE}/decisions`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, description })
    });
    return res.json();
  },

  listDecisions: async () => {
    const res = await fetch(`${API_BASE}/decisions`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch decisions');
    return res.json();
  },

  getDecision: async (id: number) => {
    const res = await fetch(`${API_BASE}/decisions/${id}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch decision');
    return res.json();
  },

  expandNode: async (nodeId: number) => {
    const res = await fetch(`${API_BASE}/ai/nodes/${nodeId}/expand`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to expand node');
    return res.json();
  },

  // Set the specific weights for the engine to evaluate
  setProfile: async (decisionId: number, profile: ValueProfile) => {
    const res = await fetch(`${API_BASE}/decisions/${decisionId}/profile`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(profile)
    });
    return res.json();
  },

  // Add branches (moves) to the tree
  addNode: async (decisionId: number, node: OutcomeNode, parentId?: number) => {
    const url = parentId 
      ? `${API_BASE}/decisions/${decisionId}/nodes?parentId=${parentId}`
      : `${API_BASE}/decisions/${decisionId}/nodes`;
      
    const res = await fetch(url, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(node)
    });
    return res.json();
  },

  // Trigger the engine math
  evaluate: async (decisionId: number) => {
     const res = await fetch(`${API_BASE}/decisions/${decisionId}/evaluate`, {
       headers: getAuthHeaders()
     });
     return res.json();
  },

  generateAI: async (topic: string) => {
    const res = await fetch(`${API_BASE}/ai/generate?topic=${encodeURIComponent(topic)}`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('AI generation failed');
    return res.json();
  },

  login: async (payload: any) => {
    const res = await fetch(`${API_BASE}/auth/authenticate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Authentication failed');
    return res.json();
  },

  register: async (payload: any) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Registration failed');
    return res.json();
  },
  
  generateNarrative: async (decisionId: number, nodeIds: number[]) => {
    const res = await fetch(`${API_BASE}/narrative/${decisionId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ nodeIds })
    });
    if (!res.ok) throw new Error('Narrative generation failed');
    return res.json();
  },

  listPersonas: async () => {
    const res = await fetch(`${API_BASE}/personas`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch personas');
    return res.json();
  },

  toggleSharing: async (id: number, isPublic: boolean) => {
    const res = await fetch(`${API_BASE}/export/${id}/share`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ isPublic })
    });
    if (!res.ok) throw new Error('Sharing toggle failed');
    return res.json();
  },

  getDossier: async (id: number) => {
    const res = await fetch(`${API_BASE}/export/${id}/dossier`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Dossier generation failed');
    return res.json();
  },

  runSimulation: async (decisionId: number, pathNodeIds: number[]) => {
    const res = await fetch(`${API_BASE}/simulations/${decisionId}/run`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(pathNodeIds)
    });
    if (!res.ok) throw new Error('Simulation failed');
    return res.json();
  },

  saveSnapshot: async (id: number, data: any) => {
    const res = await fetch(`${API_BASE}/snapshots/${id}/save`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Snapshot save failed');
    return res.json();
  },

  listSnapshots: async (id: number) => {
    const res = await fetch(`${API_BASE}/snapshots/${id}/all`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch snapshots');
    return res.json();
  },

  getConsensus: async (id: number) => {
    const res = await fetch(`${API_BASE}/snapshots/${id}/consensus`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Consensus calculation failed');
    return res.json();
  },

  getSensitivity: async (id: number) => {
    const res = await fetch(`${API_BASE}/scenario/${id}/sensitivity`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Sensitivity analysis failed');
    return res.json();
  },

  getAuditHistory: async (id: number) => {
    const res = await fetch(`${API_BASE}/audit/${id}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Audit history retrieval failed');
    return res.json();
  }
};
