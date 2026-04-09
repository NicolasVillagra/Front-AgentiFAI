'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Copy,
  CheckCircle2,
  RotateCcw,
  Settings2,
  Cpu,
  Coins,
  Clock,
  Sparkles,
  Bot,
  ChevronDown,
  Maximize2,
  Minimize2,
  History,
  Terminal,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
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
// Mock Agents
// ============================================================
const MOCK_AGENTS = [
  { id: 'solana-trader', name: 'SolanaTrader Pro', description: 'Solana DEX trading agent', model: 'gpt-4o', emoji: '📊' },
  { id: 'nft-oracle', name: 'NFT Price Oracle', description: 'NFT floor price & sentiment tracker', model: 'gpt-4o-mini', emoji: '🖼️' },
  { id: 'defi-monitor', name: 'DeFi Monitor', description: 'DeFi protocol health & risk analysis', model: 'gpt-4o', emoji: '🏦' },
  { id: 'sentiment-bot', name: 'Twitter Sentiment Bot', description: 'Social sentiment analysis for tokens', model: 'gpt-4o', emoji: '🐦' },
  { id: 'wallet-analyzer', name: 'Wallet Analyzer', description: 'On-chain wallet behavior profiling', model: 'gpt-4o-mini', emoji: '👛' },
];

// ============================================================
// Mock Responses
// ============================================================
const MOCK_RESPONSES: Record<string, string> = {
  default: `{
  "status": "success",
  "action": "analyzed",
  "data": {
    "signal": "bullish",
    "confidence": 0.78,
    "reasoning": "Based on recent on-chain metrics, wallet activity patterns, and social sentiment aggregation, the current market conditions favor a cautious long position. Key indicators:\n\n1. **Volume**: 24h volume increased 12% vs prior day\n2. **Whale Activity**: 3 large wallets accumulated in the last 6h\n3. **Social Sentiment**: 72% positive across 2,847 mentions\n4. **On-chain Velocity**: Transaction rate above 30-day average",
    "recommendation": {
      "action": "LONG",
      "entry_price": "$142.50",
      "stop_loss": "$139.80",
      "take_profit": "$148.00",
      "position_size": "0.3 SOL",
      "timeframe": "4-8 hours"
    }
  }
}`,
  error: `{
  "status": "error",
  "error": "AGENT_EXECUTION_TIMEOUT",
  "message": "The agent failed to complete within the 30s timeout window.",
  "details": {
    "step": "tool_call.fetch_on_chain_data",
    "elapsed_ms": 30241,
    "rpc_endpoint": "https://api.mainnet-beta.solana.com",
    "retry_attempt": 3
  }
}`,
};

// ============================================================
// Prompt suggestions
// ============================================================
const PROMPT_SUGGESTIONS = [
  'Analyze the current SOL/USDC market and recommend a trade',
  'Check the floor price of DeGods NFT collection',
  'What is the TVL of Marinade Finance and is it safe?',
  'Analyze sentiment for BONK token on Twitter right now',
  'Profile the whale wallet 7xKp...9m2D activity',
];

// ============================================================
// History entry
// ============================================================
interface HistoryEntry {
  id: string;
  agentId: string;
  prompt: string;
  response: string;
  tokensUsed: number;
  cost: number;
  duration: number;
  timestamp: Date;
}

// ============================================================
// Main Component
// ============================================================
export function PlaygroundView() {
  const [prompt, setPrompt] = useState('');
  const [agentId, setAgentId] = useState(MOCK_AGENTS[0].id);
  const [model, setModel] = useState('gpt-4o');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [response, setResponse] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [tokensUsed, setTokensUsed] = useState<number | null>(null);
  const [cost, setCost] = useState<number | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [streamingText, setStreamingText] = useState('');
  const [outputExpanded, setOutputExpanded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const runStartTime = useRef(0);

  const selectedAgent = MOCK_AGENTS.find(a => a.id === agentId) || MOCK_AGENTS[0];

  // Sync model with agent
  useEffect(() => {
    setModel(selectedAgent.model);
  }, [selectedAgent]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 400) + 'px';
    }
  }, [prompt]);

  // Simulated streaming
  const simulateStreaming = useCallback((fullText: string, totalTokens: number, totalCost: number) => {
    setStreamingText('');
    let i = 0;
    const chunkSize = Math.max(3, Math.floor(fullText.length / 80));
    const interval = setInterval(() => {
      i += chunkSize;
      if (i >= fullText.length) {
        i = fullText.length;
        clearInterval(interval);
        setStreamingText('');
        setResponse(fullText);
        setTokensUsed(totalTokens);
        setCost(totalCost);
        setDuration((Date.now() - runStartTime.current) / 1000);
        setIsRunning(false);
      } else {
        setStreamingText(fullText.slice(0, i));
      }
    }, 25);
  }, []);

  const handleRun = useCallback(() => {
    if (!prompt.trim() || isRunning) return;

    setIsRunning(true);
    setResponse('');
    setStreamingText('');
    setTokensUsed(null);
    setCost(null);
    setDuration(null);
    runStartTime.current = Date.now();

    const isError = Math.random() < 0.1;
    const fullResponse = isError ? MOCK_RESPONSES.error : MOCK_RESPONSES.default;
    const tokens = Math.floor(800 + Math.random() * 2500);
    const tokenCost = tokens * (model === 'gpt-4o' ? 0.000015 : 0.000004);

    setTimeout(() => {
      simulateStreaming(fullResponse, tokens, tokenCost);

      // Add to history
      setHistory(prev => [{
        id: `run-${Date.now()}`,
        agentId,
        prompt: prompt.trim(),
        response: fullResponse,
        tokensUsed: tokens,
        cost: tokenCost,
        duration: 2 + Math.random() * 3,
        timestamp: new Date(),
      }, ...prev].slice(0, 20));
    }, 400 + Math.random() * 800);
  }, [prompt, isRunning, agentId, model, simulateStreaming]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleRun();
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(response || streamingText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setResponse('');
    setStreamingText('');
    setTokensUsed(null);
    setCost(null);
    setDuration(null);
  };

  const handleHistorySelect = (entry: HistoryEntry) => {
    setAgentId(entry.agentId);
    setPrompt(entry.prompt);
    setResponse(entry.response);
    setTokensUsed(entry.tokensUsed);
    setCost(entry.cost);
    setDuration(entry.duration);
    setStreamingText('');
    setShowHistory(false);
  };

  const displayText = streamingText || response;
  const hasOutput = displayText.length > 0;

  return (
    <TooltipProvider delayDuration={300}>
      <div className="h-[calc(100vh-4rem)] flex flex-col">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-4 sm:px-6 h-12 border-b border-agentfi-border bg-agentfi-bg-secondary shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Terminal className="size-4 text-agentfi-text-secondary" />
              <h1 className="text-sm font-semibold text-agentfi-text">Playground</h1>
            </div>
            <Separator orientation="vertical" className="h-4 bg-agentfi-border" />
            <Select value={agentId} onValueChange={setAgentId}>
              <SelectTrigger className="h-7 text-xs border-agentfi-border bg-agentfi-card text-agentfi-text w-auto min-w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-agentfi-card border-agentfi-border">
                {MOCK_AGENTS.map(agent => (
                  <SelectItem key={agent.id} value={agent.id} className="text-xs">
                    <span className="mr-1.5">{agent.emoji}</span>
                    {agent.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowHistory(!showHistory)}
                  className="h-7 px-2 text-agentfi-text-secondary hover:text-agentfi-text hover:bg-agentfi-border/50"
                >
                  <History className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">History</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(!showSettings)}
                  className={`h-7 px-2 text-agentfi-text-secondary hover:text-agentfi-text hover:bg-agentfi-border/50 ${showSettings ? 'text-agentfi-text bg-agentfi-border/50' : ''}`}
                >
                  <Settings2 className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">Settings</TooltipContent>
            </Tooltip>
          </div>
        </header>

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-b border-agentfi-border"
            >
              <div className="px-4 sm:px-6 py-3 bg-agentfi-bg-secondary flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2">
                  <label className="text-[10px] uppercase tracking-wider text-agentfi-text-muted font-medium">Model</label>
                  <Select value={model} onValueChange={setModel}>
                    <SelectTrigger className="h-7 text-xs border-agentfi-border bg-agentfi-card text-agentfi-text w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-agentfi-card border-agentfi-border">
                      <SelectItem value="gpt-4o" className="text-xs">gpt-4o</SelectItem>
                      <SelectItem value="gpt-4o-mini" className="text-xs">gpt-4o-mini</SelectItem>
                      <SelectItem value="claude-3.5-sonnet" className="text-xs">claude-3.5-sonnet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-[10px] uppercase tracking-wider text-agentfi-text-muted font-medium">
                    Temperature: {temperature}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    value={temperature}
                    onChange={e => setTemperature(parseFloat(e.target.value))}
                    className="w-24 h-1 accent-agentfi-text bg-agentfi-border rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-[10px] uppercase tracking-wider text-agentfi-text-muted font-medium">Max Tokens</label>
                  <Select value={String(maxTokens)} onValueChange={v => setMaxTokens(Number(v))}>
                    <SelectTrigger className="h-7 text-xs border-agentfi-border bg-agentfi-card text-agentfi-text w-[100px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-agentfi-card border-agentfi-border">
                      <SelectItem value="512" className="text-xs">512</SelectItem>
                      <SelectItem value="1024" className="text-xs">1,024</SelectItem>
                      <SelectItem value="2048" className="text-xs">2,048</SelectItem>
                      <SelectItem value="4096" className="text-xs">4,096</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-[10px] text-agentfi-text-muted">
                  {selectedAgent.emoji} {selectedAgent.description}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Split Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* History Sidebar */}
          <AnimatePresence>
            {showHistory && (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 280, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="border-r border-agentfi-border bg-agentfi-bg-secondary overflow-hidden shrink-0"
              >
                <div className="w-[280px] h-full flex flex-col">
                  <div className="px-4 py-3 border-b border-agentfi-border">
                    <h3 className="text-xs font-semibold text-agentfi-text">Run History</h3>
                    <p className="text-[10px] text-agentfi-text-muted mt-0.5">{history.length} entries</p>
                  </div>
                  <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {history.length === 0 ? (
                      <div className="p-4 text-xs text-agentfi-text-muted text-center">No runs yet</div>
                    ) : (
                      <div className="p-2 space-y-1">
                        {history.map(entry => {
                          const agent = MOCK_AGENTS.find(a => a.id === entry.agentId);
                          return (
                            <button
                              key={entry.id}
                              onClick={() => handleHistorySelect(entry)}
                              className="w-full text-left rounded-lg px-3 py-2.5 hover:bg-agentfi-border/50 transition-colors group"
                            >
                              <div className="flex items-center gap-1.5 mb-1">
                                <span className="text-xs">{agent?.emoji}</span>
                                <span className="text-[10px] font-medium text-agentfi-text truncate">{agent?.name}</span>
                                <span className="text-[10px] text-agentfi-text-muted ml-auto">
                                  {entry.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-[11px] text-agentfi-text-secondary truncate group-hover:text-agentfi-text transition-colors">
                                {entry.prompt}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[9px] text-agentfi-text-muted font-mono">{entry.tokensUsed} tok</span>
                                <span className="text-[9px] text-agentfi-text-muted font-mono">${entry.cost.toFixed(4)}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Input Panel (Left) */}
          <div className="flex flex-col w-1/2 min-w-0 border-r border-agentfi-border">
            {/* Input header */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-agentfi-border bg-agentfi-bg-secondary shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider text-agentfi-text-muted font-medium">Input</span>
                <Badge variant="outline" className="border-agentfi-border text-agentfi-text-muted text-[9px] px-1.5 py-0">
                  {model}
                </Badge>
              </div>
              <span className="text-[10px] text-agentfi-text-muted font-mono">
                {prompt.length} chars
              </span>
            </div>

            {/* Prompt area */}
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 p-4 min-h-0 overflow-y-auto custom-scrollbar">
                <textarea
                  ref={textareaRef}
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter your prompt... (Cmd+Enter to run)"
                  className="w-full h-full min-h-[200px] bg-transparent text-sm text-agentfi-text placeholder:text-agentfi-text-muted resize-none outline-none font-mono leading-relaxed"
                  disabled={isRunning}
                />

                {/* Prompt suggestions */}
                {prompt.length === 0 && !isRunning && (
                  <div className="mt-4 space-y-2">
                    <p className="text-[10px] uppercase tracking-wider text-agentfi-text-muted font-medium">Try a prompt</p>
                    <div className="flex flex-wrap gap-2">
                      {PROMPT_SUGGESTIONS.map((suggestion, i) => (
                        <button
                          key={i}
                          onClick={() => setPrompt(suggestion)}
                          className="text-[11px] text-agentfi-text-secondary hover:text-agentfi-text border border-agentfi-border rounded-md px-2.5 py-1.5 hover:bg-agentfi-border/50 transition-colors text-left"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Run bar */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-agentfi-border bg-agentfi-bg-secondary shrink-0">
                <span className="text-[10px] text-agentfi-text-muted hidden sm:inline">
                  <kbd className="px-1 py-0.5 rounded border border-agentfi-border bg-agentfi-card text-agentfi-text-secondary font-mono text-[9px]">⌘</kbd>
                  {' + '}
                  <kbd className="px-1 py-0.5 rounded border border-agentfi-border bg-agentfi-card text-agentfi-text-secondary font-mono text-[9px]">Enter</kbd>
                </span>
                <Button
                  onClick={handleRun}
                  disabled={!prompt.trim() || isRunning}
                  className="bg-white text-zinc-900 hover:bg-zinc-200 gap-2 text-xs font-medium h-8 px-4"
                >
                  {isRunning ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      >
                        <Sparkles className="size-3.5" />
                      </motion.div>
                      Running...
                    </>
                  ) : (
                    <>
                      <Play className="size-3.5" />
                      Run
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Output Panel (Right) */}
          <div className={`flex flex-col min-w-0 ${outputExpanded ? 'w-full' : 'w-1/2'}`}>
            {/* Output header */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-agentfi-border bg-agentfi-bg-secondary shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider text-agentfi-text-muted font-medium">Output</span>
                {isRunning && (
                  <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 text-[9px] px-1.5 py-0 gap-1">
                    <span className="size-1 rounded-full bg-cyan-400 animate-pulse" />
                    Streaming
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-1">
                {hasOutput && (
                  <>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={handleCopy} className="h-6 w-6 p-0 text-agentfi-text-muted hover:text-agentfi-text hover:bg-agentfi-border/50">
                          {copied ? <CheckCircle2 className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">Copy</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={handleClear} className="h-6 w-6 p-0 text-agentfi-text-muted hover:text-agentfi-text hover:bg-agentfi-border/50">
                          <RotateCcw className="size-3" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">Clear</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => setOutputExpanded(!outputExpanded)} className="h-6 w-6 p-0 text-agentfi-text-muted hover:text-agentfi-text hover:bg-agentfi-border/50">
                          {outputExpanded ? <Minimize2 className="size-3" /> : <Maximize2 className="size-3" />}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">{outputExpanded ? 'Split view' : 'Expand'}</TooltipContent>
                    </Tooltip>
                  </>
                )}
              </div>
            </div>

            {/* Output body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {!hasOutput && !isRunning ? (
                <div className="h-full flex flex-col items-center justify-center px-8 text-center">
                  <div className="size-14 rounded-2xl bg-agentfi-card border border-agentfi-border flex items-center justify-center mb-4">
                    <Bot className="size-6 text-agentfi-text-muted" />
                  </div>
                  <p className="text-sm text-agentfi-text-secondary font-medium">No output yet</p>
                  <p className="text-xs text-agentfi-text-muted mt-1 max-w-xs">
                    Write a prompt and click Run, or press Cmd+Enter to send it to the agent.
                  </p>
                </div>
              ) : (
                <div className="p-4">
                  <div className="rounded-lg bg-[#0C0C0E] border border-agentfi-border overflow-hidden">
                    <pre className={`p-4 text-[12px] font-mono leading-relaxed text-agentfi-text-secondary overflow-auto custom-scrollbar whitespace-pre-wrap break-words ${streamingText ? '' : ''}`}>
                      <code>
                        {(streamingText || response).split('').map((char, i) => {
                          if (streamingText && i === streamingText.length - 1) {
                            return (
                              <span key={i}>
                                <span className="text-agentfi-text">{char}</span>
                                <span className="inline-block w-1.5 h-4 bg-white ml-0.5 animate-pulse" />
                              </span>
                            );
                          }
                          // Colorize JSON-like syntax
                          if (char === '"' || char === "'") {
                            return <span key={i} className="text-emerald-400">{char}</span>;
                          }
                          if (char === '{' || char === '}' || char === '[' || char === ']') {
                            return <span key={i} className="text-zinc-400">{char}</span>;
                          }
                          if (char === ':') {
                            return <span key={i} className="text-zinc-500">{char}</span>;
                          }
                          return <span key={i}>{char}</span>;
                        })}
                      </code>
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Stats footer */}
            {(hasOutput || isRunning) && (
              <div className="flex items-center gap-4 px-4 py-2.5 border-t border-agentfi-border bg-agentfi-bg-secondary shrink-0">
                <div className="flex items-center gap-1.5 text-[10px] text-agentfi-text-muted">
                  <Cpu className="size-3" />
                  <span className="font-mono tabular-nums">{tokensUsed !== null ? tokensUsed.toLocaleString() : '—'}</span>
                  <span>tokens</span>
                </div>
                <Separator orientation="vertical" className="h-3 bg-agentfi-border" />
                <div className="flex items-center gap-1.5 text-[10px] text-agentfi-text-muted">
                  <Coins className="size-3" />
                  <span className="font-mono tabular-nums">${cost !== null ? cost.toFixed(4) : '—'}</span>
                </div>
                <Separator orientation="vertical" className="h-3 bg-agentfi-border" />
                <div className="flex items-center gap-1.5 text-[10px] text-agentfi-text-muted">
                  <Clock className="size-3" />
                  <span className="font-mono tabular-nums">{duration !== null ? `${duration.toFixed(1)}s` : '—'}</span>
                </div>
                {hasOutput && (
                  <>
                    <Separator orientation="vertical" className="h-3 bg-agentfi-border" />
                    <span className="text-[10px] text-agentfi-text-muted">
                      {selectedAgent.emoji} {selectedAgent.name}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
