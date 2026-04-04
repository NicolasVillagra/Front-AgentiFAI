'use client';

import { motion } from 'framer-motion';
import { Bot, Plus, Wallet, Pause, Play, LayoutDashboard, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAgentStore } from '@/store/agentStore';
import { getRiskColor, formatAddress } from '@/lib/utils';
import { toast } from 'sonner';
import type { Agent } from '@/types';

const MOCK_MY_AGENTS: Agent[] = [
  {
    id: 'my-agent-1',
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
    id: 'my-agent-2',
    ownerWallet: '7xKpXgVsT9MqR3z8YnJkLpDfWsNtBcRv',
    name: 'DeFi Yield Hunter',
    description: 'Finds best yield farms across Solana DeFi protocols.',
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
    id: 'my-agent-3',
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

interface MyAgentCardProps {
  agent: Agent;
  index: number;
}

function MyAgentCard({ agent, index }: MyAgentCardProps) {
  const { setSelectedAgent } = useAgentStore();
  const riskBadgeClass = getRiskColor(agent.riskLevel);
  const isRunning = agent.status === 'running';

  const handleTogglePause = () => {
    if (isRunning) {
      toast.info(`Pausing ${agent.name}...`);
      setTimeout(() => toast.success(`${agent.name} paused`), 800);
    } else {
      toast.info(`Resuming ${agent.name}...`);
      setTimeout(() => toast.success(`${agent.name} is now running`), 800);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4, delay: index * 0.1, ease: 'easeOut' }}
      whileHover={{ scale: 1.01, y: -2 }}
      className="glass-card p-5 flex flex-col"
    >
      {/* Top row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              agent.status === 'running' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <h3 className="font-semibold text-agentfi-text text-lg truncate">{agent.name}</h3>
        </div>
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

      {/* Stats row */}
      <div className="flex items-center gap-4 mt-3 text-sm text-agentfi-text-secondary">
        <span className="flex items-center gap-1 capitalize">
          <Star className="size-3.5 fill-amber-400 text-amber-400" />
          Running
        </span>
        <span className="font-mono text-xs text-agentfi-text-muted">
          {formatAddress(agent.solanaPublicKey)}
        </span>
      </div>

      {/* Bottom row */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-agentfi-border">
        <span className="text-xs text-agentfi-text-muted capitalize">
          {agent.status === 'running' ? 'Active' : 'Paused'}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleTogglePause}
            className={`text-sm h-8 gap-1.5 ${
              isRunning
                ? 'text-amber-400 hover:text-amber-300 hover:bg-amber-400/10'
                : 'text-emerald-400 hover:text-emerald-300 hover:bg-emerald-400/10'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="size-3.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="size-3.5" />
                Resume
              </>
            )}
          </Button>
          <Button
            size="sm"
            className="bg-purple-600 hover:bg-purple-500 text-white text-sm px-3 py-1.5 rounded-lg h-8 gap-1.5"
            onClick={() => setSelectedAgent(agent.id)}
          >
            <LayoutDashboard className="size-3.5" />
            Dashboard
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

export default function MyAgentsView() {
  const { walletAddress, setCurrentView, setWalletConnected } = useAgentStore();

  // No wallet connected
  if (!walletAddress) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold gradient-text mb-8">My Agents</h1>
        <div className="glass-card p-12 flex flex-col items-center justify-center text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-agentfi-card border border-agentfi-border flex items-center justify-center mb-4">
            <Wallet className="size-8 text-agentfi-text-muted" />
          </div>
          <h3 className="text-lg font-medium text-agentfi-text mb-2">Connect your wallet</h3>
          <p className="text-sm text-agentfi-text-secondary mb-6">
            Connect your wallet to see your agents
          </p>
          <Button
            onClick={() => {
              // Simulate wallet connection
              setWalletConnected('7xKpXgVsT9MqR3z8YnJkLpDfWsNtBcRv', 42.5);
              toast.success('Wallet connected!');
            }}
            className="bg-purple-600 hover:bg-purple-500 text-white gap-2"
          >
            <Wallet className="size-4" />
            Connect Wallet
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold gradient-text">My Agents</h1>
          <span className="px-2.5 py-0.5 rounded-full bg-purple-600/20 text-purple-400 text-sm font-medium border border-purple-600/30">
            {MOCK_MY_AGENTS.length}
          </span>
        </div>
        <Button
          onClick={() => setCurrentView('create')}
          className="bg-purple-600 hover:bg-purple-500 text-white gap-2"
        >
          <Plus className="size-4" />
          Create New Agent
        </Button>
      </div>

      {/* Agent grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_MY_AGENTS.map((agent, index) => (
          <MyAgentCard key={agent.id} agent={agent} index={index} />
        ))}
      </div>
    </div>
  );
}
