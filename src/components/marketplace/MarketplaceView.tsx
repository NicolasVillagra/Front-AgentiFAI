'use client';

import { useAgentStore } from '@/store/agentStore';
import { useMarketplace } from '@/hooks/useMarketplace';
import AgentFilters from './AgentFilters';
import AgentGrid from './AgentGrid';

export default function MarketplaceView() {
  const {
    marketplaceSearch,
    marketplaceCategory,
    marketplaceSort,
    marketplaceVerifiedOnly,
  } = useAgentStore();

  const { agents, isLoading } = useMarketplace({
    search: marketplaceSearch,
    category: marketplaceCategory,
    sort: marketplaceSort,
    verifiedOnly: marketplaceVerifiedOnly,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold gradient-text mb-2">Agent Marketplace</h1>
        <p className="text-agentfi-text-secondary">
          Discover and use AI agents built by the community
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8">
        <AgentFilters />
      </div>

      {/* Results count */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-agentfi-text-muted">
          {isLoading ? 'Loading...' : `${agents.length} agent${agents.length !== 1 ? 's' : ''} found`}
        </p>
      </div>

      {/* Agent grid */}
      <AgentGrid agents={agents} isLoading={isLoading} />
    </div>
  );
}
