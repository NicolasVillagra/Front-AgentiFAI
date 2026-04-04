// ============================================================
// AgentFi — HTTP API Client
// ============================================================
import type {
  Agent,
  CreateAgentRequest,
  CreateAgentResponse,
  ExecutionLog,
  MarketplaceAgent,
  MarketplaceFilters,
  AgentStats,
  ChatMessage,
} from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

// -----------------------------------------------------------
// Agent CRUD
// -----------------------------------------------------------
export async function createAgent(
  data: CreateAgentRequest
): Promise<CreateAgentResponse> {
  return request<CreateAgentResponse>('/api/agents/create', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getAgent(agentId: string): Promise<Agent> {
  return request<Agent>(`/api/agents/${agentId}`);
}

export async function getMyAgents(walletAddress: string): Promise<Agent[]> {
  return request<Agent[]>(`/api/agents/my?wallet=${walletAddress}`);
}

export async function pauseAgent(agentId: string): Promise<void> {
  await request(`/api/agents/${agentId}/pause`, { method: 'POST' });
}

export async function resumeAgent(agentId: string): Promise<void> {
  await request(`/api/agents/${agentId}/resume`, { method: 'POST' });
}

export async function deleteAgent(agentId: string): Promise<void> {
  await request(`/api/agents/${agentId}`, { method: 'DELETE' });
}

// -----------------------------------------------------------
// Agent Logs
// -----------------------------------------------------------
export async function getAgentLogs(agentId: string): Promise<ExecutionLog[]> {
  return request<ExecutionLog[]>(`/api/agents/${agentId}/logs`);
}

export async function getAgentStats(agentId: string): Promise<AgentStats> {
  return request<AgentStats>(`/api/agents/${agentId}/stats`);
}

// -----------------------------------------------------------
// Chat
// -----------------------------------------------------------
export async function sendChatMessage(
  agentId: string,
  message: string,
  userWallet: string
): Promise<{ response: string; toolsUsed: string[]; messageId: string }> {
  return request(`/api/agents/${agentId}/chat`, {
    method: 'POST',
    body: JSON.stringify({ message, userWallet }),
  });
}

export async function getChatHistory(agentId: string): Promise<ChatMessage[]> {
  return request<ChatMessage[]>(`/api/agents/${agentId}/chat/history`);
}

// -----------------------------------------------------------
// Marketplace
// -----------------------------------------------------------
export async function getMarketplace(
  filters: MarketplaceFilters
): Promise<MarketplaceAgent[]> {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.category && filters.category !== 'all') params.set('category', filters.category);
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.verifiedOnly) params.set('verified', 'true');
  return request<MarketplaceAgent[]>(`/api/marketplace?${params.toString()}`);
}

export async function useMarketplaceAgent(
  agentId: string,
  userWallet: string
): Promise<void> {
  await request('/api/marketplace/use', {
    method: 'POST',
    body: JSON.stringify({ agentId, userWallet }),
  });
}
