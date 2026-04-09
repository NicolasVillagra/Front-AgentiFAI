'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  Cpu,
  Coins,
  Zap,
  Terminal,
  ChevronDown,
  ChevronRight,
  Copy,
  Bot,
  Wrench,
  FileText,
  AlertTriangle,
  CircleDot,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useAgentStore } from '@/store/agentStore';

// ============================================================
// Types
// ============================================================
type StepType = 'init' | 'llm' | 'tool_call' | 'tool_result' | 'log' | 'result' | 'error';

interface TimelineStep {
  id: string;
  type: StepType;
  title: string;
  description: string;
  timestamp: string;
  duration: number; // ms
  tokens?: number;
  details?: string;
  input?: string;
  output?: string;
  logs?: string[];
  status: 'success' | 'failed' | 'warning' | 'info' | 'running';
}

interface ExecutionData {
  id: string;
  agentName: string;
  agentId: string;
  status: 'success' | 'failed' | 'running';
  model: string;
  tokensUsed: number;
  cost: number;
  duration: number;
  startedAt: string;
  finishedAt: string | null;
  trigger: string;
  steps: TimelineStep[];
  summary: string | null;
  error: string | null;
}

// ============================================================
// Mock Data — Full agent execution simulation
// ============================================================
function generateMockExecution(execId: string): ExecutionData {
  const agents: Record<string, { name: string; trigger: string; steps: TimelineStep[] }> = {
    'exec-001': {
      name: 'SolanaTrader Pro',
      trigger: 'Scheduled — Every 15 minutes',
      steps: [
        {
          id: 's1', type: 'init', title: 'Execution Initialized',
          description: 'Loading agent config and connecting to Solana RPC',
          timestamp: '14:32:00.000', duration: 120, status: 'success',
          logs: ['[init] Agent config loaded from /agents/solana-trader-pro', '[init] Solana RPC endpoint: https://api.mainnet-beta.solana.com', '[init] Wallet connected: 7xKp...9m2D', '[init] Health check: OK'],
        },
        {
          id: 's2', type: 'llm', title: 'Analyzing Market Conditions',
          description: 'Processing latest on-chain data and price feeds via LLM',
          timestamp: '14:32:00.120', duration: 2400, tokens: 1850, status: 'success',
          input: 'Analyze the current SOL/USDC market: price $142.50, 24h volume $2.1B, recent whale transfers 500K SOL.',
          output: 'Market shows bullish momentum with increasing volume. Whale accumulation detected. Recommendation: moderate long position.',
          details: 'Model: gpt-4o | Latency: 2.4s | Prompt tokens: 120 | Completion tokens: 42',
        },
        {
          id: 's3', type: 'tool_call', title: 'fetch_on_chain_data',
          description: 'Fetching recent transactions and liquidity pool data',
          timestamp: '14:32:02.520', duration: 890, status: 'success',
          input: '{ "network": "solana-mainnet", "queries": ["recent_large_swaps", "pool_liquidity", "price_feed"] }',
          output: '{ "large_swaps": 12, "pool_tvl": "$45.2M", "price_change_1h": "+1.2%", "top_traders": ["wallet_A...", "wallet_B..."] }',
          logs: ['[tool] POST https://solana-api.agentfi.dev/on-chain', '[tool] Response: 200 OK (890ms)', '[tool] Data points retrieved: 156'],
        },
        {
          id: 's4', type: 'tool_call', title: 'analyze_sentiment',
          description: 'Running sentiment analysis on recent social signals',
          timestamp: '14:32:03.410', duration: 1400, status: 'success',
          input: '{ "sources": ["twitter", "discord", "telegram"], "keywords": ["SOL", "Solana", "SOL/USDC"], "timeframe": "1h" }',
          output: '{ "overall": "bullish", "score": 0.72, "twitter": 0.68, "discord": 0.81, "mentions": 2847 }',
          logs: ['[tool] Fetching tweets... found 1,847 relevant posts', '[tool] Analyzing Discord messages... 823 messages', '[tool] Aggregating sentiment score: 0.72 (bullish)'],
        },
        {
          id: 's5', type: 'llm', title: 'Generating Trade Decision',
          description: 'LLM synthesizing data into a trading decision',
          timestamp: '14:32:04.810', duration: 1800, tokens: 2100, status: 'success',
          input: 'Based on: price=$142.50 (+1.2%), volume=$2.1B, whale accumulation detected, sentiment=0.72 bullish. Generate a trade recommendation.',
          output: 'TRADE SIGNAL: LONG\nEntry: $142.50\nStop Loss: $139.80 (-2.1%)\nTake Profit: $148.00 (+3.9%)\nPosition Size: 0.3 SOL\nConfidence: 78%',
        },
        {
          id: 's6', type: 'tool_call', title: 'execute_trade',
          description: 'Submitting the trade to the DEX aggregator',
          timestamp: '14:32:06.610', duration: 2100, status: 'success',
          input: '{ "action": "swap", "from": "SOL", "to": "USDC", "amount": "0.3", "slippage": "0.5%", "dex": "auto" }',
          output: '{ "tx_signature": "5Kj8n2...Rt4w", "status": "confirmed", "output_amount": "42.75 USDC", "execution_price": "$142.50", "gas_paid": "0.000005 SOL" }',
          logs: ['[tool] Routing through Jupiter DEX aggregator', '[tool] Best route: Raydium → USDC (0.3% slippage)', '[tool] Transaction submitted: 5Kj8n2...Rt4w', '[tool] Confirming... slot 234,567,890', '[tool] Transaction confirmed ✓'],
        },
        {
          id: 's7', type: 'result', title: 'Trade Executed Successfully',
          description: 'Position opened: LONG 0.3 SOL → 42.75 USDC at $142.50',
          timestamp: '14:32:08.710', duration: 0, status: 'success',
          logs: ['[result] Trade executed: LONG 0.3 SOL at $142.50', '[result] Stop loss set at $139.80', '[result] Take profit set at $148.00', '[result] Position ID: pos_8f2a1c'],
        },
      ],
    },
    'exec-003': {
      name: 'DeFi Monitor',
      trigger: 'Webhook — Pool creation event',
      steps: [
        {
          id: 's1', type: 'init', title: 'Execution Initialized',
          description: 'Triggered by pool creation webhook',
          timestamp: '14:15:00.000', duration: 80, status: 'success',
          logs: ['[init] Webhook received: pool_creation_event', '[init] Pool address: PoolKp9...3mNx', '[init] Agent config loaded'],
        },
        {
          id: 's2', type: 'tool_call', title: 'fetch_pool_data',
          description: 'Fetching new pool information',
          timestamp: '14:15:00.080', duration: 600, status: 'success',
          input: '{ "pool_address": "PoolKp9...3mNx" }',
          output: '{ "token_a": "BONK", "token_b": "SOL", "tvl": "$12,400", "lp_fee": "0.3%" }',
        },
        {
          id: 's3', type: 'llm', title: 'Risk Assessment',
          description: 'Evaluating pool risk profile',
          timestamp: '14:15:00.680', duration: 1100, tokens: 890, status: 'success',
          input: 'Evaluate risk for new pool: BONK/SOL, TVL $12.4K, no prior history, LP fee 0.3%.',
          output: 'Risk Level: HIGH. Low TVL, novel token pair, no historical data. Recommend: monitor only, do not interact.',
        },
        {
          id: 's4', type: 'error', title: 'Alert Threshold Exceeded',
          description: 'High-risk pool detected — insufficient data for safe analysis',
          timestamp: '14:15:01.780', duration: 0, status: 'failed',
          logs: ['[error] Risk score: 92/100 (HIGH)', '[error] TVL below minimum threshold ($100K)', '[error] Token BONK has rug-pull indicators in history'],
        },
      ],
    },
  };

  const defaultSteps: TimelineStep[] = [
    {
      id: 's1', type: 'init', title: 'Execution Initialized',
      description: 'Agent started processing',
      timestamp: '12:30:00.000', duration: 100, status: 'success',
      logs: ['[init] Config loaded', '[init] Connections established'],
    },
    {
      id: 's2', type: 'llm', title: 'Processing Input',
      description: 'LLM analyzing the execution context',
      timestamp: '12:30:00.100', duration: 1800, tokens: 1200, status: 'success',
      input: 'Process scheduled task with current context data.',
      output: 'Task analyzed. Proceeding with execution pipeline.',
      details: 'Model: gpt-4o | Prompt tokens: 85 | Completion tokens: 28',
    },
    {
      id: 's3', type: 'tool_call', title: 'fetch_data',
      description: 'Retrieving required data from external sources',
      timestamp: '12:30:01.900', duration: 650, status: 'success',
      input: '{ "source": "api", "endpoint": "/v1/data" }',
      output: '{ "status": "ok", "records": 24 }',
      logs: ['[tool] GET /v1/data → 200 OK (650ms)'],
    },
    {
      id: 's4', type: 'tool_call', title: 'process_data',
      description: 'Processing and transforming the data',
      timestamp: '12:30:02.550', duration: 400, status: 'success',
      input: '{ "operation": "transform", "records": 24 }',
      output: '{ "processed": 24, "filtered": 18, "anomalies": 1 }',
      logs: ['[tool] Processing 24 records', '[tool] Found 1 anomaly in record #17'],
    },
    {
      id: 's5', type: 'result', title: 'Execution Complete',
      description: 'All tasks finished successfully',
      timestamp: '12:30:02.950', duration: 0, status: 'success',
      logs: ['[result] Processed 18 valid records', '[result] 1 anomaly flagged for review'],
    },
  ];

  const template = agents[execId] || { name: 'Agent', trigger: 'Scheduled', steps: defaultSteps };
  const totalDuration = template.steps.reduce((s, step) => s + step.duration, 0);
  const totalTokens = template.steps.reduce((s, step) => s + (step.tokens || 0), 0);

  const firstTs = template.steps[0]?.timestamp || '12:30:00.000';
  const lastTs = template.steps[template.steps.length - 1]?.timestamp || '12:30:03.000';

  const hasError = template.steps.some(s => s.status === 'failed');

  return {
    id: execId,
    agentName: template.name,
    agentId: 'agent-' + execId.split('-')[1],
    status: hasError ? 'failed' : 'success',
    model: 'gpt-4o',
    tokensUsed: totalTokens,
    cost: totalTokens * 0.00001,
    duration: totalDuration / 1000,
    startedAt: `2025-01-15T${firstTs.split('.')[0]}Z`,
    finishedAt: `2025-01-15T${lastTs.split('.')[0]}Z`,
    trigger: template.trigger,
    steps: template.steps,
    summary: hasError ? null : 'Execution completed successfully. All tool calls returned valid responses.',
    error: hasError ? 'Risk threshold exceeded — execution halted for safety.' : null,
  };
}

// ============================================================
// Step type icons & colors
// ============================================================
const STEP_STYLES: Record<StepType, { icon: React.ComponentType<{ className?: string }>; color: string; bg: string; label: string }> = {
  init: { icon: Zap, color: 'text-amber-400', bg: 'bg-amber-400/10', label: 'INIT' },
  llm: { icon: Cpu, color: 'text-violet-400', bg: 'bg-violet-400/10', label: 'LLM' },
  tool_call: { icon: Wrench, color: 'text-cyan-400', bg: 'bg-cyan-400/10', label: 'TOOL' },
  tool_result: { icon: FileText, color: 'text-emerald-400', bg: 'bg-emerald-400/10', label: 'RESULT' },
  log: { icon: Terminal, color: 'text-zinc-400', bg: 'bg-zinc-400/10', label: 'LOG' },
  result: { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-400/10', label: 'DONE' },
  error: { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-400/10', label: 'ERROR' },
};

function StepStatusIcon({ status }: { status: TimelineStep['status'] }) {
  switch (status) {
    case 'success': return <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />;
    case 'failed': return <XCircle className="size-4 text-red-400 shrink-0" />;
    case 'warning': return <AlertTriangle className="size-4 text-amber-400 shrink-0" />;
    case 'running': return <Loader2 className="size-4 text-cyan-400 shrink-0 animate-spin" />;
    default: return <CircleDot className="size-4 text-zinc-500 shrink-0" />;
  }
}

function formatMs(ms: number) {
  if (ms === 0) return '—';
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

// ============================================================
// Collapsible Step Card
// ============================================================
function TimelineStepCard({ step, index }: { step: TimelineStep; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const style = STEP_STYLES[step.type];
  const Icon = style.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, delay: index * 0.06 }}
    >
      <div className="relative flex gap-4">
        {/* Timeline line */}
        <div className="flex flex-col items-center">
          <div className={`size-8 rounded-lg ${style.bg} flex items-center justify-center z-10 shrink-0 border border-agentfi-border`}>
            <Icon className={`size-3.5 ${style.color}`} />
          </div>
          {index < 10 && (
            <div className="w-px flex-1 bg-agentfi-border mt-2" />
          )}
        </div>

        {/* Step content */}
        <div className="flex-1 pb-6 min-w-0">
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full text-left group"
          >
            <div className="rounded-lg border border-agentfi-border bg-agentfi-card hover:border-agentfi-border/80 transition-colors overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3">
                <StepStatusIcon status={step.status} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-agentfi-text">{step.title}</span>
                    <Badge variant="outline" className={`${style.bg} ${style.color} border-transparent text-[10px] px-1.5 py-0`}>
                      {style.label}
                    </Badge>
                  </div>
                  <p className="text-xs text-agentfi-text-secondary mt-0.5 truncate">{step.description}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {step.tokens && (
                    <span className="text-[10px] font-mono text-agentfi-text-muted tabular-nums">
                      {step.tokens.toLocaleString()} tok
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-agentfi-text-muted tabular-nums">
                    {formatMs(step.duration)}
                  </span>
                  <span className="text-[10px] font-mono text-agentfi-text-muted tabular-nums">
                    {step.timestamp}
                  </span>
                  <motion.div animate={{ rotate: expanded ? 90 : 0 }} transition={{ duration: 0.15 }}>
                    <ChevronRight className="size-3.5 text-agentfi-text-muted group-hover:text-agentfi-text-secondary transition-colors" />
                  </motion.div>
                </div>
              </div>
            </div>
          </button>

          {/* Expanded details */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-2 ml-0 space-y-3">
                  {/* Details row */}
                  {step.details && (
                    <div className="rounded-lg bg-agentfi-bg border border-agentfi-border px-4 py-2.5">
                      <p className="text-xs text-agentfi-text-secondary font-mono">{step.details}</p>
                    </div>
                  )}

                  {/* Input */}
                  {step.input && (
                    <CodeBlock label="Input" code={step.input} />
                  )}

                  {/* Output */}
                  {step.output && (
                    <CodeBlock label="Output" code={step.output} />
                  )}

                  {/* Logs */}
                  {step.logs && step.logs.length > 0 && (
                    <div className="rounded-lg bg-[#0C0C0E] border border-agentfi-border overflow-hidden">
                      <div className="flex items-center gap-2 px-4 py-2 border-b border-agentfi-border bg-agentfi-border/20">
                        <Terminal className="size-3 text-agentfi-text-muted" />
                        <span className="text-[10px] font-medium uppercase tracking-wider text-agentfi-text-muted">Logs</span>
                        <span className="text-[10px] text-agentfi-text-muted ml-auto">{step.logs.length} lines</span>
                      </div>
                      <div className="max-h-[200px] overflow-y-auto custom-scrollbar">
                        <pre className="px-4 py-3 text-[11px] font-mono leading-relaxed text-agentfi-text-secondary">
                          {step.logs.map((log, i) => (
                            <div key={i} className="flex gap-2">
                              <span className="text-agentfi-text-muted select-none w-4 text-right shrink-0">{i + 1}</span>
                              <span className={
                                log.includes('[error]') ? 'text-red-400' :
                                log.includes('[result]') ? 'text-emerald-400' :
                                log.includes('[init]') ? 'text-amber-400' :
                                log.includes('[tool]') ? 'text-cyan-400' :
                                'text-agentfi-text-secondary'
                              }>
                                {log}
                              </span>
                            </div>
                          ))}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================
// Code Block with copy
// ============================================================
function CodeBlock({ label, code }: { label: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-lg bg-[#0C0C0E] border border-agentfi-border overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-agentfi-border bg-agentfi-border/20">
        <span className="text-[10px] font-medium uppercase tracking-wider text-agentfi-text-muted">{label}</span>
        <button
          onClick={handleCopy}
          className="ml-auto flex items-center gap-1 text-[10px] text-agentfi-text-muted hover:text-agentfi-text-secondary transition-colors"
        >
          {copied ? <CheckCircle2 className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="px-4 py-3 text-[11px] font-mono leading-relaxed text-agentfi-text-secondary overflow-x-auto custom-scrollbar">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// ============================================================
// Full Logs Section
// ============================================================
function FullLogsSection({ steps }: { steps: TimelineStep[] }) {
  const [expanded, setExpanded] = useState(false);
  const allLogs = steps.flatMap(step =>
    (step.logs || []).map(log => ({
      ...log,
      _step: step.title,
      _ts: step.timestamp,
    }))
  );

  if (allLogs.length === 0) return null;

  return (
    <Card className="bg-agentfi-card border-agentfi-border">
      <CardHeader className="pb-0">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-2 w-full text-left"
        >
          {expanded ? <ChevronDown className="size-4 text-agentfi-text-muted" /> : <ChevronRight className="size-4 text-agentfi-text-muted" />}
          <CardTitle className="text-sm font-semibold text-agentfi-text">Full Execution Logs</CardTitle>
          <span className="text-[10px] text-agentfi-text-muted ml-1">{allLogs.length} entries</span>
        </button>
      </CardHeader>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <CardContent>
              <div className="rounded-lg bg-[#0C0C0E] border border-agentfi-border max-h-[400px] overflow-y-auto custom-scrollbar">
                <pre className="px-4 py-3 text-[11px] font-mono leading-relaxed">
                  {allLogs.map((entry, i) => {
                    const text = typeof entry === 'string' ? entry : entry;
                    return (
                      <div key={i} className="flex gap-3">
                        <span className="text-agentfi-text-muted select-none w-20 shrink-0">{entry._ts?.split('.')[0]}</span>
                        <span className={
                          text.includes('[error]') ? 'text-red-400' :
                          text.includes('[result]') ? 'text-emerald-400' :
                          text.includes('[init]') ? 'text-amber-400' :
                          text.includes('[tool]') ? 'text-cyan-400' :
                          'text-agentfi-text-secondary'
                        }>
                          {text}
                        </span>
                      </div>
                    );
                  })}
                  <div className="text-agentfi-text-muted mt-2">--- execution end ---</div>
                </pre>
              </div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

// ============================================================
// Main Component
// ============================================================
export function ExecutionDetailView() {
  const { selectedExecutionId, setCurrentView } = useAgentStore();
  const [showAllLogs, setShowAllLogs] = useState(false);

  const executionId = selectedExecutionId || 'exec-001';
  const execution = generateMockExecution(executionId);

  const formatFullTime = (ts: string) => {
    const d = new Date(ts);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  };

  const formatDate = (ts: string) => {
    const d = new Date(ts);
    return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const statusConfig = {
    success: { label: 'Success', className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', dot: 'bg-emerald-400' },
    failed: { label: 'Failed', className: 'bg-red-500/10 text-red-400 border-red-500/20', dot: 'bg-red-400' },
    running: { label: 'Running', className: 'bg-amber-500/10 text-amber-400 border-amber-500/20', dot: 'bg-amber-400 animate-pulse' },
  };
  const sc = statusConfig[execution.status];

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back button + Header */}
        <div className="flex items-start gap-4">
          <Button
            variant="ghost"
            onClick={() => setCurrentView('settings')}
            className="mt-0.5 text-agentfi-text-secondary hover:text-agentfi-text hover:bg-agentfi-border/50 -ml-2 shrink-0"
          >
            <ArrowLeft className="size-4 mr-1" />
            Back
          </Button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-agentfi-text tracking-tight">Execution Detail</h1>
              <Badge variant="outline" className={`${sc.className} gap-1.5`}>
                <span className={`size-1.5 rounded-full ${sc.dot}`} />
                {sc.label}
              </Badge>
            </div>
            <p className="text-xs text-agentfi-text-muted font-mono mt-1">{execution.id}</p>
          </div>
        </div>

        {/* Summary Card */}
        <Card className="bg-agentfi-card border-agentfi-border">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="size-10 rounded-lg bg-agentfi-border/50 flex items-center justify-center shrink-0">
                <Bot className="size-5 text-agentfi-text-secondary" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-semibold text-agentfi-text">{execution.agentName}</h2>
                <p className="text-xs text-agentfi-text-secondary mt-0.5">{execution.trigger}</p>
              </div>
            </div>

            {/* Metadata grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <MetaItem label="Model" value={execution.model} mono />
              <MetaItem label="Tokens" value={execution.tokensUsed.toLocaleString()} mono />
              <MetaItem label="Cost" value={`$${execution.cost.toFixed(4)}`} mono />
              <MetaItem label="Duration" value={`${execution.duration.toFixed(1)}s`} />
              <MetaItem label="Started" value={formatFullTime(execution.startedAt)} mono />
              <MetaItem label="Finished" value={execution.finishedAt ? formatFullTime(execution.finishedAt) : '—'} mono />
              <MetaItem label="Date" value={formatDate(execution.startedAt)} />
              <MetaItem label="Agent ID" value={execution.agentId} mono />
            </div>

            {/* Summary / Error */}
            {execution.summary && (
              <div className="mt-4 rounded-lg bg-emerald-500/5 border border-emerald-500/20 px-4 py-3">
                <p className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5" />
                  {execution.summary}
                </p>
              </div>
            )}
            {execution.error && (
              <div className="mt-4 rounded-lg bg-red-500/5 border border-red-500/20 px-4 py-3">
                <p className="text-xs text-red-400 font-medium flex items-center gap-1.5">
                  <XCircle className="size-3.5" />
                  {execution.error}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Timeline Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-agentfi-text">Execution Timeline</h2>
            <p className="text-xs text-agentfi-text-secondary mt-0.5">
              {execution.steps.length} steps · Click any step to expand details
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAllLogs(!showAllLogs)}
              className="text-xs text-agentfi-text-secondary border-agentfi-border hover:bg-agentfi-border/50 hover:text-agentfi-text gap-1.5 h-7"
            >
              <Terminal className="size-3" />
              {showAllLogs ? 'Hide' : 'Show'} Full Logs
            </Button>
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-0">
          {execution.steps.map((step, i) => (
            <TimelineStepCard key={step.id} step={step} index={i} />
          ))}
        </div>

        {/* Full Logs Collapsible */}
        {showAllLogs && <FullLogsSection steps={execution.steps} />}
      </div>
    </div>
  );
}

// ============================================================
// Meta Item
// ============================================================
function MetaItem({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="space-y-0.5">
      <p className="text-[10px] font-medium uppercase tracking-wider text-agentfi-text-muted">{label}</p>
      <p className={`text-sm text-agentfi-text ${mono ? 'font-mono tabular-nums' : ''}`}>{value}</p>
    </div>
  );
}
