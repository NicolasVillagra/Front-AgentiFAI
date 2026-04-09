// ============================================================
// AgentFi — Zustand Global Store
// ============================================================
import { create } from 'zustand';
import type { AppView } from '@/types';

interface AgentStore {
  // Navigation
  currentView: AppView;
  setCurrentView: (view: AppView) => void;

  // Agent selection
  selectedAgentId: string | null;
  setSelectedAgent: (agentId: string) => void;
  clearSelection: () => void;

  // Execution detail
  selectedExecutionId: string | null;
  setSelectedExecution: (executionId: string) => void;

  // Agent public view
  selectedPublicAgentId: string | null;
  setSelectedPublicAgent: (agentId: string) => void;

  // Agent creation
  creationPrompt: string;
  setCreationPrompt: (prompt: string) => void;
  clearCreationPrompt: () => void;

  // Wallet
  walletAddress: string | null;
  walletBalance: number;
  setWalletConnected: (address: string, balance: number) => void;
  setWalletDisconnected: () => void;
  setWalletBalance: (balance: number) => void;

  // Marketplace filters
  marketplaceSearch: string;
  setMarketplaceSearch: (search: string) => void;
  marketplaceCategory: string;
  setMarketplaceCategory: (category: string) => void;
  marketplaceSort: string;
  setMarketplaceSort: (sort: string) => void;
  marketplaceVerifiedOnly: boolean;
  setMarketplaceVerifiedOnly: (verified: boolean) => void;
}

export const useAgentStore = create<AgentStore>((set) => ({
  // Navigation
  currentView: 'landing',
  setCurrentView: (view) => set({ currentView: view }),

  // Agent selection
  selectedAgentId: null,
  setSelectedAgent: (agentId) => set({ selectedAgentId: agentId, currentView: 'dashboard' }),
  clearSelection: () => set({ selectedAgentId: null }),

  // Execution detail
  selectedExecutionId: null,
  setSelectedExecution: (executionId) => set({ selectedExecutionId: executionId, currentView: 'execution-detail' }),

  // Agent public view
  selectedPublicAgentId: null,
  setSelectedPublicAgent: (agentId) => set({ selectedPublicAgentId: agentId, currentView: 'agent-public' }),

  // Agent creation
  creationPrompt: '',
  setCreationPrompt: (prompt) => set({ creationPrompt: prompt }),
  clearCreationPrompt: () => set({ creationPrompt: '' }),

  // Wallet
  walletAddress: null,
  walletBalance: 0,
  setWalletConnected: (address, balance) =>
    set({ walletAddress: address, walletBalance: balance }),
  setWalletDisconnected: () => set({ walletAddress: null, walletBalance: 0 }),
  setWalletBalance: (balance) => set({ walletBalance: balance }),

  // Marketplace filters
  marketplaceSearch: '',
  setMarketplaceSearch: (search) => set({ marketplaceSearch: search }),
  marketplaceCategory: 'all',
  setMarketplaceCategory: (category) => set({ marketplaceCategory: category }),
  marketplaceSort: 'most_used',
  setMarketplaceSort: (sort) => set({ marketplaceSort: sort }),
  marketplaceVerifiedOnly: false,
  setMarketplaceVerifiedOnly: (verified) => set({ marketplaceVerifiedOnly: verified }),
}));
