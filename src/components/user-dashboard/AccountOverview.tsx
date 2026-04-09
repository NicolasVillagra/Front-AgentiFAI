'use client';

import { motion } from 'framer-motion';
import {
  Bot,
  Activity,
  Coins,
  ArrowRightLeft,
  Plus,
  CreditCard,
  BookOpen,
  Zap,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

// -----------------------------------------------------------
// Animation variants
// -----------------------------------------------------------
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

// -----------------------------------------------------------
// Stats data
// -----------------------------------------------------------
const stats = [
  {
    label: 'Active Agents',
    value: '5',
    icon: <Bot className="h-4 w-4" />,
    color: 'text-emerald-400',
  },
  {
    label: 'Total Executions',
    value: '1,247',
    icon: <Activity className="h-4 w-4" />,
    color: 'text-zinc-300',
  },
  {
    label: 'Credits',
    value: '9,833',
    icon: <Coins className="h-4 w-4" />,
    color: 'text-amber-400',
  },
  {
    label: 'API Calls',
    value: '28.4K',
    icon: <ArrowRightLeft className="h-4 w-4" />,
    color: 'text-zinc-300',
  },
];

// -----------------------------------------------------------
// Recent activity data
// -----------------------------------------------------------
const recentActivity = [
  {
    id: 1,
    title: 'SOL Price Guardian executed',
    description: 'Completed in 2.3s — price stable at $142.50',
    time: '5m ago',
    icon: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
    iconBg: 'bg-emerald-400/10',
  },
  {
    id: 2,
    title: 'Payment failed for top-up',
    description: 'Card ending in 4242 was declined',
    time: '1h ago',
    icon: <XCircle className="h-4 w-4 text-red-400" />,
    iconBg: 'bg-red-400/10',
  },
  {
    id: 3,
    title: 'New API key created',
    description: 'Production key "Staging Deploy" added',
    time: '2h ago',
    icon: <Zap className="h-4 w-4 text-amber-400" />,
    iconBg: 'bg-amber-400/10',
  },
  {
    id: 4,
    title: 'Agent "DeFi Scout" paused',
    description: 'Paused by user via dashboard controls',
    time: '5h ago',
    icon: <Clock className="h-4 w-4 text-zinc-400" />,
    iconBg: 'bg-zinc-400/10',
  },
  {
    id: 5,
    title: 'Daily limit warning',
    description: 'You have used 80% of your daily LLM token budget',
    time: '8h ago',
    icon: <AlertTriangle className="h-4 w-4 text-amber-400" />,
    iconBg: 'bg-amber-400/10',
  },
];

// -----------------------------------------------------------
// Component
// -----------------------------------------------------------
export function AccountOverview() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Welcome card */}
      <motion.div variants={item} className="glass-card p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-zinc-700 flex items-center justify-center text-lg font-semibold text-agentfi-text shrink-0">
            AJ
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-semibold text-agentfi-text">
                Alex Johnson
              </h2>
              <Badge
                variant="outline"
                className="border-agentfi-border text-agentfi-text-secondary text-xs"
              >
                Member since Nov 2024
              </Badge>
            </div>
            <p className="text-sm text-agentfi-text-secondary mt-1">
              alex@agentfi.dev
            </p>
            <p className="text-xs text-agentfi-text-muted mt-0.5 font-mono">
              7xKp...9m2D
            </p>
          </div>
        </div>
      </motion.div>

      {/* Quick stats grid */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="glass-card p-4 flex flex-col gap-2"
          >
            <div className="flex items-center gap-2 text-agentfi-text-muted">
              {stat.icon}
              <span className="text-xs font-medium uppercase tracking-wide">
                {stat.label}
              </span>
            </div>
            <p className={`text-2xl font-semibold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </motion.div>

      {/* Recent Activity */}
      <motion.div variants={item} className="glass-card p-6">
        <h3 className="text-sm font-semibold text-agentfi-text mb-4">
          Recent Activity
        </h3>
        <div className="space-y-4">
          {recentActivity.map((event) => (
            <div
              key={event.id}
              className="flex items-start gap-3"
            >
              <div
                className={`h-8 w-8 rounded-lg ${event.iconBg} flex items-center justify-center shrink-0 mt-0.5`}
              >
                {event.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-agentfi-text">
                  {event.title}
                </p>
                <p className="text-xs text-agentfi-text-secondary mt-0.5">
                  {event.description}
                </p>
              </div>
              <span className="text-xs text-agentfi-text-muted whitespace-nowrap shrink-0">
                {event.time}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={item} className="glass-card p-6">
        <h3 className="text-sm font-semibold text-agentfi-text mb-4">
          Quick Actions
        </h3>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            className="border-agentfi-border text-agentfi-text hover:bg-agentfi-border/50 hover:text-agentfi-text gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Agent
          </Button>
          <Button
            variant="outline"
            className="border-agentfi-border text-agentfi-text hover:bg-agentfi-border/50 hover:text-agentfi-text gap-2"
          >
            <CreditCard className="h-4 w-4" />
            Top up Credits
          </Button>
          <Button
            variant="outline"
            className="border-agentfi-border text-agentfi-text hover:bg-agentfi-border/50 hover:text-agentfi-text gap-2"
          >
            <BookOpen className="h-4 w-4" />
            View Docs
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
