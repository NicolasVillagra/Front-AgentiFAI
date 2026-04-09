'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Bot,
  Shield,
  ShoppingBag,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  Download,
  Search,
  Clock,
  Coins,
  Zap,
  AlertTriangle,
  ChevronDown,
  ArrowRightLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

// ============================================================
// Types
// ============================================================

type TxType = 'purchase' | 'escrow_deposit' | 'escrow_release' | 'escrow_cancel' | 'create_agent' | 'refund';
type TxStatus = 'confirmed' | 'pending' | 'failed';

interface Transaction {
  id: string;
  type: TxType;
  status: TxStatus;
  txHash: string;
  blockNumber: number;
  slot: number;
  description: string;
  agentName: string | null;
  amountSol: number;
  amountUsd: number;
  feeSol: number;
  fromAddress: string;
  toAddress: string;
  timestamp: string;
  confirmations: number;
}

type FilterTab = 'all' | 'confirmed' | 'pending' | 'failed';

// ============================================================
// Mock Data
// ============================================================

const SOL_TO_USD = 125;

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-001',
    type: 'purchase',
    status: 'confirmed',
    txHash: '5j7sHk2mN3pQ4rS5tU6vW7xY8zA9bB0cC1dD2eE3fF4gG5h6iI',
    blockNumber: 245_892_341,
    slot: 198_432_567_890,
    description: 'Purchased execution credits for SolanaTrader Pro',
    agentName: 'SolanaTrader Pro',
    amountSol: 2.5,
    amountUsd: 312.5,
    feeSol: 0.000005,
    fromAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    toAddress: 'AgentFi_Treasury_V1',
    timestamp: '2025-01-15T14:32:00Z',
    confirmations: 12_450,
  },
  {
    id: 'tx-002',
    type: 'escrow_deposit',
    status: 'confirmed',
    txHash: '3hG4fF5eE6dD7cC8bB9aA0zZ1yY2xX3wW4vV5uU6tT7sS8rR',
    blockNumber: 245_891_200,
    slot: 198_431_234_567,
    description: 'Deposited SOL into escrow for SOL/USDC Trading Bot',
    agentName: 'SOL/USDC Trading Bot',
    amountSol: 5.0,
    amountUsd: 625.0,
    feeSol: 0.000005,
    fromAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    toAddress: 'Escrow_Program_7dKp',
    timestamp: '2025-01-15T13:15:00Z',
    confirmations: 14_230,
  },
  {
    id: 'tx-003',
    type: 'create_agent',
    status: 'confirmed',
    txHash: '2gF3eE4dD5cC6bB7aA8zZ9yY0xX1wW2vV3uU4tT5sS6rR7qQ',
    blockNumber: 245_890_100,
    slot: 198_430_123_456,
    description: 'Created NFT Price Oracle agent — deployment fee',
    agentName: 'NFT Price Oracle',
    amountSol: 0.8,
    amountUsd: 100.0,
    feeSol: 0.000005,
    fromAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    toAddress: 'AgentFactory_Program',
    timestamp: '2025-01-15T11:45:00Z',
    confirmations: 18_100,
  },
  {
    id: 'tx-004',
    type: 'escrow_release',
    status: 'confirmed',
    txHash: '1fE2dD3cC4bB5aA6zZ7yY8xX9wW0vV1uU2tT3sS4rR5qQ6pP',
    blockNumber: 245_889_000,
    slot: 198_429_012_345,
    description: 'Escrow released for NFT Floor Monitor — conditions met',
    agentName: 'NFT Floor Monitor',
    amountSol: 0.75,
    amountUsd: 93.75,
    feeSol: 0.000005,
    fromAddress: 'Escrow_Program_4kLm',
    toAddress: 'Agent_Wallet_8nM7',
    timestamp: '2025-01-15T10:20:00Z',
    confirmations: 21_800,
  },
  {
    id: 'tx-005',
    type: 'purchase',
    status: 'confirmed',
    txHash: '9cC0bB1aA2zZ3yY4xX5wW6vV7uU8tT9sS0rR1qQ2pP3oO4nN',
    blockNumber: 245_888_500,
    slot: 198_428_567_890,
    description: 'Purchased execution credits for DeFi Monitor',
    agentName: 'DeFi Monitor',
    amountSol: 1.2,
    amountUsd: 150.0,
    feeSol: 0.000005,
    fromAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    toAddress: 'AgentFi_Treasury_V1',
    timestamp: '2025-01-14T22:10:00Z',
    confirmations: 45_200,
  },
  {
    id: 'tx-006',
    type: 'escrow_deposit',
    status: 'confirmed',
    txHash: '8bB9aA0zZ1yY2xX3wW4vV5uU6tT7sS8rR9qQ0pP1oO2nN3mM',
    blockNumber: 245_887_000,
    slot: 198_427_123_456,
    description: 'Deposited SOL into escrow for Arbitrage Scanner',
    agentName: 'Arbitrage Scanner',
    amountSol: 1.25,
    amountUsd: 156.25,
    feeSol: 0.000005,
    fromAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    toAddress: 'Escrow_Program_9mN8',
    timestamp: '2025-01-14T18:30:00Z',
    confirmations: 62_300,
  },
  {
    id: 'tx-007',
    type: 'purchase',
    status: 'pending',
    txHash: '7aA8zZ9yY0xX1wW2vV3uU4tT5sS6rR7qQ8pP9oO0nN1mM2lL',
    blockNumber: null as unknown as number,
    slot: null as unknown as number,
    description: 'Purchasing credits for Twitter Sentiment Bot',
    agentName: 'Twitter Sentiment Bot',
    amountSol: 1.8,
    amountUsd: 225.0,
    feeSol: 0.000005,
    fromAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    toAddress: 'AgentFi_Treasury_V1',
    timestamp: '2025-01-15T14:58:00Z',
    confirmations: 0,
  },
  {
    id: 'tx-008',
    type: 'create_agent',
    status: 'confirmed',
    txHash: '6zZ7yY8xX9wW0vV1uU2tT3sS4rR5qQ6pP7oO8nN9mM0lL1kK',
    blockNumber: 245_880_000,
    slot: 198_420_000_000,
    description: 'Created Wallet Analyzer agent — deployment fee',
    agentName: 'Wallet Analyzer',
    amountSol: 0.8,
    amountUsd: 100.0,
    feeSol: 0.000005,
    fromAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    toAddress: 'AgentFactory_Program',
    timestamp: '2025-01-14T15:00:00Z',
    confirmations: 78_400,
  },
  {
    id: 'tx-009',
    type: 'escrow_cancel',
    status: 'confirmed',
    txHash: '5yY8xX9wW0vV1uU2tT3sS4rR5qQ6pP7oO8nN9mM0lL1kK2jJ',
    blockNumber: 245_875_000,
    slot: 198_415_000_000,
    description: 'Cancelled escrow for Meme Coin Scanner — failed compliance',
    agentName: 'Meme Coin Scanner',
    amountSol: 3.2,
    amountUsd: 400.0,
    feeSol: 0.000005,
    fromAddress: 'Escrow_Program_5iK4',
    toAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    timestamp: '2025-01-13T20:15:00Z',
    confirmations: 142_600,
  },
  {
    id: 'tx-010',
    type: 'purchase',
    status: 'failed',
    txHash: '4xX9wW0vV1uU2tT3sS4rR5qQ6pP7oO8nN9mM0lL1kK2jJ3iI',
    blockNumber: null as unknown as number,
    slot: null as unknown as number,
    description: 'Failed purchase — insufficient SOL balance',
    agentName: null,
    amountSol: 10.0,
    amountUsd: 1250.0,
    feeSol: 0.000005,
    fromAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    toAddress: 'AgentFi_Treasury_V1',
    timestamp: '2025-01-13T16:42:00Z',
    confirmations: 0,
  },
  {
    id: 'tx-011',
    type: 'refund',
    status: 'confirmed',
    txHash: '3wW0vV1uU2tT3sS4rR5qQ6pP7oO8nN9mM0lL1kK2jJ3iI4hH',
    blockNumber: 245_870_000,
    slot: 198_410_000_000,
    description: 'Refund for failed execution — DeFi Monitor timeout',
    agentName: 'DeFi Monitor',
    amountSol: 0.05,
    amountUsd: 6.25,
    feeSol: 0.000005,
    fromAddress: 'AgentFi_Treasury_V1',
    toAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    timestamp: '2025-01-12T09:30:00Z',
    confirmations: 215_700,
  },
  {
    id: 'tx-012',
    type: 'escrow_deposit',
    status: 'confirmed',
    txHash: '2vV1uU2tT3sS4rR5qQ6pP7oO8nN9mM0lL1kK2jJ3iI4hH5gG',
    blockNumber: 245_865_000,
    slot: 198_405_000_000,
    description: 'Deposited SOL into escrow for Liquidity Provider Agent',
    agentName: 'Liquidity Provider Agent',
    amountSol: 0.5,
    amountUsd: 62.5,
    feeSol: 0.000005,
    fromAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    toAddress: 'Escrow_Program_7lK6',
    timestamp: '2025-01-11T14:00:00Z',
    confirmations: 288_900,
  },
  {
    id: 'tx-013',
    type: 'purchase',
    status: 'confirmed',
    txHash: '1uU2tT3sS4rR5qQ6pP7oO8nN9mM0lL1kK2jJ3iI4hH5gG6fF',
    blockNumber: 245_860_000,
    slot: 198_400_000_000,
    description: 'Purchased execution credits for Sentiment Analyzer',
    agentName: 'Sentiment Analyzer',
    amountSol: 1.5,
    amountUsd: 187.5,
    feeSol: 0.000005,
    fromAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    toAddress: 'AgentFi_Treasury_V1',
    timestamp: '2025-01-10T11:20:00Z',
    confirmations: 362_100,
  },
  {
    id: 'tx-014',
    type: 'escrow_release',
    status: 'confirmed',
    txHash: '0tT3sS4rR5qQ6pP7oO8nN9mM0lL1kK2jJ3iI4hH5gG6fF7eE',
    blockNumber: 245_855_000,
    slot: 198_395_000_000,
    description: 'Escrow released for Liquidity Provider Agent — target reached',
    agentName: 'Liquidity Provider Agent',
    amountSol: 0.5,
    amountUsd: 62.5,
    feeSol: 0.000005,
    fromAddress: 'Escrow_Program_7lK6',
    toAddress: 'Agent_Wallet_7lK6',
    timestamp: '2025-01-09T16:45:00Z',
    confirmations: 435_300,
  },
  {
    id: 'tx-015',
    type: 'create_agent',
    status: 'failed',
    txHash: '9sS4rR5qQ6pP7oO8nN9mM0lL1kK2jJ3iI4hH5gG6fF7eE8dD',
    blockNumber: null as unknown as number,
    slot: null as unknown as number,
    description: 'Agent creation failed — invalid tool configuration',
    agentName: null,
    amountSol: 0.8,
    amountUsd: 100.0,
    feeSol: 0.000005,
    fromAddress: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    toAddress: 'AgentFactory_Program',
    timestamp: '2025-01-08T10:55:00Z',
    confirmations: 0,
  },
];

// ============================================================
// Config & Helpers
// ============================================================

const TX_TYPE_CONFIG: Record<TxType, {
  label: string;
  icon: React.ElementType;
  iconColor: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  direction: 'outgoing' | 'incoming';
}> = {
  purchase: {
    label: 'Purchase',
    icon: ShoppingBag,
    iconColor: 'text-purple-400',
    bgColor: 'bg-purple-400/10',
    borderColor: 'border-purple-400/20',
    textColor: 'text-purple-400',
    direction: 'outgoing',
  },
  escrow_deposit: {
    label: 'Escrow Deposit',
    icon: Shield,
    iconColor: 'text-amber-400',
    bgColor: 'bg-amber-400/10',
    borderColor: 'border-amber-400/20',
    textColor: 'text-amber-400',
    direction: 'outgoing',
  },
  escrow_release: {
    label: 'Escrow Release',
    icon: Shield,
    iconColor: 'text-emerald-400',
    bgColor: 'bg-emerald-400/10',
    borderColor: 'border-emerald-400/20',
    textColor: 'text-emerald-400',
    direction: 'outgoing',
  },
  escrow_cancel: {
    label: 'Escrow Cancel',
    icon: Shield,
    iconColor: 'text-red-400',
    bgColor: 'bg-red-400/10',
    borderColor: 'border-red-400/20',
    textColor: 'text-red-400',
    direction: 'incoming',
  },
  create_agent: {
    label: 'Create Agent',
    icon: Bot,
    iconColor: 'text-sky-400',
    bgColor: 'bg-sky-400/10',
    borderColor: 'border-sky-400/20',
    textColor: 'text-sky-400',
    direction: 'outgoing',
  },
  refund: {
    label: 'Refund',
    icon: ArrowDownLeft,
    iconColor: 'text-emerald-400',
    bgColor: 'bg-emerald-400/10',
    borderColor: 'border-emerald-400/20',
    textColor: 'text-emerald-400',
    direction: 'incoming',
  },
};

const TX_STATUS_CONFIG: Record<TxStatus, {
  label: string;
  dotColor: string;
  bgColor: string;
  textColor: string;
  pulse: boolean;
}> = {
  confirmed: {
    label: 'Confirmed',
    dotColor: 'bg-emerald-400',
    bgColor: 'bg-emerald-400/10',
    textColor: 'text-emerald-400',
    pulse: false,
  },
  pending: {
    label: 'Pending',
    dotColor: 'bg-amber-400',
    bgColor: 'bg-amber-400/10',
    textColor: 'text-amber-400',
    pulse: true,
  },
  failed: {
    label: 'Failed',
    dotColor: 'bg-red-400',
    bgColor: 'bg-red-400/10',
    textColor: 'text-red-400',
    pulse: false,
  },
};

function formatAddress(address: string): string {
  if (!address || address.length < 12) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

function formatTxHash(hash: string): string {
  if (!hash || hash.length < 16) return hash;
  return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
}

function formatTimeAgo(date: string): string {
  const now = Date.now();
  const then = new Date(date).getTime();
  const diff = Math.max(0, now - then);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor(diff / 60000);
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (mins > 0) return `${mins}m ago`;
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

function formatSol(amount: number): string {
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}k`;
  return amount.toFixed(amount < 0.01 ? 6 : 4);
}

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

function TxTypeBadge({ type }: { type: TxType }) {
  const config = TX_TYPE_CONFIG[type];
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${config.bgColor} border ${config.borderColor} px-2.5 py-0.5`}
    >
      <Icon className="size-3" />
      <span className={`text-xs font-medium ${config.textColor}`}>{config.label}</span>
    </span>
  );
}

function TxStatusBadge({ status }: { status: TxStatus }) {
  const config = TX_STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${config.bgColor} px-2.5 py-0.5`}
    >
      <span className="relative flex size-2">
        {config.pulse && (
          <span className={`absolute inset-0 ${config.dotColor} rounded-full animate-ping opacity-75`} />
        )}
        <span className={`relative inline-flex size-2 ${config.dotColor} rounded-full`} />
      </span>
      <span className={`text-xs font-medium ${config.textColor}`}>{config.label}</span>
    </span>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: ignore
    }
  };

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCopy();
            }}
            className="inline-flex items-center justify-center size-6 rounded-md hover:bg-agentfi-border/50 transition-colors text-agentfi-text-muted hover:text-agentfi-text-secondary"
            aria-label="Copy transaction hash"
          >
            {copied ? (
              <Check className="size-3 text-emerald-400" />
            ) : (
              <Copy className="size-3" />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="bg-agentfi-card border-agentfi-border text-agentfi-text text-xs">
          {copied ? 'Copied!' : 'Copy hash'}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function ExplorerLink({ hash }: { hash: string }) {
  const explorerUrl = `https://solscan.io/tx/${hash}`;

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <a
            href={explorerUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center justify-center size-6 rounded-md hover:bg-agentfi-border/50 transition-colors text-agentfi-text-muted hover:text-agentfi-text-secondary"
            aria-label="View on Solscan"
          >
            <ExternalLink className="size-3" />
          </a>
        </TooltipTrigger>
        <TooltipContent side="top" className="bg-agentfi-card border-agentfi-border text-agentfi-text text-xs">
          View on Solscan
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function DirectionIcon({ type }: { type: TxType }) {
  const config = TX_TYPE_CONFIG[type];
  const isIncoming = config.direction === 'incoming';

  return isIncoming ? (
    <div className="flex items-center justify-center size-7 rounded-full bg-emerald-400/10">
      <ArrowDownLeft className="size-3.5 text-emerald-400" />
    </div>
  ) : (
    <div className="flex items-center justify-center size-7 rounded-full bg-purple-400/10">
      <ArrowUpRight className="size-3.5 text-purple-400" />
    </div>
  );
}

function FilterTabs({
  active,
  onChange,
  counts,
}: {
  active: FilterTab;
  onChange: (tab: FilterTab) => void;
  counts: { all: number; confirmed: number; pending: number; failed: number };
}) {
  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'pending', label: 'Pending' },
    { key: 'failed', label: 'Failed' },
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
                layoutId="tx-filter-tab"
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

function TransactionRow({ tx, isExpanded, onToggle }: { tx: Transaction; isExpanded: boolean; onToggle: () => void }) {
  const typeConfig = TX_TYPE_CONFIG[tx.type];
  const isIncoming = typeConfig.direction === 'incoming';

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
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 sm:gap-4 p-4 sm:p-5 text-left hover:bg-agentfi-border/5 transition-colors"
      >
        {/* Direction icon */}
        <DirectionIcon type={tx.type} />

        {/* Type + Description */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <TxTypeBadge type={tx.type} />
            <TxStatusBadge status={tx.status} />
          </div>
          <p className="text-sm text-agentfi-text-secondary mt-1.5 truncate">{tx.description}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] text-agentfi-text-muted">{formatTimeAgo(tx.timestamp)}</span>
            {tx.agentName && (
              <>
                <span className="text-[10px] text-agentfi-text-muted">·</span>
                <span className="text-[10px] text-agentfi-text-muted">{tx.agentName}</span>
              </>
            )}
          </div>
        </div>

        {/* Amount */}
        <div className="flex-shrink-0 text-right">
          <p className={`text-sm font-semibold tabular-nums ${isIncoming ? 'text-emerald-400' : 'text-agentfi-text'}`}>
            {isIncoming ? '+' : '-'}{formatSol(tx.amountSol)} SOL
          </p>
          <p className={`text-xs tabular-nums ${isIncoming ? 'text-emerald-400/60' : 'text-agentfi-text-muted'}`}>
            ${tx.amountUsd.toFixed(2)}
          </p>
        </div>

        {/* Chevron */}
        <div className="flex-shrink-0 hidden sm:block">
          <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown className="size-4 text-agentfi-text-muted" />
          </motion.div>
        </div>
      </button>

      {/* Expanded details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="border-t border-agentfi-border" />
            <div className="p-4 sm:p-5 grid gap-3 text-sm">
              {/* Transaction Hash */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-agentfi-text-muted shrink-0">Transaction Hash</span>
                <div className="flex items-center gap-1.5">
                  <code className="text-xs font-mono text-agentfi-text-secondary bg-agentfi-bg px-2 py-1 rounded-md border border-agentfi-border">
                    {formatTxHash(tx.txHash)}
                  </code>
                  <CopyButton text={tx.txHash} />
                  <ExplorerLink hash={tx.txHash} />
                </div>
              </div>

              {/* Addresses */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="text-xs text-agentfi-text-muted block mb-1">From</span>
                  <div className="flex items-center gap-1.5">
                    <code className="text-xs font-mono text-agentfi-text-secondary">{formatAddress(tx.fromAddress)}</code>
                    <CopyButton text={tx.fromAddress} />
                  </div>
                </div>
                <div>
                  <span className="text-xs text-agentfi-text-muted block mb-1">To</span>
                  <div className="flex items-center gap-1.5">
                    <code className="text-xs font-mono text-agentfi-text-secondary">{formatAddress(tx.toAddress)}</code>
                    <CopyButton text={tx.toAddress} />
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div>
                  <span className="text-xs text-agentfi-text-muted block mb-0.5">Amount</span>
                  <span className="text-sm text-agentfi-text font-medium">{formatSol(tx.amountSol)} SOL</span>
                </div>
                <div>
                  <span className="text-xs text-agentfi-text-muted block mb-0.5">Fee</span>
                  <span className="text-sm text-agentfi-text-secondary font-mono">{tx.feeSol} SOL</span>
                </div>
                <div>
                  <span className="text-xs text-agentfi-text-muted block mb-0.5">Block</span>
                  <span className="text-sm text-agentfi-text-secondary font-mono">
                    {tx.confirmations > 0 ? `#${tx.blockNumber.toLocaleString()}` : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-agentfi-text-muted block mb-0.5">Confirmations</span>
                  <span className={`text-sm font-mono ${tx.confirmations > 0 ? 'text-agentfi-text-secondary' : 'text-agentfi-text-muted'}`}>
                    {tx.confirmations > 0 ? tx.confirmations.toLocaleString() : '0'}
                  </span>
                </div>
              </div>

              {/* Timestamp */}
              <div>
                <span className="text-xs text-agentfi-text-muted block mb-0.5">Timestamp</span>
                <span className="text-sm text-agentfi-text-secondary">{formatDate(tx.timestamp)}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function TransactionDesktopRow({ tx, onToggle }: { tx: Transaction; onToggle: () => void }) {
  const typeConfig = TX_TYPE_CONFIG[tx.type];
  const isIncoming = typeConfig.direction === 'incoming';

  return (
    <TableRow
      className="border-agentfi-border/50 hover:bg-agentfi-border/20 transition-colors cursor-pointer group"
      onClick={onToggle}
    >
      {/* Type */}
      <TableCell>
        <div className="flex items-center gap-2">
          <DirectionIcon type={tx.type} />
          <TxTypeBadge type={tx.type} />
        </div>
      </TableCell>

      {/* Description / Agent */}
      <TableCell>
        <div className="flex flex-col items-start gap-0.5">
          <span className="text-sm font-medium text-agentfi-text group-hover:text-white transition-colors truncate max-w-[240px]">
            {tx.description}
          </span>
          {tx.agentName && (
            <span className="text-[10px] text-agentfi-text-muted">{tx.agentName}</span>
          )}
        </div>
      </TableCell>

      {/* Status */}
      <TableCell>
        <TxStatusBadge status={tx.status} />
      </TableCell>

      {/* TX Hash */}
      <TableCell>
        <div className="flex items-center gap-1">
          <code className="text-xs font-mono text-agentfi-text-secondary">
            {formatTxHash(tx.txHash)}
          </code>
          <CopyButton text={tx.txHash} />
          <ExplorerLink hash={tx.txHash} />
        </div>
      </TableCell>

      {/* Amount */}
      <TableCell className="text-right">
        <div className="flex flex-col items-end">
          <span className={`text-sm font-semibold tabular-nums ${isIncoming ? 'text-emerald-400' : 'text-agentfi-text'}`}>
            {isIncoming ? '+' : '-'}{formatSol(tx.amountSol)} SOL
          </span>
          <span className={`text-xs tabular-nums ${isIncoming ? 'text-emerald-400/60' : 'text-agentfi-text-muted'}`}>
            ${tx.amountUsd.toFixed(2)}
          </span>
        </div>
      </TableCell>

      {/* Time */}
      <TableCell className="text-right">
        <div className="flex flex-col items-end">
          <span className="text-xs text-agentfi-text-secondary">{formatTimeAgo(tx.timestamp)}</span>
          <span className="text-[10px] text-agentfi-text-muted">{formatDate(tx.timestamp)}</span>
        </div>
      </TableCell>
    </TableRow>
  );
}

// ============================================================
// Main Component
// ============================================================

export default function TransactionsView() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'list'>('list');

  // Computed stats
  const stats = useMemo(() => {
    const confirmed = MOCK_TRANSACTIONS.filter((t) => t.status === 'confirmed');
    const pending = MOCK_TRANSACTIONS.filter((t) => t.status === 'pending');
    const failed = MOCK_TRANSACTIONS.filter((t) => t.status === 'failed');
    const totalSolOut = MOCK_TRANSACTIONS
      .filter((t) => t.status === 'confirmed' && TX_TYPE_CONFIG[t.type].direction === 'outgoing')
      .reduce((sum, t) => sum + t.amountSol, 0);
    const totalSolIn = MOCK_TRANSACTIONS
      .filter((t) => t.status === 'confirmed' && TX_TYPE_CONFIG[t.type].direction === 'incoming')
      .reduce((sum, t) => sum + t.amountSol, 0);
    return {
      totalTx: MOCK_TRANSACTIONS.length,
      confirmedCount: confirmed.length,
      pendingCount: pending.length,
      failedCount: failed.length,
      totalSolOut,
      totalSolIn,
      totalSolNet: totalSolOut - totalSolIn,
    };
  }, []);

  const counts = useMemo(
    () => ({
      all: MOCK_TRANSACTIONS.length,
      confirmed: MOCK_TRANSACTIONS.filter((t) => t.status === 'confirmed').length,
      pending: MOCK_TRANSACTIONS.filter((t) => t.status === 'pending').length,
      failed: MOCK_TRANSACTIONS.filter((t) => t.status === 'failed').length,
    }),
    []
  );

  const filteredTransactions = useMemo(() => {
    return MOCK_TRANSACTIONS.filter((tx) => {
      if (activeFilter !== 'all' && tx.status !== activeFilter) return false;
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (
          !tx.description.toLowerCase().includes(q) &&
          !tx.txHash.toLowerCase().includes(q) &&
          !(tx.agentName && tx.agentName.toLowerCase().includes(q))
        )
          return false;
      }
      return true;
    });
  }, [activeFilter, typeFilter, searchQuery]);

  const uniqueTypes = Array.from(new Set(MOCK_TRANSACTIONS.map((t) => t.type)));

  const toggleExpanded = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text mb-2">Transactions</h1>
            <p className="text-agentfi-text-secondary text-sm">
              Complete on-chain transaction history with blockchain verification
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 px-3 h-8 rounded-md text-xs font-medium text-agentfi-text-secondary hover:text-agentfi-text border border-agentfi-border hover:border-agentfi-purple/30 transition-colors">
              <RefreshCw className="size-3" />
              Refresh
            </button>
            <button className="flex items-center gap-1.5 px-3 h-8 rounded-md text-xs font-medium text-agentfi-text-secondary hover:text-agentfi-text border border-agentfi-border hover:border-agentfi-purple/30 transition-colors">
              <Download className="size-3" />
              Export
            </button>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
        <StatCard
          icon={ArrowRightLeft}
          label="Total Transactions"
          primary={stats.totalTx.toString()}
          secondary={`${stats.confirmedCount} confirmed, ${stats.pendingCount} pending`}
          iconColor="text-white"
        />
        <StatCard
          icon={ArrowUpRight}
          label="Total Sent"
          primary={`${formatSol(stats.totalSolOut)} SOL`}
          secondary={`$${(stats.totalSolOut * SOL_TO_USD).toFixed(2)} USD`}
          iconColor="text-purple-400"
        />
        <StatCard
          icon={ArrowDownLeft}
          label="Total Received"
          primary={`${formatSol(stats.totalSolIn)} SOL`}
          secondary={`$${(stats.totalSolIn * SOL_TO_USD).toFixed(2)} USD`}
          iconColor="text-emerald-400"
        />
        <StatCard
          icon={Coins}
          label="Net Flow"
          primary={`${formatSol(stats.totalSolNet)} SOL`}
          secondary={`${stats.totalSolNet > 0 ? 'Net outgoing' : 'Net incoming'}`}
          iconColor="text-amber-400"
        />
        <StatCard
          icon={AlertTriangle}
          label="Failed"
          primary={stats.failedCount.toString()}
          secondary={`${stats.totalTx > 0 ? ((stats.failedCount / stats.totalTx) * 100).toFixed(1) : 0}% failure rate`}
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
            On-Chain Transparency
          </p>
          <p className="text-xs text-agentfi-text-muted mt-0.5 leading-relaxed">
            Every transaction is verifiable on Solana blockchain. Click any transaction hash to view full details on Solscan explorer. All data is on-chain and immutable.
          </p>
        </div>
        <Badge variant="outline" className="flex-shrink-0 border-emerald-400/20 text-emerald-400 text-[10px] font-medium hidden sm:inline-flex">
          Solana Verified
        </Badge>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4"
      >
        <div className="flex items-center gap-3 flex-wrap">
          <FilterTabs active={activeFilter} onChange={setActiveFilter} counts={counts} />
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="bg-agentfi-card border-agentfi-border text-agentfi-text-secondary text-xs h-8 w-[140px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent className="bg-agentfi-card border-agentfi-border">
              <SelectItem value="all">All Types</SelectItem>
              {uniqueTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {TX_TYPE_CONFIG[type as TxType].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-agentfi-text-muted" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 w-[200px] pl-8 pr-3 rounded-md text-xs bg-agentfi-card border border-agentfi-border text-agentfi-text placeholder:text-agentfi-text-muted focus:outline-none focus:border-agentfi-purple/50 transition-colors"
            />
          </div>

          {/* View mode toggle */}
          <div className="flex items-center gap-1 rounded-lg bg-agentfi-bg p-0.5 border border-agentfi-border">
            <button
              onClick={() => setViewMode('list')}
              className={`px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-agentfi-card text-agentfi-text border border-agentfi-border'
                  : 'text-agentfi-text-muted hover:text-agentfi-text-secondary'
              }`}
            >
              Cards
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'table'
                  ? 'bg-agentfi-card text-agentfi-text border border-agentfi-border'
                  : 'text-agentfi-text-muted hover:text-agentfi-text-secondary'
              }`}
            >
              Table
            </button>
          </div>
        </div>
      </motion.div>

      {/* Transaction count */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-agentfi-text-muted">
          {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
        </span>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="text-xs text-agentfi-purple hover:text-agentfi-purple/80 transition-colors"
          >
            Clear search
          </button>
        )}
      </div>

      {/* LIST VIEW (mobile-friendly cards) */}
      {viewMode === 'list' && (
        <div className="flex flex-col gap-3">
          <AnimatePresence mode="popLayout">
            {filteredTransactions.map((tx) => (
              <TransactionRow
                key={tx.id}
                tx={tx}
                isExpanded={expandedId === tx.id}
                onToggle={() => toggleExpanded(tx.id)}
              />
            ))}
          </AnimatePresence>
          {filteredTransactions.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-10 text-center"
            >
              <Search className="size-8 text-agentfi-text-muted mx-auto mb-3" />
              <p className="text-sm text-agentfi-text-muted">
                No transactions found matching your filters.
              </p>
              <button
                onClick={() => {
                  setActiveFilter('all');
                  setTypeFilter('all');
                  setSearchQuery('');
                }}
                className="mt-3 text-xs text-agentfi-purple hover:text-agentfi-purple/80 transition-colors"
              >
                Reset filters
              </button>
            </motion.div>
          )}
        </div>
      )}

      {/* TABLE VIEW (desktop) */}
      {viewMode === 'table' && (
        <>
          {/* Mobile: show list view instead */}
          <div className="hidden sm:block">
            <div className="glass-card overflow-hidden">
              <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
                <Table>
                  <TableHeader>
                    <TableRow className="border-agentfi-border hover:bg-transparent">
                      <TableHead className="text-agentfi-text-muted text-xs font-medium">Type</TableHead>
                      <TableHead className="text-agentfi-text-muted text-xs font-medium">Description</TableHead>
                      <TableHead className="text-agentfi-text-muted text-xs font-medium">Status</TableHead>
                      <TableHead className="text-agentfi-text-muted text-xs font-medium">TX Hash</TableHead>
                      <TableHead className="text-agentfi-text-muted text-xs font-medium text-right">Amount</TableHead>
                      <TableHead className="text-agentfi-text-muted text-xs font-medium text-right">Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.map((tx) => (
                      <TransactionDesktopRow
                        key={tx.id}
                        tx={tx}
                        onToggle={() => toggleExpanded(tx.id)}
                      />
                    ))}
                    {filteredTransactions.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="h-32 text-center">
                          <p className="text-sm text-agentfi-text-muted">No transactions found.</p>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>

          {/* Mobile fallback for table mode */}
          <div className="sm:hidden">
            <div className="flex flex-col gap-3">
              <AnimatePresence mode="popLayout">
                {filteredTransactions.map((tx) => (
                  <TransactionRow
                    key={tx.id}
                    tx={tx}
                    isExpanded={expandedId === tx.id}
                    onToggle={() => toggleExpanded(tx.id)}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        </>
      )}

      {/* Expanded Detail Panel (for table mode) */}
      <AnimatePresence>
        {expandedId && viewMode === 'table' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden mt-3"
          >
            {(() => {
              const tx = MOCK_TRANSACTIONS.find((t) => t.id === expandedId);
              if (!tx) return null;
              const isIncoming = TX_TYPE_CONFIG[tx.type].direction === 'incoming';
              return (
                <div className="glass-card p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <TxTypeBadge type={tx.type} />
                      <TxStatusBadge status={tx.status} />
                    </div>
                    <button
                      onClick={() => setExpandedId(null)}
                      className="text-xs text-agentfi-text-muted hover:text-agentfi-text-secondary transition-colors"
                    >
                      Close
                    </button>
                  </div>

                  <div className="grid gap-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-agentfi-text-muted shrink-0">Transaction Hash</span>
                      <div className="flex items-center gap-1.5">
                        <code className="text-xs font-mono text-agentfi-text-secondary bg-agentfi-bg px-2 py-1 rounded-md border border-agentfi-border">
                          {formatTxHash(tx.txHash)}
                        </code>
                        <CopyButton text={tx.txHash} />
                        <ExplorerLink hash={tx.txHash} />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="text-xs text-agentfi-text-muted block mb-1">From</span>
                        <div className="flex items-center gap-1.5">
                          <code className="text-xs font-mono text-agentfi-text-secondary">{formatAddress(tx.fromAddress)}</code>
                          <CopyButton text={tx.fromAddress} />
                        </div>
                      </div>
                      <div>
                        <span className="text-xs text-agentfi-text-muted block mb-1">To</span>
                        <div className="flex items-center gap-1.5">
                          <code className="text-xs font-mono text-agentfi-text-secondary">{formatAddress(tx.toAddress)}</code>
                          <CopyButton text={tx.toAddress} />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                      <div>
                        <span className="text-xs text-agentfi-text-muted block mb-0.5">Amount</span>
                        <span className={`text-sm font-medium ${isIncoming ? 'text-emerald-400' : 'text-agentfi-text'}`}>
                          {isIncoming ? '+' : '-'}{formatSol(tx.amountSol)} SOL
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-agentfi-text-muted block mb-0.5">USD Value</span>
                        <span className="text-sm text-agentfi-text-secondary">${tx.amountUsd.toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-xs text-agentfi-text-muted block mb-0.5">Fee</span>
                        <span className="text-sm text-agentfi-text-secondary font-mono">{tx.feeSol} SOL</span>
                      </div>
                      <div>
                        <span className="text-xs text-agentfi-text-muted block mb-0.5">Block</span>
                        <span className="text-sm text-agentfi-text-secondary font-mono">
                          {tx.confirmations > 0 ? `#${tx.blockNumber.toLocaleString()}` : '—'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-xs text-agentfi-text-muted block mb-0.5">Timestamp</span>
                      <span className="text-sm text-agentfi-text-secondary">{formatDate(tx.timestamp)}</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 pt-4 border-t border-agentfi-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-agentfi-text-muted"
      >
        <span>
          Showing {filteredTransactions.length} of {MOCK_TRANSACTIONS.length} transactions
        </span>
        <div className="flex items-center gap-3">
          <span>
            Total volume:{' '}
            <span className="font-mono text-agentfi-text-secondary">
              {formatSol(MOCK_TRANSACTIONS.reduce((s, t) => s + t.amountSol, 0))} SOL
            </span>
          </span>
          <span>·</span>
          <span>
            Net:{' '}
            <span className="font-mono text-agentfi-text-secondary">
              {formatSol(stats.totalSolOut - stats.totalSolIn)} SOL
            </span>
          </span>
        </div>
      </motion.div>

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-agentfi-text-muted"
      >
        <span className="font-medium text-agentfi-text-secondary">Transaction Types:</span>
        {Object.entries(TX_TYPE_CONFIG).map(([key, config]) => {
          const Icon = config.icon;
          return (
            <div key={key} className="flex items-center gap-1.5">
              <Icon className="size-3" />
              <span>{config.label}</span>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
