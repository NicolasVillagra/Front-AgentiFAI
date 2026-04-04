'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Agent } from '@/types';
import { toast } from 'sonner';
import AgentHeader from './AgentHeader';
import LiveLog from './LiveLog';
import AgentStats from './AgentStats';
import AgentChat from './AgentChat';
import SolanaIdentity from './SolanaIdentity';

// -----------------------------------------------------------
// Mock agent data for demo
// -----------------------------------------------------------
const MOCK_AGENTS: Record<string, Agent> = {
  agent_demo_001: {
    id: 'agent_demo_001',
    ownerWallet: '7xKpXgVsT9MqR3z8YnJkLpDfWsNtBcRv',
    name: 'SOL Price Guardian',
    description: 'Monitors SOL/USDC price in real-time. Alerts when thresholds are crossed and provides market analysis.',
    personality: 'Vigilant and analytical',
    schedule: '*/30 * * * * *',
    status: 'running',
    solanaPublicKey: 'DRpbCBMxVnDK7maPMoGQfFiB4P4cByAHpLMkP1g8vAJw',
    nftMintAddress: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHeHBZwh',
    riskLevel: 'low',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date().toISOString(),
  },
};

function getMockAgent(id: string): Agent {
  if (MOCK_AGENTS[id]) return MOCK_AGENTS[id];
  // Generate a mock agent for any ID
  return {
    id,
    ownerWallet: '7xKpXgVsT9MqR3z8YnJkLpDfWsNtBcRv',
    name: 'Custom Agent',
    description: 'A custom AI agent created for your specific needs.',
    personality: 'Professional and efficient',
    schedule: '0 */5 * * * *',
    status: 'running',
    solanaPublicKey: 'DRpbCBMxVnDK7maPMoGQfFiB4P4cByAHpLMkP1g8vAJw',
    nftMintAddress: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHeHBZwh',
    riskLevel: 'low',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// -----------------------------------------------------------
// DashboardView component
// -----------------------------------------------------------
export function DashboardView({ agentId }: { agentId: string }) {
  const [agent, setAgent] = useState<Agent>(() => getMockAgent(agentId));
  const [stats, setStats] = useState({
    totalExecutions: 1247,
    successRate: 98.4,
    totalTokensUsed: 45200,
    totalSolSpent: 0.0032,
  });

  const handlePause = useCallback(() => {
    setAgent((prev) => ({ ...prev, status: 'paused' as const }));
    toast.info('Agent paused');
  }, []);

  const handleResume = useCallback(() => {
    setAgent((prev) => ({ ...prev, status: 'running' as const }));
    toast.success('Agent resumed');
  }, []);

  const handleDelete = useCallback(() => {
    toast.success('Agent deleted (demo)');
    // Navigate back to my agents would happen here
    window.history.back();
  }, []);

  // Simulate stats updates
  useEffect(() => {
    const interval = setInterval(() => {
      if (agent.status === 'running') {
        setStats((prev) => ({
          totalExecutions: prev.totalExecutions + 1,
          successRate: Math.min(100, prev.successRate + (Math.random() > 0.9 ? 0.1 : 0)),
          totalTokensUsed: prev.totalTokensUsed + Math.floor(Math.random() * 500),
          totalSolSpent: prev.totalSolSpent + Math.random() * 0.0001,
        }));
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [agent.status]);

  const isRunning = agent.status === 'running';

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Agent Header */}
        <AgentHeader
          agent={agent}
          onPause={handlePause}
          onResume={handleResume}
          onDelete={handleDelete}
        />

        {/* Stats Row */}
        <AgentStats stats={stats} />

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Live Log (spans 2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <LiveLog agentId={agentId} isRunning={isRunning} />
          </div>

          {/* Right: Sidebar */}
          <div className="space-y-6">
            <SolanaIdentity agent={agent} />
            <AgentChat agentId={agentId} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardView;
