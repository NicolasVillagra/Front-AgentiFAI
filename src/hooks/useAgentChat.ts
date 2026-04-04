'use client';

import { useState, useCallback } from 'react';
import type { ChatMessage } from '@/types';
import { generateId } from '@/lib/utils';

interface UseAgentChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  sendMessage: (content: string) => void;
  clearMessages: () => void;
}

const AGENT_RESPONSES = [
  "I've analyzed the current market conditions. SOL is showing bullish momentum with RSI at 62. I'd recommend holding your current position and setting a take-profit at $185.",
  "Based on my analysis, the DeFi yield landscape has shifted. The best risk-adjusted returns right now are in SOL liquidity pools on Raydium, offering approximately 8.2% APY.",
  "I've detected unusual wallet activity in your monitored list. Three wallets from your watchlist made significant transfers in the last hour. Would you like me to provide detailed transaction breakdowns?",
  "The portfolio rebalancing is complete. I've reduced your exposure to high-volatility meme tokens by 40% and increased your stablecoin allocation to 25% for better risk management.",
  "I've scanned 47 new token launches in the past 24 hours and flagged 3 that match your investment criteria. The most promising one has a fully vested team and verified smart contract.",
  "Your risk parameters have been updated. I've set stop-loss triggers at 5% below current entry points and will automatically notify you if any position drops below the threshold.",
  "I've completed the technical analysis for your watchlist. 4 out of 7 tokens are showing accumulation patterns. The strongest signal is on BONK with increasing volume on 4-hour timeframe.",
];

const TOOL_RESPONSES: string[][] = [
  ['Price Fetcher', 'Analysis Engine'],
  ['Yield Scanner', 'Portfolio Manager'],
  ['Wallet Monitor', 'Alert Engine'],
  ['Trade Executor', 'Risk Analyzer'],
  ['Token Scanner', 'Smart Contract Analyzer'],
  ['Risk Manager', 'Alert Engine'],
  ['Technical Analyzer', 'Volume Tracker'],
];

export function useAgentChat(): UseAgentChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback((content: string) => {
    // Add user message immediately
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    // Simulate agent "thinking" for 1-2.5 seconds
    const thinkTime = 1000 + Math.random() * 1500;

    setTimeout(() => {
      const responseIndex = Math.floor(Math.random() * AGENT_RESPONSES.length);
      const toolIndex = Math.floor(Math.random() * TOOL_RESPONSES.length);

      const agentMessage: ChatMessage = {
        id: generateId(),
        role: 'agent',
        content: AGENT_RESPONSES[responseIndex],
        toolsUsed: TOOL_RESPONSES[toolIndex],
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, agentMessage]);
      setIsLoading(false);
    }, thinkTime);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    isLoading,
    sendMessage,
    clearMessages,
  };
}
