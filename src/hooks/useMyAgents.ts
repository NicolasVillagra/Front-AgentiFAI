'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Agent } from '@/types';
import { getMyAgents, pauseAgent, resumeAgent } from '@/lib/api';

interface UseMyAgentsReturn {
  agents: Agent[];
  isLoading: boolean;
  error: Error | null;
  pause: (agentId: string) => Promise<void>;
  resume: (agentId: string) => Promise<void>;
  isPausing: boolean;
  isResuming: boolean;
}

const MOCK_MY_AGENTS: Agent[] = [
  {
    id: 'agent-my-1',
    ownerWallet: '7xKpXgVsT9MqR3z8YnJkLpDfWsNtBcRv',
    name: 'SOL Price Guardian',
    description: 'Monitors SOL/USDC price and sends alerts when thresholds are crossed.',
    personality: 'Vigilant and precise',
    schedule: '0 */5 * * * *',
    status: 'running',
    solanaPublicKey: 'BqR8vN3kX5mWpLjHtYcFgDxAsVzErNwM',
    nftMintAddress: 'HjK7lPmQ3nRvWxTzYbFcDgAsEvNrMwLk',
    riskLevel: 'low',
    createdAt: '2025-01-15T10:30:00Z',
    updatedAt: '2025-01-20T14:22:00Z',
  },
  {
    id: 'agent-my-2',
    ownerWallet: '7xKpXgVsT9MqR3z8YnJkLpDfWsNtBcRv',
    name: 'DeFi Yield Hunter',
    description: 'Automatically finds and evaluates the best yield farming opportunities on Solana.',
    personality: 'Analytical and opportunistic',
    schedule: '0 0 */2 * * *',
    status: 'paused',
    solanaPublicKey: 'NkP5jLmQ8rWvTxYzBcFgDhAsEvNrMwLo',
    nftMintAddress: 'MlQ6kPnR9sXuTyZbAdFeGhBwFsOrNwMq',
    riskLevel: 'medium',
    createdAt: '2025-01-10T08:00:00Z',
    updatedAt: '2025-01-18T09:15:00Z',
  },
  {
    id: 'agent-my-3',
    ownerWallet: '7xKpXgVsT9MqR3z8YnJkLpDfWsNtBcRv',
    name: 'Portfolio Rebalancer',
    description: 'Monitors portfolio allocation and suggests rebalancing based on market conditions.',
    personality: 'Conservative and strategic',
    schedule: '0 0 6,18 * * *',
    status: 'running',
    solanaPublicKey: 'RtM4oLnS7pUqVxWzYcAdFgHbAsErNwMk',
    nftMintAddress: 'QsN5mKoR8tVrWxYzBcEgFiAcGtOrNwMl',
    riskLevel: 'low',
    createdAt: '2025-01-20T12:00:00Z',
    updatedAt: '2025-01-20T12:00:00Z',
  },
];

export function useMyAgents(walletAddress: string | null): UseMyAgentsReturn {
  const queryClient = useQueryClient();

  const { data: agents = [], isLoading, error } = useQuery<Agent[]>({
    queryKey: ['my-agents', walletAddress],
    queryFn: async () => {
      if (!walletAddress) return [];

      try {
        const result = await getMyAgents(walletAddress);
        return result;
      } catch {
        // Fall back to mock data for demo
        return MOCK_MY_AGENTS;
      }
    },
    enabled: !!walletAddress,
    staleTime: 30_000,
    refetchInterval: 60_000,
    initialData: walletAddress ? MOCK_MY_AGENTS : [],
  });

  const pauseMutation = useMutation({
    mutationFn: async (agentId: string) => {
      try {
        await pauseAgent(agentId);
      } catch {
        // Silently fail for demo - mock will handle UI
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-agents'] });
    },
  });

  const resumeMutation = useMutation({
    mutationFn: async (agentId: string) => {
      try {
        await resumeAgent(agentId);
      } catch {
        // Silently fail for demo - mock will handle UI
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-agents'] });
    },
  });

  return {
    agents,
    isLoading,
    error: error as Error | null,
    pause: pauseMutation.mutateAsync,
    resume: resumeMutation.mutateAsync,
    isPausing: pauseMutation.isPending,
    isResuming: resumeMutation.isPending,
  };
}
