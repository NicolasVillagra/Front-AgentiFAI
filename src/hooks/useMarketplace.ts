'use client';

import { useQuery } from '@tanstack/react-query';
import type { MarketplaceAgent, MarketplaceFilters } from '@/types';
import { getMarketplace } from '@/lib/api';

interface UseMarketplaceReturn {
  agents: MarketplaceAgent[];
  isLoading: boolean;
  error: Error | null;
}

const MOCK_MARKETPLACE_AGENTS: MarketplaceAgent[] = [
  {
    id: 'mkt-1',
    ownerWallet: '9vKpXhWtU4NoR7yAmLkQdGsNtBcReVw',
    name: 'SOL Price Guardian',
    description: 'Monitors SOL/USDC price in real-time and alerts when thresholds are crossed. Uses multiple DEX sources for accurate pricing.',
    personality: 'Vigilant and precise',
    schedule: '0 */5 * * * *',
    status: 'running',
    solanaPublicKey: 'AbCdEf1234567890GhIjKlMnOpQrStUvWxYz',
    nftMintAddress: 'XyZaBc1234567890DeFgHiJkLmNoPqRsTuVw',
    riskLevel: 'low',
    createdAt: '2024-12-01T00:00:00Z',
    updatedAt: '2025-01-20T00:00:00Z',
    usageCount: 2847,
    rating: 4.8,
    pricePerUse: 0.01,
    creatorWallet: 'AbCd1234567890EfGhIjKlMnOpQrStUvWx',
    tags: ['trading', 'solana', 'price'],
    category: 'trading',
  },
  {
    id: 'mkt-2',
    ownerWallet: '9vKpXhWtU4NoR7yAmLkQdGsNtBcReVw',
    name: 'Token Researcher',
    description: 'Deep analysis of trending tokens including contract verification, team background checks, and on-chain metrics.',
    personality: 'Analytical and thorough',
    schedule: '0 0 * * * *',
    status: 'running',
    solanaPublicKey: 'BcDeFg2345678901HiJkLmNoPqRsTuVwXyZ',
    nftMintAddress: 'YzAbCd2345678901EfGhIjKlMnOpQrStUvW',
    riskLevel: 'medium',
    createdAt: '2024-11-15T00:00:00Z',
    updatedAt: '2025-01-19T00:00:00Z',
    usageCount: 1923,
    rating: 4.6,
    pricePerUse: 0.02,
    creatorWallet: 'BcDe2345678901FgHiJkLmNoPqRsTuVwXy',
    tags: ['research', 'defi', 'analysis'],
    category: 'research',
  },
  {
    id: 'mkt-3',
    ownerWallet: '3mKpYhXtU8NoR7yBmLkQdGsAtBcReVw',
    name: 'Wallet Watchdog',
    description: 'Monitors wallet for suspicious activity, unauthorized transactions, and potential security threats in real-time.',
    personality: 'Protective and alert',
    schedule: '0 */10 * * * *',
    status: 'running',
    solanaPublicKey: 'CdEfGh3456789012IjKlMnOpQrRsTuVwXyZ',
    nftMintAddress: 'ZaBcDe3456789012FgHiJkLmNoPqQrStUvW',
    riskLevel: 'low',
    createdAt: '2024-10-20T00:00:00Z',
    updatedAt: '2025-01-20T00:00:00Z',
    usageCount: 3401,
    rating: 4.9,
    pricePerUse: 0.005,
    creatorWallet: 'CdEf3456789012GhIjKlMnOpQrRsTuVwXy',
    tags: ['monitoring', 'security', 'wallet'],
    category: 'monitoring',
  },
  {
    id: 'mkt-4',
    ownerWallet: '5nLpYhXtU2NoR7yCmLkQdGsHtBcReVw',
    name: 'DeFi Yield Hunter',
    description: 'Automatically finds the best yield farming opportunities across Solana DEXes and lending protocols.',
    personality: 'Opportunistic and data-driven',
    schedule: '0 0 */2 * * *',
    status: 'running',
    solanaPublicKey: 'DeFgHi4567890123JkLmNoPqRsStUvWxYzA',
    nftMintAddress: 'AbCdEf4567890123GhIjKlMnOpQqRsTuVwX',
    riskLevel: 'high',
    createdAt: '2024-12-10T00:00:00Z',
    updatedAt: '2025-01-18T00:00:00Z',
    usageCount: 892,
    rating: 4.3,
    pricePerUse: 0.03,
    creatorWallet: 'DeFg4567890123HiJkLmNoPqRsStUvWxYz',
    tags: ['defi', 'trading', 'yield'],
    category: 'trading',
  },
  {
    id: 'mkt-5',
    ownerWallet: '7rMpZhXtU6NoR7yDmLkQdGsItBcReVw',
    name: 'NFT Floor Tracker',
    description: 'Tracks NFT collection floor prices across all major marketplaces and sends alerts on significant movements.',
    personality: 'Observant and informative',
    schedule: '0 */3 * * * *',
    status: 'running',
    solanaPublicKey: 'EfGhIj5678901234KlMnOpQrStTuVwXyZaB',
    nftMintAddress: 'BcDeFg5678901234HiJkLmNoPqRsStUvWxY',
    riskLevel: 'low',
    createdAt: '2024-11-01T00:00:00Z',
    updatedAt: '2025-01-20T00:00:00Z',
    usageCount: 1567,
    rating: 4.5,
    pricePerUse: 0.01,
    creatorWallet: 'EfGh5678901234IjKlMnOpQrStTuVwXyZa',
    tags: ['nft', 'monitoring', 'floor'],
    category: 'monitoring',
  },
  {
    id: 'mkt-6',
    ownerWallet: '1sNpAhXtU0NoR7yEmLkQdGsJtBcReVw',
    name: 'Airdrop Alert Bot',
    description: 'Monitors for upcoming airdrops, qualifying criteria, and claim deadlines. Never miss an airdrop again.',
    personality: 'Helpful and timely',
    schedule: '0 0 * * * *',
    status: 'running',
    solanaPublicKey: 'FgHiJk6789012345LmNoPqRsTuUvWxYzAbC',
    nftMintAddress: 'CdEfGh6789012345IjKlMnOpQrStTuVwXyZ',
    riskLevel: 'low',
    createdAt: '2024-09-15T00:00:00Z',
    updatedAt: '2025-01-20T00:00:00Z',
    usageCount: 4521,
    rating: 4.7,
    pricePerUse: 0.005,
    creatorWallet: 'FgHi6789012345JkLmNoPqRsTuUvWxYzAb',
    tags: ['alerts', 'airdrop', 'rewards'],
    category: 'alerts',
  },
  {
    id: 'mkt-7',
    ownerWallet: '4qOpBhXtU9NoR7yFmLkQdGsKtBcReVw',
    name: 'MEV Shield',
    description: 'Protects against MEV attacks by monitoring mempool for sandwich attacks and providing transaction shielding.',
    personality: 'Defensive and reliable',
    schedule: '0 * * * * *',
    status: 'running',
    solanaPublicKey: 'GhIjKl7890123456MnOpQrRsTuVvWxYzAbD',
    nftMintAddress: 'DeFgHi7890123456JkLmNoPqRsTuUvWxYzA',
    riskLevel: 'high',
    createdAt: '2024-12-20T00:00:00Z',
    updatedAt: '2025-01-19T00:00:00Z',
    usageCount: 734,
    rating: 4.2,
    pricePerUse: 0.05,
    creatorWallet: 'GhIj7890123456KlMnOpQrRsTuVvWxYzAbD',
    tags: ['security', 'trading', 'mev'],
    category: 'alerts',
  },
  {
    id: 'mkt-8',
    ownerWallet: '2tRqCiXtU7NoR7yGmLkQdGsLtBcReVw',
    name: 'Portfolio Analyzer',
    description: 'Comprehensive portfolio analysis with P&L tracking, risk metrics, and rebalancing suggestions.',
    personality: 'Strategic and methodical',
    schedule: '0 0 */6 * * *',
    status: 'running',
    solanaPublicKey: 'HiJkLm8901234567NoPqRsStUvWwXyZaBcE',
    nftMintAddress: 'EfGhIj8901234567KlMnOpQrRsTuUvWxYzB',
    riskLevel: 'low',
    createdAt: '2024-10-05T00:00:00Z',
    updatedAt: '2025-01-20T00:00:00Z',
    usageCount: 2189,
    rating: 4.8,
    pricePerUse: 0.015,
    creatorWallet: 'HiJk8901234567LmNoPqRsStUvWwXyZaBcE',
    tags: ['research', 'portfolio', 'analytics'],
    category: 'research',
  },
];

export function useMarketplace(filters: MarketplaceFilters): UseMarketplaceReturn {
  const { data: agents = [], isLoading, error } = useQuery<MarketplaceAgent[]>({
    queryKey: ['marketplace', filters],
    queryFn: async () => {
      try {
        const result = await getMarketplace(filters);
        return result;
      } catch {
        // Fall back to mock data for demo
        return applyLocalFilters(MOCK_MARKETPLACE_AGENTS, filters);
      }
    },
    // Since we're using mock data, also apply client-side filtering
    select: (data) => (data.length === 0 ? applyLocalFilters(MOCK_MARKETPLACE_AGENTS, filters) : data),
    staleTime: 30_000,
    initialData: applyLocalFilters(MOCK_MARKETPLACE_AGENTS, filters),
  });

  return {
    agents,
    isLoading,
    error: error as Error | null,
  };
}

function applyLocalFilters(agents: MarketplaceAgent[], filters: MarketplaceFilters): MarketplaceAgent[] {
  let result = [...agents];

  // Filter by search
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    result = result.filter(
      (agent) =>
        agent.name.toLowerCase().includes(searchLower) ||
        agent.description.toLowerCase().includes(searchLower) ||
        agent.tags.some((tag) => tag.toLowerCase().includes(searchLower))
    );
  }

  // Filter by category
  if (filters.category && filters.category !== 'all') {
    result = result.filter(
      (agent) => agent.category === filters.category || agent.tags.includes(filters.category!)
    );
  }

  // Filter by verified only (mock: all agents are "verified")
  if (filters.verifiedOnly) {
    result = result.filter(() => true); // All mock agents are verified
  }

  // Sort
  switch (filters.sort) {
    case 'most_used':
      result.sort((a, b) => b.usageCount - a.usageCount);
      break;
    case 'highest_rated':
      result.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'lowest_price':
      result.sort((a, b) => a.pricePerUse - b.pricePerUse);
      break;
    default:
      result.sort((a, b) => b.usageCount - a.usageCount);
  }

  return result;
}
