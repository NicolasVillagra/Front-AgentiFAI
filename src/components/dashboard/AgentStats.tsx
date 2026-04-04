'use client';

import { motion } from 'framer-motion';
import { Activity, CheckCircle2, Coins, Zap, TrendingUp } from 'lucide-react';

interface AgentStatsProps {
  stats: {
    totalExecutions: number;
    successRate: number;
    totalTokensUsed: number;
    totalSolSpent: number;
  };
}

const statCards = [
  {
    key: 'totalExecutions' as const,
    label: 'Total Executions',
    icon: Activity,
    format: (val: number) => val.toLocaleString(),
    change: '+12%',
    color: 'text-agentfi-cyan',
  },
  {
    key: 'successRate' as const,
    label: 'Success Rate',
    icon: CheckCircle2,
    format: (val: number) => `${val.toFixed(1)}%`,
    change: '+0.3%',
    color: 'text-emerald-400',
  },
  {
    key: 'totalTokensUsed' as const,
    label: 'Tokens Used',
    icon: Coins,
    format: (val: number) => {
      if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
      return val.toLocaleString();
    },
    change: '+8.2%',
    color: 'text-purple-400',
  },
  {
    key: 'totalSolSpent' as const,
    label: 'SOL Spent',
    icon: Zap,
    format: (val: number) => val.toFixed(4),
    change: '+0.0012',
    color: 'text-amber-400',
  },
];

export default function AgentStats({ stats }: AgentStatsProps) {
  return (
    <motion.div
      className="grid grid-cols-2 md:grid-cols-4 gap-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15, ease: 'easeOut' }}
    >
      {statCards.map((card, index) => {
        const Icon = card.icon;
        const value = stats[card.key];
        return (
          <motion.div
            key={card.key}
            className="glass-card p-4"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 + index * 0.05 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon className={`size-4 ${card.color}`} />
              <span className="text-xs text-agentfi-text-secondary uppercase tracking-wider">
                {card.label}
              </span>
            </div>
            <div className="text-2xl font-bold text-agentfi-text">
              {card.format(value)}
            </div>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp className="size-3 text-emerald-400" />
              <span className="text-xs text-emerald-400">{card.change}</span>
              <span className="text-xs text-agentfi-text-muted">today</span>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
