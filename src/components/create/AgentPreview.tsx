'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, CheckCircle2, Shield, Wrench, Clock, TrendingUp, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn, getRiskColor } from '@/lib/utils';
import type { CreationResult } from './CreationProgress';

// -----------------------------------------------------------
// Mock marketplace agents for idle state
// -----------------------------------------------------------
const MOCK_AGENTS = [
  {
    name: 'SOL Guardian',
    description: 'Monitors SOL price movements and executes trades based on configurable thresholds. Features stop-loss protection and DCA strategy support.',
    tags: ['Trading', 'DeFi'],
    status: 'running' as const,
    usageCount: 1247,
  },
  {
    name: 'Token Researcher',
    description: 'Researches trending tokens across Solana DEXs. Compares liquidity, volume, and social signals to generate daily alpha reports.',
    tags: ['Research', 'Analytics'],
    status: 'running' as const,
    usageCount: 892,
  },
  {
    name: 'Wallet Watchdog',
    description: 'Continuously monitors your wallet for suspicious transactions, unauthorized token transfers, and unusual signing activity.',
    tags: ['Security', 'Monitoring'],
    status: 'running' as const,
    usageCount: 2103,
  },
];

// -----------------------------------------------------------
// Typewriter effect hook
// -----------------------------------------------------------
function useTypewriter(text: string, speed: number = 60, enabled: boolean = true) {
  const [displayed, setDisplayed] = useState('');
  const indexRef = useRef(0);

  useEffect(() => {
    if (!enabled || !text) {
      // When disabled or no text, the derived return below handles it
      return undefined;
    }

    indexRef.current = 0;

    // Defer initial clear to avoid synchronous setState in effect body
    const initTimer = setTimeout(() => {
      setDisplayed('');
    }, 0);

    const interval = setInterval(() => {
      if (indexRef.current < text.length) {
        indexRef.current += 1;
        setDisplayed(text.slice(0, indexRef.current));
      } else {
        clearInterval(interval);
      }
    }, speed);

    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
    };
  }, [text, speed, enabled]);

  // If disabled or no text, derive directly
  if (!enabled || !text) {
    return text;
  }

  return displayed;
}

// -----------------------------------------------------------
// Status icon for mock agents
// -----------------------------------------------------------
function StatusDot({ status }: { status: string }) {
  const color =
    status === 'running'
      ? 'bg-emerald-400'
      : status === 'paused'
        ? 'bg-amber-400'
        : 'bg-red-400';
  const animate = status === 'running' ? 'animate-pulse' : '';

  return (
    <span className={cn('inline-block w-2 h-2 rounded-full', color, animate)} />
  );
}

// -----------------------------------------------------------
// Props
// -----------------------------------------------------------
interface AgentPreviewProps {
  creationState: 'idle' | 'creating' | 'complete';
  result?: CreationResult | null;
}

// -----------------------------------------------------------
// Main AgentPreview component
// -----------------------------------------------------------
export function AgentPreview({ creationState, result }: AgentPreviewProps) {
  return (
    <div className="glass-card p-6 h-full">
      <div className="flex items-center gap-2 mb-5">
        <Bot className="w-5 h-5 text-agentfi-purple" />
        <h3 className="text-lg font-semibold text-agentfi-text">Agent Preview</h3>
      </div>

      <div className="custom-scrollbar max-h-[480px] overflow-y-auto pr-1">
        <AnimatePresence mode="wait">
          {creationState === 'idle' && <IdlePreview key="idle" />}
          {creationState === 'creating' && <CreatingPreview key="creating" result={result} />}
          {creationState === 'complete' && <CompletePreview key="complete" result={result} />}
        </AnimatePresence>
      </div>
    </div>
  );
}

// -----------------------------------------------------------
// Idle state - show mock marketplace examples
// -----------------------------------------------------------
function IdlePreview() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-3"
    >
      <p className="text-xs text-agentfi-text-muted mb-3 uppercase tracking-wider font-medium">
        Popular agents
      </p>

      {MOCK_AGENTS.map((agent, i) => (
        <motion.div
          key={agent.name}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.1 }}
          className="glass-card p-3 cursor-pointer hover:border-agentfi-purple/30 transition-colors group"
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <StatusDot status={agent.status} />
              <span className="text-sm font-medium text-agentfi-text group-hover:text-agentfi-purple transition-colors">
                {agent.name}
              </span>
            </div>
            <span className="text-[10px] text-agentfi-text-muted">{agent.usageCount} uses</span>
          </div>
          <p className="text-xs text-agentfi-text-secondary leading-relaxed line-clamp-2 mb-2">
            {agent.description}
          </p>
          <div className="flex gap-1.5">
            {agent.tags.map((tag) => (
              <Badge
                key={tag}
                className="text-[10px] px-1.5 py-0 bg-agentfi-border/40 text-agentfi-text-muted border-0"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </motion.div>
      ))}

      <p className="text-xs text-agentfi-text-muted text-center mt-4 pt-3 border-t border-agentfi-border">
        Create your own agent to see it here
      </p>
    </motion.div>
  );
}

// -----------------------------------------------------------
// Creating state - real-time preview of agent being built
// -----------------------------------------------------------
function CreatingPreview({ result }: { result?: CreationResult | null }) {
  const agentName = useTypewriter(result?.agentName ?? '', 80, !!result?.agentName);
  const [visibleTools, setVisibleTools] = useState<number>(0);
  const [showRisk, setShowRisk] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const resultRef = useRef(result);

  useEffect(() => {
    // Skip if no result (component is rendered but waiting)
    if (!result) return;

    // If result changed, reset via timeout to avoid synchronous setState
    if (result !== resultRef.current) {
      resultRef.current = result;
      // Use a microtask to batch the resets
      const resetTimer = setTimeout(() => {
        setVisibleTools(0);
        setShowRisk(false);
        setShowSchedule(false);
      }, 0);

      const toolTimers: ReturnType<typeof setTimeout>[] = [resetTimer];

      // Stagger tools appearing
      result.tools.forEach((_, i) => {
        toolTimers.push(
          setTimeout(() => setVisibleTools(i + 1), 1500 + i * 800)
        );
      });

      // Show risk level after guardian (2s)
      toolTimers.push(setTimeout(() => setShowRisk(true), 2500));

      // Show schedule after designer (4.5s)
      toolTimers.push(setTimeout(() => setShowSchedule(true), 5000));

      return () => {
        toolTimers.forEach(clearTimeout);
      };
    }

    // Initial mount with result
    if (result && !resultRef.current) {
      resultRef.current = result;
    }

    const toolTimers: ReturnType<typeof setTimeout>[] = [];

    // Stagger tools appearing
    result.tools.forEach((_, i) => {
      toolTimers.push(
        setTimeout(() => setVisibleTools(i + 1), 1500 + i * 800)
      );
    });

    // Show risk level after guardian (2s)
    toolTimers.push(setTimeout(() => setShowRisk(true), 2500));

    // Show schedule after designer (4.5s)
    toolTimers.push(setTimeout(() => setShowSchedule(true), 5000));

    return () => {
      toolTimers.forEach(clearTimeout);
    };
  }, [result]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      {/* Agent name with typewriter */}
      {result?.agentName && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-agentfi-text typewriter-cursor">
                {agentName}
              </h4>
              <span className="text-[10px] text-agentfi-purple">Being created...</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Description */}
      {result?.agentDescription && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-xs text-agentfi-text-secondary leading-relaxed"
        >
          {result.agentDescription}
        </motion.p>
      )}

      {/* Risk Level */}
      <AnimatePresence>
        {showRisk && result && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2"
          >
            <Shield className="w-3.5 h-3.5 text-agentfi-text-muted" />
            <span className="text-xs text-agentfi-text-muted">Risk:</span>
            <Badge
              className={cn(
                'text-[10px] px-1.5 py-0 border rounded-md',
                getRiskColor(result.riskLevel)
              )}
            >
              {result.riskLevel}
            </Badge>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tools list */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Wrench className="w-3.5 h-3.5 text-agentfi-text-muted" />
          <span className="text-xs text-agentfi-text-muted font-medium uppercase tracking-wider">
            Tools
          </span>
          {result && (
            <span className="text-[10px] text-agentfi-purple">
              {visibleTools}/{result.tools.length}
            </span>
          )}
        </div>

        <AnimatePresence>
          {result?.tools.slice(0, visibleTools).map((tool, i) => (
            <motion.div
              key={tool.name}
              initial={{ opacity: 0, x: 10, height: 0 }}
              animate={{ opacity: 1, x: 0, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="glass-card p-2.5 slide-in-bottom"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-agentfi-text">{tool.name}</span>
                <Badge className="text-[9px] px-1.5 py-0 bg-emerald-500/10 text-emerald-400 border-0">
                  <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
                  Ready
                </Badge>
              </div>
              <p className="text-[10px] text-agentfi-text-muted mt-1">{tool.description}</p>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Shimmer placeholder for pending tools */}
        {result && visibleTools < result.tools.length && (
          <div className="glass-card p-2.5 shimmer h-14 rounded-xl" />
        )}
      </div>

      {/* Schedule */}
      <AnimatePresence>
        {showSchedule && result && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2 pt-2 border-t border-agentfi-border"
          >
            <Clock className="w-3.5 h-3.5 text-agentfi-text-muted" />
            <span className="text-xs text-agentfi-text-muted">Schedule:</span>
            <span className="text-xs text-agentfi-text">{result.schedule}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// -----------------------------------------------------------
// Complete state - final summary card
// -----------------------------------------------------------
function CompletePreview({ result }: { result?: CreationResult | null }) {
  if (!result) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-4"
    >
      {/* Agent header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center glow-purple">
          <Bot className="w-6 h-6 text-white" />
        </div>
        <div>
          <h4 className="text-base font-bold text-agentfi-text">{result.agentName}</h4>
          <span className="text-xs text-agentfi-green flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Deployed
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-agentfi-text-secondary leading-relaxed">
        {result.agentDescription}
      </p>

      {/* Details grid */}
      <div className="space-y-2.5 pt-2 border-t border-agentfi-border">
        <div className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-agentfi-text-muted" />
          <span className="text-xs text-agentfi-text-muted">Risk Level:</span>
          <Badge
            className={cn('text-[10px] px-1.5 py-0 border rounded-md', getRiskColor(result.riskLevel))}
          >
            {result.riskLevel}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-agentfi-text-muted" />
          <span className="text-xs text-agentfi-text-muted">Schedule:</span>
          <span className="text-xs text-agentfi-text">{result.schedule}</span>
        </div>

        <div className="flex items-center gap-2">
          <TrendingUp className="w-3.5 h-3.5 text-agentfi-text-muted" />
          <span className="text-xs text-agentfi-text-muted">Tools:</span>
          <span className="text-xs text-agentfi-text">{result.tools.length} active</span>
        </div>
      </div>

      {/* Tools list */}
      <div className="space-y-2">
        <span className="text-xs text-agentfi-text-muted font-medium uppercase tracking-wider">
          Active Tools
        </span>
        {result.tools.map((tool) => (
          <div key={tool.name} className="glass-card p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-agentfi-text">{tool.name}</span>
              <Badge className="text-[9px] px-1.5 py-0 bg-emerald-500/10 text-emerald-400 border-0">
                <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
                Tested
              </Badge>
            </div>
            <p className="text-[10px] text-agentfi-text-muted mt-1">{tool.description}</p>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-agentfi-border">
        <div className="glass-card p-2.5 text-center">
          <Eye className="w-3.5 h-3.5 text-agentfi-purple mx-auto mb-1" />
          <span className="text-[10px] text-agentfi-text-muted block">Executions</span>
          <span className="text-sm font-bold text-agentfi-text">0</span>
        </div>
        <div className="glass-card p-2.5 text-center">
          <TrendingUp className="w-3.5 h-3.5 text-agentfi-cyan mx-auto mb-1" />
          <span className="text-[10px] text-agentfi-text-muted block">Success Rate</span>
          <span className="text-sm font-bold text-agentfi-text">--</span>
        </div>
      </div>
    </motion.div>
  );
}
