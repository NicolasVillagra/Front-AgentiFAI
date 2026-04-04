'use client';

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MarketplaceAgent } from '@/types';
import { getRiskColor, formatAddress } from '@/lib/utils';

interface AgentCardProps {
  agent: MarketplaceAgent;
  onUse?: () => void;
  onViewDetails?: () => void;
}

export default function AgentCard({ agent, onUse, onViewDetails }: AgentCardProps) {
  const riskBadgeClass = getRiskColor(agent.riskLevel);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      whileHover={{ scale: 1.02, y: -4 }}
      className="glass-card p-5 flex flex-col cursor-pointer transition-colors hover:border-zinc-600"
      onClick={onViewDetails}
    >
      {/* Top row: Name + Risk Badge */}
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-agentfi-text text-lg leading-tight truncate">
          {agent.name}
        </h3>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium border capitalize ${riskBadgeClass}`}
        >
          {agent.riskLevel} risk
        </span>
      </div>

      {/* Description */}
      <p className="mt-2 text-sm text-agentfi-text-secondary line-clamp-2 leading-relaxed">
        {agent.description}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        {agent.tags.slice(0, 4).map((tag) => (
          <span
            key={tag}
            className="bg-agentfi-bg text-agentfi-text-muted border border-agentfi-border rounded-md px-2 py-0.5 text-xs"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4 mt-3 text-sm text-agentfi-text-secondary">
        <span>{agent.usageCount.toLocaleString()} uses</span>
        <span className="flex items-center gap-1">
          <Star className="size-3.5 fill-amber-400 text-amber-400" />
          {agent.rating}
        </span>
        <span className="text-zinc-400 font-medium">
          {agent.pricePerUse} SOL/use
        </span>
      </div>

      {/* Bottom row */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-agentfi-border">
        <span className="font-mono text-xs text-agentfi-text-muted">
          {formatAddress(agent.creatorWallet)}
        </span>
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            className="bg-white text-zinc-900 hover:bg-zinc-200 text-sm px-3 py-1.5 rounded-lg h-8"
            onClick={onUse}
          >
            Use Agent
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-agentfi-text-muted hover:text-agentfi-text text-xs h-8"
            onClick={onViewDetails}
          >
            Details
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
