// ============================================================
// AgentFi — Complete Type Definitions
// ============================================================

/** Core status of an AI agent */
export type AgentStatus = 'creating' | 'deploying' | 'running' | 'paused' | 'failed';

/** Risk level for agent operations */
export type RiskLevel = 'low' | 'medium' | 'high';

/** Execution status for a single run */
export type ExecutionStatus = 'running' | 'success' | 'failed';

/** Creation pipeline step */
export type CreationStepName = 'guardian' | 'designer' | 'tester' | 'deployer';

/** Status within a creation step */
export type StepStatus = 'pending' | 'running' | 'complete' | 'failed';

// -----------------------------------------------------------
// Agent
// -----------------------------------------------------------
export interface Agent {
  id: string;
  ownerWallet: string;
  name: string;
  description: string;
  personality: string;
  schedule: string;
  status: AgentStatus;
  solanaPublicKey: string;
  nftMintAddress: string | null;
  riskLevel: RiskLevel;
  createdAt: string;
  updatedAt: string;
}

// -----------------------------------------------------------
// Agent Tool
// -----------------------------------------------------------
export interface AgentTool {
  id: string;
  agentId: string;
  name: string;
  description: string;
  tested: boolean;
}

// -----------------------------------------------------------
// Execution Log
// -----------------------------------------------------------
export interface ActionTaken {
  tool: string;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  timestamp: string;
}

export interface ExecutionLog {
  id: string;
  agentId: string;
  startedAt: string;
  finishedAt: string | null;
  status: ExecutionStatus;
  actionsTaken: ActionTaken[];
  resultSummary: string | null;
  error: string | null;
  tokensUsed: number | null;
}

// -----------------------------------------------------------
// Creation Step (WebSocket streaming)
// -----------------------------------------------------------
export interface CreationStep {
  step: CreationStepName;
  status: StepStatus;
  message: string;
  data: Record<string, unknown> | null;
}

// -----------------------------------------------------------
// Marketplace Agent (extends Agent)
// -----------------------------------------------------------
export interface MarketplaceAgent extends Agent {
  usageCount: number;
  rating: number;
  pricePerUse: number;
  creatorWallet: string;
  tags: string[];
  category: string;
}

// -----------------------------------------------------------
// Chat
// -----------------------------------------------------------
export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  toolsUsed?: string[];
  timestamp: string;
}

// -----------------------------------------------------------
// Navigation (client-side routing)
// -----------------------------------------------------------
export type AppView = 'landing' | 'create' | 'dashboard' | 'marketplace' | 'my-agents' | 'docs' | 'settings' | 'escrow' | 'execution-detail' | 'playground' | 'profile' | 'transactions';

// -----------------------------------------------------------
// WebSocket Messages
// -----------------------------------------------------------
export interface WSCreationMessage {
  type: 'step_update' | 'creation_complete' | 'creation_failed' | 'tool_generated';
  step?: CreationStep;
  agent?: Agent;
  tools?: AgentTool[];
  error?: string;
}

export interface WSDashboardMessage {
  type: 'log_update' | 'agent_update' | 'status_change' | 'heartbeat';
  log?: ExecutionLog;
  agent?: Agent;
  nextRunIn?: number;
}

export interface WSChatMessage {
  type: 'agent_response' | 'typing';
  content?: string;
  toolsUsed?: string[];
  messageId?: string;
}

// -----------------------------------------------------------
// API Request / Response types
// -----------------------------------------------------------
export interface CreateAgentRequest {
  prompt: string;
  userWallet: string;
}

export interface CreateAgentResponse {
  agentId: string;
  agent: Agent;
}

export interface MarketplaceFilters {
  search?: string;
  category?: string;
  sort?: string;
  verifiedOnly?: boolean;
}

export interface AgentStats {
  totalExecutions: number;
  successRate: number;
  totalTokensUsed: number;
  totalSolSpent: number;
}

// -----------------------------------------------------------
// Wallet (mock for sandbox)
// -----------------------------------------------------------
export interface WalletInfo {
  publicKey: string;
  balance: number;
  connected: boolean;
}
