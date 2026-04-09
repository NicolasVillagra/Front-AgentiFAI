'use client';

import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ExternalLink,
  Loader2,
  Wallet,
  Bot,
  Zap,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { Separator } from '@/components/ui/separator';

// ============================================================
// Types
// ============================================================

type EscrowStatus = 'pending' | 'released' | 'cancelled';

interface Escrow {
  id: string;
  agentName: string;
  amountSol: number;
  amountUsd: number;
  status: EscrowStatus;
  condition: string;
  purpose: string;
  releaseTo: string;
  txSignature: string;
  createdAt: string;
  updatedAt: string;
}

type FilterTab = 'all' | 'pending' | 'released' | 'cancelled';

// ============================================================
// Mock Data
// ============================================================

const MOCK_ESCROWS: Escrow[] = [
  {
    id: 'esc-001',
    agentName: 'SOL/USDC Trading Bot',
    amountSol: 2.5,
    amountUsd: 312.5,
    status: 'pending',
    condition: 'Release after 10 successful trades or 30 days',
    purpose: 'Automated SOL/USDC trading with risk-managed position sizing',
    releaseTo: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    txSignature: '5j7sHk2mN3pQ4rS5tU6vW7xY8zA9bB0cC1dD2eE3fF4gG',
    createdAt: '2025-01-15T10:30:00Z',
    updatedAt: '2025-01-15T10:30:00Z',
  },
  {
    id: 'esc-002',
    agentName: 'DeFi Yield Optimizer',
    amountSol: 1.8,
    amountUsd: 225.0,
    status: 'pending',
    condition: 'Release when APY drops below 5% or 60 days',
    purpose: 'Optimize yield farming across Solana DeFi protocols',
    releaseTo: '4kLmN2oP3qR4sT5uV6wX7yZ8aB9cD0eF1gH2hI3jJ4k',
    txSignature: '3hG4fF5eE6dD7cC8bB9aA0zZ1yY2xX3wW4vV5uU6tT7s',
    createdAt: '2025-01-12T08:00:00Z',
    updatedAt: '2025-01-14T12:00:00Z',
  },
  {
    id: 'esc-003',
    agentName: 'Arbitrage Scanner',
    amountSol: 1.25,
    amountUsd: 156.25,
    status: 'pending',
    condition: 'Release after 20 profitable arbitrages or 45 days',
    purpose: 'Cross-DEX arbitrage detection and execution',
    releaseTo: '9mN8oP7qR6sT5uV4wX3yZ2aB1cD0eF9gH8hI7jJ6kK5',
    txSignature: '2gF3eE4dD5cC6bB7aA8zZ9yY0xX1wW2vV3uU4tT5sS6r',
    createdAt: '2025-01-10T14:20:00Z',
    updatedAt: '2025-01-13T09:15:00Z',
  },
  {
    id: 'esc-004',
    agentName: 'NFT Floor Monitor',
    amountSol: 0.75,
    amountUsd: 93.75,
    status: 'released',
    condition: 'Floor price stabilized for 14 days',
    purpose: 'Monitor NFT collection floor prices and alert on opportunities',
    releaseTo: '8nM7oP6qR5sT4uV3wX2yZ1aB0cD9eF8gH7hI6jJ5kK4',
    txSignature: '1fE2dD3cC4bB5aA6zZ7yY8xX9wW0vV1uU2tT3sS4rR5q',
    createdAt: '2024-12-20T16:00:00Z',
    updatedAt: '2025-01-08T11:30:00Z',
  },
  {
    id: 'esc-005',
    agentName: 'Liquidity Provider Agent',
    amountSol: 0.5,
    amountUsd: 62.5,
    status: 'released',
    condition: 'Target liquidity depth reached',
    purpose: 'Automated liquidity provision across Raydium and Orca',
    releaseTo: '7lK6oP5qR4sT3uV2wX1yZ0aB9cD8eF7gH6hI5jJ4kK3',
    txSignature: '0dD1cC2bB3aA4zZ5yY6xX7wW8vV9uU0tT1sS2rR3qQ4p',
    createdAt: '2024-12-15T09:45:00Z',
    updatedAt: '2025-01-05T14:00:00Z',
  },
  {
    id: 'esc-006',
    agentName: 'Sentiment Analyzer',
    amountSol: 1.0,
    amountUsd: 125.0,
    status: 'released',
    condition: '30-day monitoring period completed',
    purpose: 'Analyze social media sentiment for Solana ecosystem tokens',
    releaseTo: '6jK5oP4qR3sT2uV1wX0yZ9aB8cD7eF6gH5hI4jJ3kK2',
    txSignature: '9cC0bB1aA2zZ3yY4xX5wW6vV7uU8tT9sS0rR1qQ2pP3o',
    createdAt: '2024-12-01T12:00:00Z',
    updatedAt: '2024-12-31T12:00:00Z',
  },
  {
    id: 'esc-007',
    agentName: 'Meme Coin Scanner',
    amountSol: 3.2,
    amountUsd: 400.0,
    status: 'cancelled',
    condition: 'Agent failed safety compliance check',
    purpose: 'Scan new meme coins for early entry opportunities',
    releaseTo: '5iK4oP3qR2sT1uV0wX9yZ8aB7cD6eF5gH4hI3jJ2kK1',
    txSignature: '8bB9aA0zZ1yY2xX3wW4vV5uU6tT7sS8rR9qQ0pP1oO2n',
    createdAt: '2024-12-18T20:00:00Z',
    updatedAt: '2024-12-25T08:30:00Z',
  },
];

const SOL_TO_USD_RATE = 125;

// ============================================================
// Helpers
// ============================================================

function formatAddress(address: string): string {
  if (!address || address.length < 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
}

function formatTimeAgo(date: string): string {
  const now = Date.now();
  const then = new Date(date).getTime();
  const diff = Math.max(0, now - then);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor(diff / 3600000);
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  return 'just now';
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getInitials(name: string): string {
  return name
    .split(/[\s/]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

// ============================================================
// Status Config
// ============================================================

const statusConfig: Record<
  EscrowStatus,
  { dotColor: string; bgColor: string; textColor: string; pulse: boolean; label: string }
> = {
  pending: {
    dotColor: 'bg-amber-400',
    bgColor: 'bg-amber-400/10',
    textColor: 'text-amber-400',
    pulse: true,
    label: 'Pending',
  },
  released: {
    dotColor: 'bg-emerald-400',
    bgColor: 'bg-emerald-400/10',
    textColor: 'text-emerald-400',
    pulse: false,
    label: 'Released',
  },
  cancelled: {
    dotColor: 'bg-red-400',
    bgColor: 'bg-red-400/10',
    textColor: 'text-red-400',
    pulse: false,
    label: 'Cancelled',
  },
};

// ============================================================
// Sub-components
// ============================================================

function StatCard({
  icon: Icon,
  label,
  primary,
  secondary,
  iconColor,
}: {
  icon: React.ElementType;
  label: string;
  primary: string;
  secondary: string;
  iconColor: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card p-5 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-agentfi-text-secondary font-medium">{label}</span>
        <div className={`flex items-center justify-center size-8 rounded-lg bg-agentfi-bg ${iconColor}`}>
          <Icon className="size-4" />
        </div>
      </div>
      <div>
        <p className="text-xl font-semibold text-agentfi-text tracking-tight">{primary}</p>
        <p className="text-xs text-agentfi-text-muted mt-0.5">{secondary}</p>
      </div>
    </motion.div>
  );
}

function StatusDot({ status }: { status: EscrowStatus }) {
  const config = statusConfig[status];
  return (
    <span className="relative flex size-2">
      {config.pulse && (
        <span
          className={`absolute inset-0 ${config.dotColor} rounded-full animate-ping opacity-75`}
        />
      )}
      <span className={`relative inline-flex size-2 ${config.dotColor} rounded-full`} />
    </span>
  );
}

function StatusBadge({ status }: { status: EscrowStatus }) {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${config.bgColor} px-2.5 py-0.5`}
    >
      <StatusDot status={status} />
      <span className={`text-xs font-medium ${config.textColor}`}>{config.label}</span>
    </span>
  );
}

function FilterTabs({
  active,
  onChange,
  counts,
}: {
  active: FilterTab;
  onChange: (tab: FilterTab) => void;
  counts: { all: number; pending: number; released: number; cancelled: number };
}) {
  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'released', label: 'Released' },
    { key: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="relative flex items-center gap-1 rounded-lg bg-agentfi-bg p-1 border border-agentfi-border w-fit">
      {tabs.map((tab) => {
        const isActive = active === tab.key;
        return (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            className={`relative z-10 flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              isActive
                ? 'text-agentfi-text'
                : 'text-agentfi-text-muted hover:text-agentfi-text-secondary'
            }`}
          >
            {tab.label}
            <span
              className={`text-xs ${
                isActive ? 'text-agentfi-text-secondary' : 'text-agentfi-text-muted'
              }`}
            >
              {counts[tab.key]}
            </span>
            {isActive && (
              <motion.div
                layoutId="escrow-filter-tab"
                className="absolute inset-0 rounded-md bg-agentfi-card border border-agentfi-border"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

function EscrowRow({
  escrow,
  onRelease,
  onCancel,
  processingId,
}: {
  escrow: Escrow;
  onRelease: (id: string) => void;
  onCancel: (id: string) => void;
  processingId: string | null;
}) {
  const [expanded, setExpanded] = useState(false);
  const isProcessing = processingId === escrow.id;
  const isPending = escrow.status === 'pending';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3 }}
      className="glass-card overflow-hidden"
    >
      {/* Main row */}
      <div className="flex items-center gap-4 p-4 sm:p-5">
        {/* Agent icon + name + status */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="flex-shrink-0 flex items-center justify-center size-10 rounded-lg bg-agentfi-bg border border-agentfi-border">
            <span className="text-xs font-bold text-agentfi-text-secondary">
              {getInitials(escrow.agentName)}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-agentfi-text text-sm truncate">
                {escrow.agentName}
              </span>
              <StatusBadge status={escrow.status} />
            </div>
            <span className="text-xs text-agentfi-text-muted">
              {formatTimeAgo(escrow.updatedAt)}
            </span>
          </div>
        </div>

        {/* Amount */}
        <div className="flex-shrink-0 text-right hidden sm:block">
          <p className="font-semibold text-agentfi-text text-sm">
            {escrow.amountSol} SOL
          </p>
          <p className="text-xs text-agentfi-text-muted">
            ${escrow.amountUsd.toFixed(2)}
          </p>
        </div>

        {/* Actions */}
        <div className="flex-shrink-0 flex items-center gap-2">
          {isPending && (
            <>
              <Button
                size="sm"
                onClick={() => onRelease(escrow.id)}
                disabled={isProcessing}
                className="bg-white text-zinc-900 hover:bg-zinc-200 h-8 px-3 text-xs font-medium"
              >
                {isProcessing ? (
                  <Loader2 className="size-3.5 animate-spin mr-1" />
                ) : null}
                Release
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onCancel(escrow.id)}
                disabled={isProcessing}
                className="text-red-400 hover:text-red-300 hover:bg-red-400/10 h-8 px-3 text-xs font-medium"
              >
                Cancel
              </Button>
            </>
          )}
          {!isPending && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center justify-center size-8 rounded-lg hover:bg-agentfi-bg transition-colors text-agentfi-text-muted hover:text-agentfi-text-secondary"
              aria-label={expanded ? 'Collapse details' : 'Expand details'}
            >
              <motion.div
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="size-4" />
              </motion.div>
            </button>
          )}
        </div>
      </div>

      {/* Mobile amount row */}
      <div className="px-4 sm:hidden pb-3">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-agentfi-text text-sm">
            {escrow.amountSol} SOL
          </p>
          <span className="text-xs text-agentfi-text-muted">
            (${escrow.amountUsd.toFixed(2)})
          </span>
        </div>
      </div>

      {/* Expanded details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <Separator className="bg-agentfi-border" />
            <div className="p-4 sm:p-5 grid gap-3 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <DetailItem label="Purpose" value={escrow.purpose} />
                <DetailItem label="Condition" value={escrow.condition} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <DetailItem
                  label="Release To"
                  value={
                    <span className="flex items-center gap-1.5">
                      {formatAddress(escrow.releaseTo)}
                      <ExternalLink className="size-3 text-agentfi-text-muted" />
                    </span>
                  }
                />
                <DetailItem
                  label="Transaction"
                  value={
                    <span className="flex items-center gap-1.5">
                      {formatAddress(escrow.txSignature)}
                      <ExternalLink className="size-3 text-agentfi-text-muted" />
                    </span>
                  }
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <DetailItem label="Created" value={formatDate(escrow.createdAt)} />
                <DetailItem label="Last Updated" value={formatDate(escrow.updatedAt)} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function DetailItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <span className="text-xs text-agentfi-text-muted block mb-0.5">{label}</span>
      <span className="text-agentfi-text-secondary text-sm leading-relaxed">
        {typeof value === 'string' ? value : value}
      </span>
    </div>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      num: 1,
      icon: Wallet,
      title: 'Fund Agent',
      description: 'Lock SOL into a secure escrow via Solana Program. No third-party custody.',
    },
    {
      num: 2,
      icon: Bot,
      title: 'Agent Operates',
      description: 'AI agent executes its strategy using the locked funds under defined conditions.',
    },
    {
      num: 3,
      icon: Zap,
      title: 'Conditions Met',
      description: 'Predefined milestones or time-based triggers are verified on-chain.',
    },
    {
      num: 4,
      icon: CheckCircle2,
      title: 'Funds Released',
      description: 'SOL is automatically or manually released to the agent wallet upon success.',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="mt-10"
    >
      <h2 className="text-lg font-semibold text-agentfi-text mb-6">How It Works</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((step, i) => (
          <motion.div
            key={step.num}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
            className="glass-card p-5 flex flex-col items-center text-center gap-3"
          >
            <div className="flex items-center justify-center size-10 rounded-full border border-agentfi-border bg-agentfi-bg">
              <step.icon className="size-4 text-agentfi-text-secondary" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="flex items-center justify-center size-5 rounded-full bg-agentfi-bg border border-agentfi-border text-xs font-bold text-agentfi-text-secondary">
                {step.num}
              </span>
              <h3 className="text-sm font-medium text-agentfi-text">{step.title}</h3>
            </div>
            <p className="text-xs text-agentfi-text-muted leading-relaxed">{step.description}</p>
            {i < steps.length - 1 && (
              <div className="hidden lg:block absolute" />
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ============================================================
// Main Component
// ============================================================

export default function EscrowView() {
  // State
  const [escrows, setEscrows] = useState<Escrow[]>(MOCK_ESCROWS);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [releaseDialogId, setReleaseDialogId] = useState<string | null>(null);
  const [cancelDialogId, setCancelDialogId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Computed
  const stats = useMemo(() => {
    const pending = escrows.filter((e) => e.status === 'pending');
    const released = escrows.filter((e) => e.status === 'released');
    const cancelled = escrows.filter((e) => e.status === 'cancelled');
    return {
      totalLockedSol: pending.reduce((sum, e) => sum + e.amountSol, 0),
      totalLockedUsd: pending.reduce((sum, e) => sum + e.amountUsd, 0),
      pendingCount: pending.length,
      pendingSol: pending.reduce((sum, e) => sum + e.amountSol, 0),
      releasedCount: released.length,
      releasedSol: released.reduce((sum, e) => sum + e.amountSol, 0),
      cancelledCount: cancelled.length,
      cancelledSol: cancelled.reduce((sum, e) => sum + e.amountSol, 0),
    };
  }, [escrows]);

  const counts = useMemo(
    () => ({
      all: escrows.length,
      pending: escrows.filter((e) => e.status === 'pending').length,
      released: escrows.filter((e) => e.status === 'released').length,
      cancelled: escrows.filter((e) => e.status === 'cancelled').length,
    }),
    [escrows]
  );

  const filteredEscrows = useMemo(() => {
    if (activeFilter === 'all') return escrows;
    return escrows.filter((e) => e.status === activeFilter);
  }, [escrows, activeFilter]);

  // Handlers
  const handleRelease = useCallback(
    async (id: string) => {
      setProcessingId(id);
      // Simulate 2s blockchain transaction
      await new Promise((r) => setTimeout(r, 2000));
      setEscrows((prev) =>
        prev.map((e) =>
          e.id === id
            ? { ...e, status: 'released' as EscrowStatus, updatedAt: new Date().toISOString() }
            : e
        )
      );
      setProcessingId(null);
      setReleaseDialogId(null);
    },
    []
  );

  const handleCancel = useCallback(
    async (id: string) => {
      setProcessingId(id);
      // Simulate 1.5s refund
      await new Promise((r) => setTimeout(r, 1500));
      setEscrows((prev) =>
        prev.map((e) =>
          e.id === id
            ? { ...e, status: 'cancelled' as EscrowStatus, updatedAt: new Date().toISOString() }
            : e
        )
      );
      setProcessingId(null);
      setCancelDialogId(null);
    },
    []
  );

  // Dialog escrow data
  const releaseEscrow = escrows.find((e) => e.id === releaseDialogId);
  const cancelEscrow = escrows.find((e) => e.id === cancelDialogId);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold gradient-text mb-2">Escrow Dashboard</h1>
        <p className="text-agentfi-text-secondary text-sm">
          Manage your smart escrow contracts and locked agent funds
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard
          icon={Shield}
          label="Total Locked"
          primary={`${stats.totalLockedSol.toFixed(2)} SOL`}
          secondary={`$${stats.totalLockedUsd.toFixed(2)} across ${stats.pendingCount} pending`}
          iconColor="text-white"
        />
        <StatCard
          icon={Clock}
          label="Pending"
          primary={`${stats.pendingCount}`}
          secondary={`${stats.pendingSol.toFixed(2)} SOL awaiting release`}
          iconColor="text-amber-400"
        />
        <StatCard
          icon={CheckCircle2}
          label="Released"
          primary={`${stats.releasedCount}`}
          secondary={`${stats.releasedSol.toFixed(2)} SOL released total`}
          iconColor="text-emerald-400"
        />
        <StatCard
          icon={XCircle}
          label="Cancelled"
          primary={`${stats.cancelledCount}`}
          secondary={`${stats.cancelledSol.toFixed(2)} SOL refunded`}
          iconColor="text-red-400"
        />
      </div>

      {/* Trust Banner */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="glass-card p-4 flex items-start gap-3 mb-6"
      >
        <div className="flex-shrink-0 flex items-center justify-center size-9 rounded-lg bg-emerald-400/10 mt-0.5">
          <Shield className="size-4 text-emerald-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-agentfi-text">
            Smart Escrow Protection on Solana
          </p>
          <p className="text-xs text-agentfi-text-muted mt-0.5 leading-relaxed">
            All funds are locked in an on-chain Solana Program with verifiable conditions.
            No third-party custody — you retain full control until release or cancellation.
          </p>
        </div>
        <Badge variant="outline" className="flex-shrink-0 border-emerald-400/20 text-emerald-400 text-[10px] font-medium hidden sm:inline-flex">
          On-Chain
        </Badge>
      </motion.div>

      {/* Filter Tabs + Count */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="flex items-center justify-between mb-4 flex-wrap gap-3"
      >
        <FilterTabs active={activeFilter} onChange={setActiveFilter} counts={counts} />
        <span className="text-xs text-agentfi-text-muted">
          {filteredEscrows.length} escrow{filteredEscrows.length !== 1 ? 's' : ''}
        </span>
      </motion.div>

      {/* Escrow List */}
      <div className="flex flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {filteredEscrows.map((escrow) => (
            <EscrowRow
              key={escrow.id}
              escrow={escrow}
              onRelease={setReleaseDialogId}
              onCancel={setCancelDialogId}
              processingId={processingId}
            />
          ))}
        </AnimatePresence>
        {filteredEscrows.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-10 text-center"
          >
            <p className="text-sm text-agentfi-text-muted">
              No escrows found for this filter.
            </p>
          </motion.div>
        )}
      </div>

      {/* How It Works */}
      <HowItWorksSection />

      {/* ===== Release Dialog ===== */}
      <Dialog open={releaseDialogId !== null} onOpenChange={(open) => !open && setReleaseDialogId(null)}>
        <DialogContent className="sm:max-w-md bg-agentfi-card border-agentfi-border">
          <DialogHeader>
            <DialogTitle className="text-agentfi-text">Release Funds</DialogTitle>
            <DialogDescription className="text-agentfi-text-secondary">
              Confirm the release of locked SOL to the agent&apos;s wallet.
            </DialogDescription>
          </DialogHeader>

          {/* Emerald info callout */}
          <div className="flex items-start gap-3 rounded-lg bg-emerald-400/10 border border-emerald-400/20 p-3.5">
            <CheckCircle2 className="size-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-emerald-300 leading-relaxed">
              Funds will be sent to the agent&apos;s wallet. This action is irreversible.
            </p>
          </div>

          {releaseEscrow && (
            <div className="space-y-2.5 py-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-agentfi-text-muted">Agent</span>
                <span className="text-sm text-agentfi-text font-medium">{releaseEscrow.agentName}</span>
              </div>
              <Separator className="bg-agentfi-border" />
              <div className="flex items-center justify-between">
                <span className="text-xs text-agentfi-text-muted">Amount</span>
                <div className="text-right">
                  <span className="text-sm text-agentfi-text font-semibold">{releaseEscrow.amountSol} SOL</span>
                  <span className="text-xs text-agentfi-text-muted ml-1.5">
                    (${releaseEscrow.amountUsd.toFixed(2)})
                  </span>
                </div>
              </div>
              <Separator className="bg-agentfi-border" />
              <div className="flex items-center justify-between">
                <span className="text-xs text-agentfi-text-muted">Release To</span>
                <span className="text-xs text-agentfi-text-secondary font-mono">
                  {formatAddress(releaseEscrow.releaseTo)}
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="ghost"
              onClick={() => setReleaseDialogId(null)}
              disabled={processingId !== null}
              className="text-agentfi-text-secondary hover:text-agentfi-text"
            >
              Cancel
            </Button>
            <Button
              onClick={() => releaseDialogId && handleRelease(releaseDialogId)}
              disabled={processingId !== null}
              className="bg-emerald-500 hover:bg-emerald-600 text-white h-9 px-4"
            >
              {processingId === releaseDialogId && (
                <Loader2 className="size-3.5 animate-spin mr-1.5" />
              )}
              Release Funds
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== Cancel AlertDialog ===== */}
      <AlertDialog
        open={cancelDialogId !== null}
        onOpenChange={(open) => !open && setCancelDialogId(null)}
      >
        <AlertDialogContent className="sm:max-w-md bg-agentfi-card border-agentfi-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-agentfi-text">Cancel Escrow</AlertDialogTitle>
            <AlertDialogDescription className="text-agentfi-text-secondary">
              Are you sure you want to cancel this escrow?
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Red danger callout */}
          <div className="flex items-start gap-3 rounded-lg bg-red-400/10 border border-red-400/20 p-3.5">
            <XCircle className="size-4 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-red-300 leading-relaxed">
              Cancelling will stop the agent&apos;s funded operations. Locked SOL will be refunded.
            </p>
          </div>

          {cancelEscrow && (
            <div className="space-y-2.5 py-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-agentfi-text-muted">Agent</span>
                <span className="text-sm text-agentfi-text font-medium">{cancelEscrow.agentName}</span>
              </div>
              <Separator className="bg-agentfi-border" />
              <div className="flex items-center justify-between">
                <span className="text-xs text-agentfi-text-muted">Refund Amount</span>
                <div className="text-right">
                  <span className="text-sm text-agentfi-text font-semibold">{cancelEscrow.amountSol} SOL</span>
                  <span className="text-xs text-agentfi-text-muted ml-1.5">
                    (${cancelEscrow.amountUsd.toFixed(2)})
                  </span>
                </div>
              </div>
            </div>
          )}

          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel
              disabled={processingId !== null}
              className="text-agentfi-text-secondary hover:text-agentfi-text bg-transparent border-agentfi-border hover:bg-agentfi-bg"
            >
              Keep Escrow
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (cancelDialogId) handleCancel(cancelDialogId);
              }}
              disabled={processingId !== null}
              className="bg-red-500 hover:bg-red-600 text-white border-0 h-9 px-4"
            >
              {processingId === cancelDialogId && (
                <Loader2 className="size-3.5 animate-spin mr-1.5" />
              )}
              Cancel Escrow
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
