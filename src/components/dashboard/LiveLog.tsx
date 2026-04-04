'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Terminal, CheckCircle2, XCircle, Trash2, Download, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { generateId, formatDuration } from '@/lib/utils';

interface LogEntry {
  id: string;
  timestamp: Date;
  tool: string;
  input: string;
  output: string;
  success: boolean;
  duration: number;
}

// Mock log templates for realistic simulation
const MOCK_TOOLS = [
  {
    name: 'fetch_price',
    inputs: [
      { token: 'SOL' },
      { token: 'BTC' },
      { token: 'ETH' },
      { token: 'JUP' },
      { token: 'RAY' },
    ],
    outputs: [
      'Price: $142.50 (+2.3%)',
      'Price: $67,234.18 (+0.8%)',
      'Price: $3,456.12 (-1.2%)',
      'Price: $0.8942 (+5.1%)',
      'Price: $0.0312 (-0.4%)',
    ],
  },
  {
    name: 'check_liquidity',
    inputs: [
      { pool: 'SOL/USDC' },
      { pool: 'BTC/USDC' },
      { pool: 'JUP/SOL' },
    ],
    outputs: [
      'TVL: $12.4M | 24h Vol: $890K',
      'TVL: $45.2M | 24h Vol: $2.1M',
      'TVL: $3.8M | 24h Vol: $234K',
    ],
  },
  {
    name: 'analyze_sentiment',
    inputs: [
      { topic: 'Solana DeFi' },
      { topic: 'NFT market' },
      { topic: 'Layer 2 scaling' },
    ],
    outputs: [
      'Sentiment: Bullish (78%) | Score: 0.82',
      'Sentiment: Neutral (52%) | Score: 0.48',
      'Sentiment: Bearish (35%) | Score: 0.31',
    ],
  },
  {
    name: 'get_wallet_activity',
    inputs: [
      { wallet: '7xKp...3mNq' },
      { wallet: 'DRpb...AJw' },
      { wallet: 'HN7c...Zwh' },
    ],
    outputs: [
      'TXNs: 247 | Vol: 34.2 SOL | Active',
      'TXNs: 89 | Vol: 12.8 SOL | Idle',
      'TXNs: 1,024 | Vol: 156.3 SOL | Active',
    ],
  },
  {
    name: 'evaluate_risk',
    inputs: [
      { protocol: 'Marinade' },
      { protocol: 'Jupiter' },
      { protocol: 'Raydium' },
    ],
    outputs: [
      'Risk: Low | TVL: $1.2B | Audit: Pass',
      'Risk: Low | TVL: $890M | Audit: Pass',
      'Risk: Medium | TVL: $456M | Audit: Pass',
    ],
  },
  {
    name: 'send_notification',
    inputs: [
      { type: 'price_alert', target: 'SOL' },
      { type: 'risk_update', target: 'all' },
      { type: 'execution_report', target: 'owner' },
    ],
    outputs: [
      'Alert sent: SOL crossed $140 threshold',
      'Report delivered: 3 agents updated',
      'Report delivered: Daily summary sent',
    ],
  },
];

function generateMockLogEntry(): LogEntry {
  const toolGroup = MOCK_TOOLS[Math.floor(Math.random() * MOCK_TOOLS.length)];
  const inputIdx = Math.floor(Math.random() * toolGroup.inputs.length);
  const outputIdx = Math.floor(Math.random() * toolGroup.outputs.length);
  const success = Math.random() > 0.08; // 92% success rate

  return {
    id: generateId(),
    timestamp: new Date(),
    tool: toolGroup.name,
    input: JSON.stringify(toolGroup.inputs[inputIdx]),
    output: toolGroup.outputs[outputIdx],
    success,
    duration: Math.floor(Math.random() * 800) + 50,
  };
}

function generateInitialLogs(count: number): LogEntry[] {
  const logs: LogEntry[] = [];
  const now = Date.now();
  for (let i = count - 1; i >= 0; i--) {
    const entry = generateMockLogEntry();
    entry.timestamp = new Date(now - i * 6000);
    logs.push(entry);
  }
  return logs;
}

interface LiveLogProps {
  agentId: string;
  isRunning: boolean;
}

export default function LiveLog({ agentId, isRunning }: LiveLogProps) {
  const [logs, setLogs] = useState<LogEntry[]>(() => generateInitialLogs(5));
  const [countdown, setCountdown] = useState(30);
  const scrollRef = useRef<HTMLDivElement>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const logIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  // Auto-scroll on new logs
  useEffect(() => {
    scrollToBottom();
  }, [logs, scrollToBottom]);

  // Simulate live logs every 5 seconds when running
  useEffect(() => {
    if (isRunning) {
      logIntervalRef.current = setInterval(() => {
        const newLog = generateMockLogEntry();
        setLogs((prev) => [...prev.slice(-49), newLog]);
        setCountdown(30);
      }, 5000);
    }
    return () => {
      if (logIntervalRef.current) clearInterval(logIntervalRef.current);
    };
  }, [isRunning]);

  // Countdown timer
  useEffect(() => {
    if (isRunning) {
      countdownIntervalRef.current = setInterval(() => {
        setCountdown((prev) => (prev <= 1 ? 30 : prev - 1));
      }, 1000);
    }
    return () => {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [isRunning]);

  const handleClear = () => {
    setLogs([]);
  };

  const handleExport = () => {
    const exportData = logs.map((log) => ({
      id: log.id,
      timestamp: log.timestamp.toISOString(),
      tool: log.tool,
      input: log.input,
      output: log.output,
      success: log.success,
      duration: log.duration,
    }));
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agent-${agentId}-logs-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const progressValue = ((30 - countdown) / 30) * 100;

  return (
    <motion.div
      className="glass-card p-0 flex flex-col"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2, ease: 'easeOut' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 pb-0">
        <div className="flex items-center gap-2">
          <Terminal className="size-4 text-agentfi-cyan" />
          <h2 className="text-lg font-semibold text-agentfi-text">
            Live Activity
          </h2>
          {isRunning && (
            <span className="relative flex size-2.5 ml-1">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="text-agentfi-text-muted hover:text-agentfi-text gap-1.5 text-xs"
            onClick={handleClear}
          >
            <Trash2 className="size-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-agentfi-text-muted hover:text-agentfi-text gap-1.5 text-xs"
            onClick={handleExport}
          >
            <Download className="size-3.5" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>
      </div>

      {/* Log Area */}
      <div
        ref={scrollRef}
        className="flex-1 max-h-[500px] overflow-y-auto custom-scrollbar p-4 space-y-1"
      >
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Clock className="size-8 text-agentfi-text-muted" />
            <p className="text-sm text-agentfi-text-muted">
              No logs yet. Activity will appear here.
            </p>
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="slide-in-bottom terminal-line py-1.5 px-2 rounded hover:bg-agentfi-bg/50 transition-colors"
            >
              <div className="flex items-start gap-3">
                {/* Timestamp */}
                <span className="text-agentfi-text-muted whitespace-nowrap text-xs shrink-0 pt-px font-mono">
                  {log.timestamp.toLocaleTimeString('en-US', {
                    hour12: false,
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>

                {/* Tool */}
                <span className="text-cyan-400 whitespace-nowrap shrink-0 flex items-center gap-1 text-xs">
                  <Terminal className="size-3" />
                  {log.tool}
                </span>

                {/* Input */}
                <span className="text-agentfi-text-secondary truncate text-xs font-mono">
                  {log.input}
                </span>
              </div>

              {/* Output row */}
              <div className="flex items-center gap-3 ml-[4.5rem] mt-0.5">
                <span className="text-agentfi-text text-xs">{log.output}</span>
                <span className="flex items-center gap-1 ml-auto shrink-0">
                  {log.success ? (
                    <CheckCircle2 className="size-3 text-emerald-400" />
                  ) : (
                    <XCircle className="size-3 text-red-400" />
                  )}
                  <span className="text-agentfi-text-muted text-xs">
                    {formatDuration(log.duration)}
                  </span>
                </span>
              </div>
            </div>
          ))
        )}

        {/* Waiting indicator */}
        {isRunning && logs.length > 0 && (
          <div className="flex items-center gap-3 py-2 px-2">
            <span className="text-agentfi-text-muted text-xs flex items-center gap-1.5">
              <Clock className="size-3" />
              Next execution {countdown}s
            </span>
            <Progress value={progressValue} className="flex-1 h-1 bg-agentfi-bg" />
          </div>
        )}

        {/* Waiting when no logs and running */}
        {isRunning && logs.length === 0 && (
          <div className="mt-2 px-2">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-agentfi-text-muted text-xs">
                ⏳ Waiting for next execution... (in {countdown}s)
              </span>
            </div>
            <Progress value={progressValue} className="h-1.5 bg-agentfi-bg" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
