'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { Agent, ExecutionLog, ActionTaken } from '@/types';
import { generateId } from '@/lib/utils';

interface MockLogEntry {
  tool: string;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  summary: string;
}

const MOCK_LOGS: MockLogEntry[] = [
  {
    tool: 'Price Fetcher',
    input: { pair: 'SOL/USDC', source: 'jupiter' },
    output: { price: 172.45, change24h: 3.2, volume: '1.2B' },
    summary: 'Fetched SOL/USDC price: $172.45 (+3.2% 24h)',
  },
  {
    tool: 'Price Fetcher',
    input: { pair: 'SOL/USDC', source: 'raydium' },
    output: { price: 172.38, spread: 0.04 },
    summary: 'Confirmed price across Raydium: $172.38',
  },
  {
    tool: 'Analysis Engine',
    input: { token: 'SOL', timeframe: '1h', indicators: ['RSI', 'MACD', 'BB'] },
    output: { rsi: 62.3, macd: 'bullish', bb: 'mid-band' },
    summary: 'Technical analysis: RSI 62.3, MACD bullish, Bollinger mid-band',
  },
  {
    tool: 'Alert Sender',
    input: { type: 'price_alert', target: 'SOL', condition: 'above', value: 175 },
    output: { delivered: true, channel: 'on-chain' },
    summary: 'Alert delivered: SOL approaching $175 resistance',
  },
  {
    tool: 'Trade Executor',
    input: { action: 'analyze', pair: 'SOL/USDC', amount: '10' },
    output: { recommendation: 'hold', confidence: 0.72 },
    summary: 'Trade analysis: HOLD recommendation (72% confidence)',
  },
  {
    tool: 'Portfolio Checker',
    input: { wallet: 'connected' },
    output: { totalValue: 4520.3, pnl: '+12.4%', positions: 5 },
    summary: 'Portfolio: $4,520.30 total value (+12.4% P&L)',
  },
  {
    tool: 'News Scanner',
    input: { topics: ['solana', 'defi'], limit: 5 },
    output: { articles: 3, sentiment: 'positive' },
    summary: 'Found 3 relevant articles. Market sentiment: positive',
  },
  {
    tool: 'Risk Analyzer',
    input: { position: 'SOL', amount: 100 },
    output: { riskScore: 35, maxDrawdown: '-8.2%', stopLoss: 158.5 },
    summary: 'Risk assessment: 35/100 score, suggested stop-loss at $158.50',
  },
];

interface UseAgentDashboardReturn {
  logs: ExecutionLog[];
  latestLog: ExecutionLog | null;
  isConnected: boolean;
  nextRunIn: number;
  agent: Agent | null;
  totalExecutions: number;
  successRate: number;
  connect: (agent: Agent) => void;
  disconnect: () => void;
}

export function useAgentDashboard(): UseAgentDashboardReturn {
  const [logs, setLogs] = useState<ExecutionLog[]>([]);
  const [latestLog, setLatestLog] = useState<ExecutionLog | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [nextRunIn, setNextRunIn] = useState(30);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [totalExecutions, setTotalExecutions] = useState(0);
  const [successRate, setSuccessRate] = useState(0);
  const logIndexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const createLog = useCallback((mockEntry: MockLogEntry, agentId: string): ExecutionLog => {
    const now = new Date();
    const startedAt = new Date(now.getTime() - Math.random() * 5000).toISOString();
    const action: ActionTaken = {
      tool: mockEntry.tool,
      input: mockEntry.input,
      output: mockEntry.output,
      timestamp: now.toISOString(),
    };

    return {
      id: generateId(),
      agentId,
      startedAt,
      finishedAt: now.toISOString(),
      status: 'success',
      actionsTaken: [action],
      resultSummary: mockEntry.summary,
      error: null,
      tokensUsed: Math.floor(500 + Math.random() * 2000),
    };
  }, []);

  const connect = useCallback((ag: Agent) => {
    setAgent(ag);
    setIsConnected(false);
    setLogs([]);
    setLatestLog(null);
    logIndexRef.current = 0;

    // Simulate WebSocket connection
    setTimeout(() => {
      setIsConnected(true);
      setTotalExecutions(Math.floor(100 + Math.random() * 500));
      setSuccessRate(85 + Math.floor(Math.random() * 14));
    }, 500);
  }, []);

  const disconnect = useCallback(() => {
    setIsConnected(false);
    setAgent(null);
    setLogs([]);
    setLatestLog(null);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  // Simulate new logs appearing every 5-10 seconds
  useEffect(() => {
    if (!isConnected || !agent) return;

    const scheduleNextLog = () => {
      const delay = 5000 + Math.random() * 5000;
      timerRef.current = setTimeout(() => {
        if (logIndexRef.current < MOCK_LOGS.length) {
          const mockEntry = MOCK_LOGS[logIndexRef.current];
          const log = createLog(mockEntry, agent.id);
          logIndexRef.current++;

          setLogs((prev) => [log, ...prev].slice(0, 50));
          setLatestLog(log);
          setTotalExecutions((prev) => prev + 1);

          // Reset countdown when a new log comes in
          setNextRunIn(30);
        } else {
          // Cycle back
          logIndexRef.current = 0;
        }
        scheduleNextLog();
      }, delay);
    };

    scheduleNextLog();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isConnected, agent, createLog]);

  // Countdown timer for next run
  useEffect(() => {
    if (!isConnected) return;

    countdownRef.current = setInterval(() => {
      setNextRunIn((prev) => {
        if (prev <= 1) return 30;
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, [isConnected]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  return {
    logs,
    latestLog,
    isConnected,
    nextRunIn,
    agent,
    totalExecutions,
    successRate,
    connect,
    disconnect,
  };
}
