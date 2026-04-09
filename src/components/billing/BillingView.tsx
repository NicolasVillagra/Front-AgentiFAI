'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Coins,
  TrendingUp,
  Gauge,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Plus,
  X,
  Zap,
  Clock,
  ChevronDown,
  ChevronUp,
  RefreshCcw,
  Shield,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

// -----------------------------------------------------------
// Animation
// -----------------------------------------------------------
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

// -----------------------------------------------------------
// Chart data (7-day spend)
// -----------------------------------------------------------
const spendData = [
  { day: 'Mon', amount: 6.2 },
  { day: 'Tue', amount: 8.45 },
  { day: 'Wed', amount: 5.1 },
  { day: 'Thu', amount: 12.3 },
  { day: 'Fri', amount: 9.55 },
  { day: 'Sat', amount: 4.0 },
  { day: 'Sun', amount: 10.0 },
];

const chartConfig = {
  amount: {
    label: 'Spend',
    color: '#FAFAFA',
  },
};

const totalSpend7d = spendData.reduce((s, d) => s + d.amount, 0);

// -----------------------------------------------------------
// Transactions
// -----------------------------------------------------------
type TxType = 'usage' | 'topup' | 'refund' | 'reserved';

interface Transaction {
  id: string;
  date: string;
  description: string;
  type: TxType;
  amount: number;
  credits: number;
  status: 'completed' | 'pending';
  details?: string;
}

const transactions: Transaction[] = [
  {
    id: 'tx_001',
    date: 'Dec 18, 2024 — 14:32',
    description: 'LLM Tokens — GPT-4o',
    type: 'usage',
    amount: -3.20,
    credits: -320,
    status: 'completed',
    details: 'SOL Price Guardian — 18.4K tokens',
  },
  {
    id: 'tx_002',
    date: 'Dec 18, 2024 — 12:10',
    description: 'Sandbox Execution',
    type: 'usage',
    amount: -1.05,
    credits: -105,
    status: 'completed',
    details: 'DeFi Scout — 12min runtime',
  },
  {
    id: 'tx_003',
    date: 'Dec 18, 2024 — 09:45',
    description: 'LLM Tokens — Claude 3.5',
    type: 'usage',
    amount: -2.80,
    credits: -280,
    status: 'completed',
    details: 'Market Analyst — 22.1K tokens',
  },
  {
    id: 'tx_004',
    date: 'Dec 17, 2024 — 23:00',
    description: 'Credit Top-up',
    type: 'topup',
    amount: 25.0,
    credits: 2500,
    status: 'completed',
    details: 'Visa ending in 4242',
  },
  {
    id: 'tx_005',
    date: 'Dec 17, 2024 — 18:22',
    description: 'Sandbox Execution',
    type: 'usage',
    amount: -0.75,
    credits: -75,
    status: 'completed',
    details: 'SOL Price Guardian — 8min runtime',
  },
  {
    id: 'tx_006',
    date: 'Dec 17, 2024 — 15:11',
    description: 'Reserved Credits',
    type: 'reserved',
    amount: -5.0,
    credits: -500,
    status: 'completed',
    details: 'NFT Mint Agent — agent initialization',
  },
  {
    id: 'tx_007',
    date: 'Dec 17, 2024 — 10:05',
    description: 'LLM Tokens — GPT-4o',
    type: 'usage',
    amount: -4.10,
    credits: -410,
    status: 'completed',
    details: 'DeFi Scout — 24.3K tokens',
  },
  {
    id: 'tx_008',
    date: 'Dec 16, 2024 — 22:30',
    description: 'Sandbox Execution',
    type: 'usage',
    amount: -1.35,
    credits: -135,
    status: 'completed',
    details: 'Market Analyst — 15min runtime',
  },
  {
    id: 'tx_009',
    date: 'Dec 16, 2024 — 16:00',
    description: 'Credit Refund',
    type: 'refund',
    amount: 2.50,
    credits: 250,
    status: 'completed',
    details: 'Failed execution — auto-refunded',
  },
  {
    id: 'tx_010',
    date: 'Dec 16, 2024 — 11:42',
    description: 'LLM Tokens — Claude 3.5',
    type: 'usage',
    amount: -5.20,
    credits: -520,
    status: 'completed',
    details: 'NFT Mint Agent — 38.5K tokens',
  },
  {
    id: 'tx_011',
    date: 'Dec 15, 2024 — 20:15',
    description: 'Credit Top-up',
    type: 'topup',
    amount: 50.0,
    credits: 5000,
    status: 'completed',
    details: 'Visa ending in 4242',
  },
  {
    id: 'tx_012',
    date: 'Dec 15, 2024 — 08:00',
    description: 'LLM Tokens — GPT-4o',
    type: 'usage',
    amount: -2.90,
    credits: -290,
    status: 'pending',
    details: 'SOL Price Guardian — 16.7K tokens',
  },
];

const typeColors: Record<TxType, string> = {
  usage: 'text-zinc-400 bg-zinc-400/10',
  topup: 'text-emerald-400 bg-emerald-400/10',
  refund: 'text-amber-400 bg-amber-400/10',
  reserved: 'text-zinc-300 bg-zinc-300/10',
};

const typeLabels: Record<TxType, string> = {
  usage: 'Usage',
  topup: 'Top-up',
  refund: 'Refund',
  reserved: 'Reserved',
};

// -----------------------------------------------------------
// Top-up preset amounts
// -----------------------------------------------------------
const presets = [
  { label: '$10', credits: 1000 },
  { label: '$25', credits: 2500 },
  { label: '$50', credits: 5000 },
  { label: '$100', credits: 10000 },
];

// -----------------------------------------------------------
// BalanceCard
// -----------------------------------------------------------
function BalanceCard() {
  const [topupOpen, setTopupOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);

  const handleTopup = () => {
    setTopupOpen(false);
    setSelectedPreset(null);
    toast.success('Credits top-up initiated (demo)');
  };

  return (
    <motion.div variants={item} className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-agentfi-text">Credits Balance</h3>
        <Dialog open={topupOpen} onOpenChange={setTopupOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="bg-white text-zinc-900 hover:bg-zinc-200 gap-1.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Top up credits
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-agentfi-card border-agentfi-border max-w-sm">
            <DialogHeader>
              <DialogTitle className="text-agentfi-text">Top up Credits</DialogTitle>
              <DialogDescription className="text-agentfi-text-secondary">
                Choose an amount to add to your credit balance.
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3 my-4">
              {presets.map((p) => (
                <button
                  key={p.label}
                  onClick={() => setSelectedPreset(p.credits)}
                  className={`rounded-xl border p-4 text-center transition-all ${
                    selectedPreset === p.credits
                      ? 'border-zinc-400 bg-zinc-400/10 text-agentfi-text'
                      : 'border-agentfi-border text-agentfi-text-secondary hover:border-zinc-500 hover:text-agentfi-text'
                  }`}
                >
                  <span className="text-lg font-semibold">{p.label}</span>
                  <span className="block text-xs mt-1 text-agentfi-text-muted">
                    {p.credits.toLocaleString()} credits
                  </span>
                </button>
              ))}
            </div>
            <DialogFooter>
              <Button
                onClick={handleTopup}
                disabled={!selectedPreset}
                className="bg-white text-zinc-900 hover:bg-zinc-200 w-full"
              >
                {selectedPreset
                  ? `Pay ${presets.find((p) => p.credits === selectedPreset)?.label}`
                  : 'Select amount'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-baseline gap-2 mb-4">
        <Coins className="h-5 w-5 text-amber-400" />
        <span className="text-3xl font-semibold text-agentfi-text">9,833</span>
        <span className="text-sm text-agentfi-text-muted">credits</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-agentfi-text-muted mb-1">Available</p>
          <p className="text-sm font-medium text-agentfi-text">8,333</p>
        </div>
        <div>
          <p className="text-xs text-agentfi-text-muted mb-1">Reserved</p>
          <p className="text-sm font-medium text-agentfi-text">1,500</p>
        </div>
      </div>

      <Separator className="bg-agentfi-border my-4" />

      <div className="flex items-center justify-between">
        <span className="text-xs text-agentfi-text-muted">USD Equivalent</span>
        <span className="text-sm font-medium text-agentfi-text">$98.33</span>
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------
// EstimatedCostCard
// -----------------------------------------------------------
function EstimatedCostCard() {
  const monthlySpend = 55.6;
  const projected = 83.4;
  const budget = 150;
  const budgetPercent = Math.round((monthlySpend / budget) * 100);

  return (
    <motion.div variants={item} className="glass-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="h-4 w-4 text-agentfi-text-secondary" />
        <h3 className="text-sm font-semibold text-agentfi-text">
          Estimated Monthly Cost
        </h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-semibold text-agentfi-text">
            ${monthlySpend.toFixed(2)}
          </span>
          <span className="text-xs text-agentfi-text-muted">
            this month so far
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
          <span className="text-sm text-agentfi-text-secondary">
            Projected: <span className="text-agentfi-text font-medium">${projected.toFixed(2)}</span>
          </span>
        </div>

        <Separator className="bg-agentfi-border" />

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-agentfi-text-muted">Monthly Budget</span>
            <span className="text-xs text-agentfi-text-secondary">
              ${monthlySpend.toFixed(0)} / ${budget}
            </span>
          </div>
          <Progress value={budgetPercent} className="h-2" />
          <p className="text-xs text-agentfi-text-muted mt-1.5">
            {budgetPercent}% of ${budget} budget used
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------
// DailyLimitCard
// -----------------------------------------------------------
function DailyLimitCard() {
  const dailyUsed = 14.32;
  const dailyLimit = 25.0;
  const dailyPercent = Math.round((dailyUsed / dailyLimit) * 100);

  return (
    <motion.div variants={item} className="glass-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Gauge className="h-4 w-4 text-agentfi-text-secondary" />
        <h3 className="text-sm font-semibold text-agentfi-text">
          Daily Spending Limit
        </h3>
      </div>

      <div className="flex items-baseline gap-2 mb-4">
        <span className="text-2xl font-semibold text-agentfi-text">
          ${dailyUsed.toFixed(2)}
        </span>
        <span className="text-sm text-agentfi-text-muted">
          / ${dailyLimit.toFixed(2)}
        </span>
      </div>

      <Progress value={dailyPercent} className="h-2 mb-4" />

      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-start gap-2">
          <Zap className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs text-agentfi-text-muted">LLM Tokens</p>
            <p className="text-sm font-medium text-agentfi-text">$11.20</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Clock className="h-4 w-4 text-zinc-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs text-agentfi-text-muted">Sandbox Time</p>
            <p className="text-sm font-medium text-agentfi-text">$3.12</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------
// SpendingChart
// -----------------------------------------------------------
function SpendingChart() {
  return (
    <motion.div variants={item} className="glass-card p-6">
      <h3 className="text-sm font-semibold text-agentfi-text mb-4">
        7-Day Spending
      </h3>
      <ChartContainer config={chartConfig} className="h-52 w-full">
        <AreaChart data={spendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FAFAFA" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#FAFAFA" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#27272A"
            vertical={false}
          />
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#52525B', fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#52525B', fontSize: 12 }}
            tickFormatter={(v: number) => `$${v}`}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area
            type="monotone"
            dataKey="amount"
            stroke="#FAFAFA"
            strokeWidth={2}
            fill="url(#spendGradient)"
          />
        </AreaChart>
      </ChartContainer>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-agentfi-border">
        <span className="text-xs text-agentfi-text-muted">7-day total</span>
        <span className="text-sm font-medium text-agentfi-text">
          ${totalSpend7d.toFixed(2)}
        </span>
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------
// UsageBreakdown
// -----------------------------------------------------------
function UsageBreakdown() {
  return (
    <motion.div variants={item} className="glass-card p-6">
      <h3 className="text-sm font-semibold text-agentfi-text mb-4">
        Usage Breakdown
      </h3>

      <div className="space-y-6">
        {/* LLM Tokens */}
        <div>
          <p className="text-xs text-agentfi-text-muted mb-3 uppercase tracking-wide">
            LLM Tokens
          </p>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-agentfi-text-secondary">GPT-4o</span>
              <span className="text-sm font-medium text-agentfi-text">$32.40</span>
            </div>
            <Progress value={62} className="h-1.5" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-agentfi-text-secondary">Claude 3.5</span>
              <span className="text-sm font-medium text-agentfi-text">$20.10</span>
            </div>
            <Progress value={38} className="h-1.5" />
          </div>
        </div>

        <Separator className="bg-agentfi-border" />

        {/* Sandbox Time */}
        <div>
          <p className="text-xs text-agentfi-text-muted mb-3 uppercase tracking-wide">
            Sandbox Time (per agent)
          </p>
          <div className="space-y-2">
            {[
              { agent: 'SOL Price Guardian', mins: 42, cost: '$3.78' },
              { agent: 'DeFi Scout', mins: 28, cost: '$2.52' },
              { agent: 'Market Analyst', mins: 18, cost: '$1.62' },
              { agent: 'NFT Mint Agent', mins: 7, cost: '$0.63' },
            ].map((a) => (
              <div
                key={a.agent}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-agentfi-text-secondary">{a.agent}</span>
                <div className="flex items-center gap-3">
                  <span className="text-agentfi-text-muted text-xs">{a.mins}m</span>
                  <span className="text-agentfi-text font-medium w-12 text-right">
                    {a.cost}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------
// TransactionsTable
// -----------------------------------------------------------
function TransactionsTable() {
  const [filter, setFilter] = useState<TxType | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered =
    filter === 'all'
      ? transactions
      : transactions.filter((t) => t.type === filter);

  const filterOptions: { label: string; value: TxType | 'all' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Usage', value: 'usage' },
    { label: 'Top-up', value: 'topup' },
    { label: 'Refund', value: 'refund' },
    { label: 'Reserved', value: 'reserved' },
  ];

  return (
    <motion.div variants={item} className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-agentfi-text">
          Transaction History
        </h3>
        <span className="text-xs text-agentfi-text-muted">
          {filtered.length} transactions
        </span>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-4 flex-wrap">
        {filterOptions.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f.value
                ? 'bg-agentfi-border text-agentfi-text'
                : 'text-agentfi-text-muted hover:text-agentfi-text-secondary hover:bg-agentfi-border/30'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Transaction list */}
      <div className="divide-y divide-agentfi-border max-h-96 overflow-y-auto custom-scrollbar">
        {filtered.map((tx) => (
          <div key={tx.id}>
            <button
              onClick={() =>
                setExpandedId(expandedId === tx.id ? null : tx.id)
              }
              className="flex items-center gap-3 w-full py-3 text-left hover:bg-agentfi-border/20 rounded-lg px-2 -mx-2 transition-colors"
            >
              <div
                className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                  tx.type === 'topup'
                    ? 'bg-emerald-400/10'
                    : tx.type === 'refund'
                    ? 'bg-amber-400/10'
                    : 'bg-zinc-400/10'
                }`}
              >
                {tx.type === 'topup' ? (
                  <ArrowDownRight className="h-4 w-4 text-emerald-400" />
                ) : tx.type === 'refund' ? (
                  <RefreshCcw className="h-4 w-4 text-amber-400" />
                ) : tx.type === 'reserved' ? (
                  <Shield className="h-4 w-4 text-zinc-300" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 text-zinc-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-agentfi-text truncate">
                    {tx.description}
                  </p>
                  <Badge
                    variant="outline"
                    className={`border-transparent text-[10px] shrink-0 ${typeColors[tx.type]}`}
                  >
                    {typeLabels[tx.type]}
                  </Badge>
                </div>
                <p className="text-xs text-agentfi-text-muted mt-0.5">
                  {tx.date}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p
                  className={`text-sm font-medium ${
                    tx.amount >= 0 ? 'text-emerald-400' : 'text-agentfi-text'
                  }`}
                >
                  {tx.amount >= 0 ? '+' : ''}
                  {tx.amount.toFixed(2)}
                </p>
                <p className="text-xs text-agentfi-text-muted">
                  {tx.credits >= 0 ? '+' : ''}
                  {tx.credits} credits
                </p>
              </div>
              {tx.details && (
                expandedId === tx.id ? (
                  <ChevronUp className="h-4 w-4 text-agentfi-text-muted shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-agentfi-text-muted shrink-0" />
                )
              )}
            </button>

            {/* Expanded details */}
            {expandedId === tx.id && tx.details && (
              <div className="px-3 pb-3 ml-11">
                <div className="rounded-lg bg-agentfi-bg px-3 py-2 text-xs text-agentfi-text-secondary">
                  {tx.details}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------
// BillingContent (content only — used inside UserDashboard)
// -----------------------------------------------------------
export function BillingContent() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Top stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <BalanceCard />
        <EstimatedCostCard />
        <DailyLimitCard />
      </div>

      {/* Chart + Usage breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SpendingChart />
        </div>
        <UsageBreakdown />
      </div>

      {/* Transactions */}
      <TransactionsTable />
    </motion.div>
  );
}

// -----------------------------------------------------------
// BillingView (standalone with header — for direct page use)
// -----------------------------------------------------------
export function BillingView() {
  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-agentfi-text">
            Billing & Usage
          </h1>
          <p className="mt-1 text-sm text-agentfi-text-secondary">
            Track your spending, credits, and usage statistics.
          </p>
        </div>
        <BillingContent />
      </div>
    </div>
  );
}

export default BillingView;
