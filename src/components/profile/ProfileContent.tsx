'use client';

import { motion } from 'framer-motion';
import {
  Wallet,
  Bot,
  Activity,
  Coins,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Zap,
  Copy,
  ExternalLink,
  Shield,
  CalendarDays,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useState } from 'react';

// ============================================================
// Animation
// ============================================================
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

// ============================================================
// Mock Data
// ============================================================
const USER = {
  displayName: 'Alex Johnson',
  email: 'alex@agentfi.dev',
  wallet: '7xKp9m2D8nR4FjQs5TvW6yXbAzC3eHgJkL1oMnPr',
  avatar: 'AJ',
  joinedAt: 'Nov 2024',
  tier: 'Pro',
};

const PROFILE_STATS = [
  { label: 'Total Spent', value: '$124.38', icon: Coins, color: 'text-amber-400' },
  { label: 'Agents Created', value: '5', icon: Bot, color: 'text-emerald-400' },
  { label: 'Executions Run', value: '1,247', icon: Activity, color: 'text-zinc-300' },
  { label: 'Success Rate', value: '94.2%', icon: TrendingUp, color: 'text-emerald-400' },
];

const ACTIVITY = [
  {
    id: 1,
    title: 'Agent "SolanaTrader Pro" executed successfully',
    description: 'Completed trade: LONG 0.3 SOL at $142.50',
    time: '5 min ago',
    type: 'success' as const,
  },
  {
    id: 2,
    title: 'Created new agent "Wallet Analyzer"',
    description: 'Deployed with 3 tools: fetch_balance, scan_tx, risk_score',
    time: '28 min ago',
    type: 'create' as const,
  },
  {
    id: 3,
    title: 'API key rotated',
    description: 'Old key revoked, new key "prod-v3" is active',
    time: '2 hours ago',
    type: 'info' as const,
  },
  {
    id: 4,
    title: 'Payment failed for credit top-up',
    description: 'Card ending in 4242 was declined — please update payment method',
    time: '3 hours ago',
    type: 'error' as const,
  },
  {
    id: 5,
    title: 'Agent "DeFi Scout" paused',
    description: 'Paused manually via dashboard controls',
    time: '5 hours ago',
    type: 'warning' as const,
  },
  {
    id: 6,
    title: 'Escrow deposit confirmed',
    description: '0.5 SOL locked for agent collaboration with @soldev',
    time: '8 hours ago',
    type: 'success' as const,
  },
  {
    id: 7,
    title: 'Daily limit warning',
    description: '80% of daily LLM token budget consumed (16K / 20K)',
    time: '12 hours ago',
    type: 'warning' as const,
  },
  {
    id: 8,
    title: 'New agent published to Marketplace',
    description: '"NFT Price Oracle" is now publicly available',
    time: '1 day ago',
    type: 'success' as const,
  },
  {
    id: 9,
    title: 'Account security review completed',
    description: 'All checks passed — 2FA active, no suspicious logins',
    time: '2 days ago',
    type: 'info' as const,
  },
  {
    id: 10,
    title: 'Monthly billing invoice generated',
    description: 'January 2025 — $18.42 — receipt sent to email',
    time: '3 days ago',
    type: 'info' as const,
  },
];

function getActivityMeta(type: string) {
  const map: Record<string, { icon: React.ReactNode; bg: string }> = {
    success: { icon: <CheckCircle2 className="size-4 text-emerald-400" />, bg: 'bg-emerald-400/10' },
    error:   { icon: <XCircle className="size-4 text-red-400" />, bg: 'bg-red-400/10' },
    warning: { icon: <AlertTriangle className="size-4 text-amber-400" />, bg: 'bg-amber-400/10' },
    info:    { icon: <Zap className="size-4 text-cyan-400" />, bg: 'bg-cyan-400/10' },
    create:  { icon: <Bot className="size-4 text-violet-400" />, bg: 'bg-violet-400/10' },
  };
  return map[type] || map.info;
}

// ============================================================
// Component
// ============================================================
export function ProfileContent() {
  const [copied, setCopied] = useState(false);

  const handleCopyWallet = () => {
    navigator.clipboard.writeText(USER.wallet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shortWallet = `${USER.wallet.slice(0, 6)}...${USER.wallet.slice(-4)}`;

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Profile Card */}
      <motion.div variants={item} className="glass-card p-6">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          {/* Avatar */}
          <div className="size-16 rounded-2xl bg-gradient-to-br from-zinc-600 to-zinc-800 flex items-center justify-center text-xl font-bold text-agentfi-text shrink-0 border border-agentfi-border">
            {USER.avatar}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-semibold text-agentfi-text">{USER.displayName}</h2>
              <Badge variant="outline" className="border-amber-500/30 text-amber-400 text-[10px] px-2 py-0">
                <Shield className="size-2.5 mr-0.5" />
                {USER.tier}
              </Badge>
              <Badge variant="outline" className="border-agentfi-border text-agentfi-text-muted text-[10px] px-2 py-0">
                <CalendarDays className="size-2.5 mr-0.5" />
                Since {USER.joinedAt}
              </Badge>
            </div>

            <p className="text-sm text-agentfi-text-secondary">{USER.email}</p>

            {/* Wallet */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-agentfi-bg border border-agentfi-border">
                <Wallet className="size-3 text-agentfi-text-muted" />
                <span className="text-xs font-mono text-agentfi-text-secondary">{shortWallet}</span>
              </div>
              <button
                onClick={handleCopyWallet}
                className="size-6 rounded-md border border-agentfi-border flex items-center justify-center text-agentfi-text-muted hover:text-agentfi-text hover:border-agentfi-border/80 transition-colors"
              >
                {copied ? <CheckCircle2 className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
              </button>
              <a
                href="#"
                className="size-6 rounded-md border border-agentfi-border flex items-center justify-center text-agentfi-text-muted hover:text-agentfi-text hover:border-agentfi-border/80 transition-colors"
              >
                <ExternalLink className="size-3" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {PROFILE_STATS.map((stat) => (
          <div key={stat.label} className="glass-card p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-agentfi-text-muted">
              <stat.icon className="size-4" />
              <span className="text-[10px] font-medium uppercase tracking-wider">{stat.label}</span>
            </div>
            <p className={`text-2xl font-bold tracking-tight ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </motion.div>

      {/* Recent Activity */}
      <motion.div variants={item} className="glass-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold text-agentfi-text">Recent Activity</h3>
          <span className="text-[10px] text-agentfi-text-muted">{ACTIVITY.length} events</span>
        </div>

        <div className="space-y-1">
          {ACTIVITY.map((event, i) => {
            const meta = getActivityMeta(event.type);
            return (
              <div key={event.id}>
                <div className="flex items-start gap-3 py-3 group">
                  <div className={`size-8 rounded-lg ${meta.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                    {meta.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-agentfi-text group-hover:text-white transition-colors">
                      {event.title}
                    </p>
                    <p className="text-xs text-agentfi-text-secondary mt-0.5">
                      {event.description}
                    </p>
                  </div>
                  <span className="text-[10px] text-agentfi-text-muted whitespace-nowrap shrink-0 pt-1">
                    {event.time}
                  </span>
                </div>
                {i < ACTIVITY.length - 1 && <Separator className="bg-agentfi-border/50" />}
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
