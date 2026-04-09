'use client';

import { Bot } from 'lucide-react';
import AgentCard from './AgentCard';
import type { MarketplaceAgent } from '@/types';
import { toast } from 'sonner';
import { useAgentStore } from '@/store/agentStore';

interface AgentGridProps {
  agents: MarketplaceAgent[];
  isLoading: boolean;
}

function SkeletonCard() {
  return (
    <div className="shimmer rounded-2xl h-64" />
  );
}

export default function AgentGrid({ agents, isLoading }: AgentGridProps) {
  // Loading state
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  // Empty state
  if (agents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-agentfi-card border border-agentfi-border flex items-center justify-center mb-4">
          <Bot className="size-8 text-agentfi-text-muted" />
        </div>
        <h3 className="text-lg font-medium text-agentfi-text mb-1">No agents found</h3>
        <p className="text-sm text-agentfi-text-secondary">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {agents.map((agent, index) => (
        <AgentCard
          key={agent.id}
          agent={agent}
          onUse={() => {
            toast(`Payment of ${agent.pricePerUse} SOL confirmed!`);
            toast.success('Agent activated!');
          }}
          onViewDetails={() => {
            useAgentStore.getState().setSelectedPublicAgent(agent.id);
          }}
        />
      ))}
    </div>
  );
}
