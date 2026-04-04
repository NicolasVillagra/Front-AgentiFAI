'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Shield, Wrench, Clock, Activity, Zap,
  ArrowUpRight, ArrowRight, Play, Send, Cpu,
  CheckCircle2, Loader2, Circle, MessageSquare,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn, getRiskColor } from '@/lib/utils';
import { useAgentStore } from '@/store/agentStore';
import type { CreationResult } from './CreationProgress';

// -----------------------------------------------------------
// Mock agents with prompts for idle state
// -----------------------------------------------------------
const MOCK_AGENTS = [
  {
    name: 'SOL Guardian',
    prompt: 'Monitor SOL price and automatically buy when it drops 5%, with stop-loss at -10%. Send alerts to my wallet.',
    description: 'Price monitoring with automated DCA and alerts.',
    tags: ['Trading', 'DeFi'],
    status: 'running' as const,
    lastRun: '12s ago',
    successRate: 98.2,
  },
  {
    name: 'Token Researcher',
    prompt: 'Research trending tokens across Solana DEXs daily. Compare liquidity, volume, and social signals. Send a report every morning.',
    description: 'Multi-DEX analysis with daily alpha reports.',
    tags: ['Research', 'Analytics'],
    status: 'running' as const,
    lastRun: '3m ago',
    successRate: 94.7,
  },
  {
    name: 'Wallet Watchdog',
    prompt: 'Watch my wallet 24/7 for suspicious transactions, unauthorized token transfers, and unusual signing activity. Alert me immediately.',
    description: 'Real-time security monitoring for your wallet.',
    tags: ['Security', 'Monitoring'],
    status: 'paused' as const,
    lastRun: '2h ago',
    successRate: 100,
  },
];

// -----------------------------------------------------------
// Build phases for creating state tracker
// -----------------------------------------------------------
type PhaseId = 'guardian' | 'designer' | 'tester' | 'deployer';

const PHASES: { id: PhaseId; label: string; description: string }[] = [
  { id: 'guardian', label: 'Safety Check', description: 'Analyzing constraints and permissions' },
  { id: 'designer', label: 'Architecture', description: 'Generating config and tools' },
  { id: 'tester', label: 'Testing', description: 'Running validation suite' },
  { id: 'deployer', label: 'Deploying', description: 'Creating wallet and NFT identity' },
];

// -----------------------------------------------------------
// Simulated live activity events for complete state
// -----------------------------------------------------------
const MOCK_EVENTS = [
  { type: 'execution' as const, text: 'Checking SOL price...', time: 'now' },
  { type: 'success' as const, text: 'Price stable — no action needed', time: '30s ago' },
  { type: 'execution' as const, text: 'Scanning wallet activity...', time: '1m ago' },
  { type: 'success' as const, text: 'All clear — no suspicious activity', time: '1m ago' },
  { type: 'info' as const, text: 'Next run in 28 seconds', time: '1m ago' },
  { type: 'success' as const, text: 'Alert delivered to wallet', time: '2m ago' },
  { type: 'execution' as const, text: 'Running scheduled analysis...', time: '3m ago' },
  { type: 'success' as const, text: 'Trade executed: +0.42 SOL profit', time: '4m ago' },
];

// -----------------------------------------------------------
// Props
// -----------------------------------------------------------
interface AgentPreviewProps {
  creationState: 'idle' | 'creating' | 'complete';
  result?: CreationResult | null;
}

interface AgentPreviewPropsWithPhase extends AgentPreviewProps {
  currentPhase?: PhaseId | null;
}

// -----------------------------------------------------------
// Main AgentPreview component
// -----------------------------------------------------------
export function AgentPreview({ creationState, result }: AgentPreviewProps) {
  return (
    <div className="glass-card p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <Bot className="w-4 h-4 text-zinc-500" />
        <h3 className="text-sm font-semibold text-agentfi-text">Agent Preview</h3>
      </div>

      <div className="custom-scrollbar max-h-[500px] overflow-y-auto pr-1">
        <AnimatePresence mode="wait">
          {creationState === 'idle' && <IdlePreview key="idle" />}
          {creationState === 'creating' && <CreatingPreview key="creating" result={result} />}
          {creationState === 'complete' && <CompletePreview key="complete" result={result} />}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ============================================================
// IDLE STATE — Interactive examples that pre-fill the prompt
// ============================================================
function IdlePreview() {
  const setCreationPrompt = useAgentStore((s) => s.setCreationPrompt);

  const handleSelect = useCallback(
    (prompt: string) => {
      setCreationPrompt(prompt);
    },
    [setCreationPrompt]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-2.5"
    >
      <p className="text-[10px] text-agentfi-text-muted mb-3 uppercase tracking-widest font-medium">
        Quick start templates
      </p>

      {MOCK_AGENTS.map((agent, i) => (
        <motion.button
          key={agent.name}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: i * 0.08 }}
          onClick={() => handleSelect(agent.prompt)}
          className={cn(
            'w-full text-left glass-card p-3 cursor-pointer',
            'hover:border-zinc-600 transition-all duration-200 group',
            'active:scale-[0.98]'
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <StatusDot status={agent.status} />
              <span className="text-xs font-semibold text-agentfi-text group-hover:text-white transition-colors">
                {agent.name}
              </span>
            </div>
            <ArrowUpRight className="w-3 h-3 text-zinc-600 group-hover:text-zinc-400 transition-colors" />
          </div>

          {/* Description */}
          <p className="text-[11px] text-agentfi-text-secondary leading-relaxed mb-2">
            {agent.description}
          </p>

          {/* Footer: tags + stats */}
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5">
              {agent.tags.map((tag) => (
                <Badge
                  key={tag}
                  className="text-[9px] px-1.5 py-0 bg-agentfi-border/40 text-agentfi-text-muted border-0"
                >
                  {tag}
                </Badge>
              ))}
            </div>
            <span className="text-[9px] text-agentfi-text-muted">{agent.successRate}% success</span>
          </div>
        </motion.button>
      ))}

      <p className="text-[10px] text-agentfi-text-muted text-center mt-3 pt-3 border-t border-agentfi-border">
        Click a template to pre-fill the prompt
      </p>
    </motion.div>
  );
}

// ============================================================
// CREATING STATE — Live build tracker synced with terminal
// ============================================================
function CreatingPreview({ result }: { result?: CreationResult | null }) {
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [phaseStatus, setPhaseStatus] = useState<Record<PhaseId, 'pending' | 'running' | 'complete'>>({
    guardian: 'running',
    designer: 'pending',
    tester: 'pending',
    deployer: 'pending',
  });
  const resultRef = useRef(result);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!result) return;

    if (!mountedRef.current) {
      mountedRef.current = true;
    }

    if (result !== resultRef.current) {
      resultRef.current = result;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];

    // Phase timings synced with terminal
    const phaseTimes: Record<PhaseId, number> = {
      guardian: 3500,
      designer: 9000,
      tester: 14500,
      deployer: 19500,
    };

    // Start running
    timers.push(setTimeout(() => {
      setPhaseStatus((prev) => ({ ...prev, guardian: 'running' }));
    }, 100));

    // Complete guardian
    timers.push(setTimeout(() => {
      setPhaseStatus((prev) => ({ ...prev, guardian: 'complete', designer: 'running' }));
      setCurrentPhaseIndex(1);
    }, phaseTimes.guardian));

    // Complete designer
    timers.push(setTimeout(() => {
      setPhaseStatus((prev) => ({ ...prev, designer: 'complete', tester: 'running' }));
      setCurrentPhaseIndex(2);
    }, phaseTimes.designer));

    // Complete tester
    timers.push(setTimeout(() => {
      setPhaseStatus((prev) => ({ ...prev, tester: 'complete', deployer: 'running' }));
      setCurrentPhaseIndex(3);
    }, phaseTimes.tester));

    // Complete deployer
    timers.push(setTimeout(() => {
      setPhaseStatus((prev) => ({ ...prev, deployer: 'complete' }));
    }, phaseTimes.deployer));

    return () => timers.forEach(clearTimeout);
  }, [result]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      {/* Agent being born */}
      {result?.agentName && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/50"
        >
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center">
              <Bot className="w-5 h-5 text-zinc-300" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-amber-400 animate-pulse border-2 border-zinc-900" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-agentfi-text">{result.agentName}</h4>
            <p className="text-[10px] text-agentfi-text-muted">Initializing...</p>
          </div>
        </motion.div>
      )}

      {/* Phase tracker */}
      <div className="space-y-0">
        {PHASES.map((phase, i) => {
          const status = phaseStatus[phase.id];
          const isActive = i === currentPhaseIndex && status === 'running';

          return (
            <div key={phase.id} className="flex items-start gap-3">
              {/* Timeline */}
              <div className="flex flex-col items-center pt-1">
                <div className="relative">
                  <div
                    className={cn(
                      'w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300',
                      status === 'complete'
                        ? 'bg-emerald-500/20'
                        : isActive
                          ? 'bg-amber-500/20'
                          : 'bg-zinc-800'
                    )}
                  >
                    {status === 'complete' ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    ) : isActive ? (
                      <Loader2 className="w-3 h-3 text-amber-400 animate-spin" />
                    ) : (
                      <Circle className="w-3 h-3 text-zinc-700" />
                    )}
                  </div>
                </div>
                {/* Connector line */}
                {i < PHASES.length - 1 && (
                  <div
                    className={cn(
                      'w-px h-6 mt-1 transition-colors duration-300',
                      status === 'complete' ? 'bg-emerald-500/30' : 'bg-zinc-800'
                    )}
                  />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 pb-4">
                <p
                  className={cn(
                    'text-xs font-medium transition-colors duration-300',
                    status === 'complete'
                      ? 'text-agentfi-text'
                      : isActive
                        ? 'text-agentfi-text'
                        : 'text-agentfi-text-muted'
                  )}
                >
                  {phase.label}
                </p>
                <p className="text-[10px] text-agentfi-text-muted">{phase.description}</p>
              </div>

              {/* Status badge */}
              <div className="pt-0.5">
                {status === 'complete' && (
                  <Badge className="text-[9px] px-1.5 py-0 bg-emerald-500/10 text-emerald-400 border-0">
                    Done
                  </Badge>
                )}
                {isActive && (
                  <Badge className="text-[9px] px-1.5 py-0 bg-amber-500/10 text-amber-400 border-0 animate-pulse">
                    Active
                  </Badge>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tools generating */}
      {result && result.tools.length > 0 && (
        <div className="pt-2 border-t border-agentfi-border space-y-2">
          <div className="flex items-center gap-1.5">
            <Wrench className="w-3 h-3 text-agentfi-text-muted" />
            <span className="text-[10px] text-agentfi-text-muted uppercase tracking-wider font-medium">
              Tools
            </span>
          </div>
          {result.tools.map((tool) => (
            <motion.div
              key={tool.name}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-zinc-900/40"
            >
              <div className="flex items-center gap-2">
                <Cpu className="w-3 h-3 text-zinc-500" />
                <span className="text-[11px] font-medium text-agentfi-text">{tool.name}</span>
              </div>
              <Badge className="text-[8px] px-1.5 py-0 bg-emerald-500/10 text-emerald-400 border-0">
                Ready
              </Badge>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ============================================================
// COMPLETE STATE — Live agent profile with activity feed
// ============================================================
function CompletePreview({ result }: { result?: CreationResult | null }) {
  const [events, setEvents] = useState<typeof MOCK_EVENTS>([]);
  const [isRunning, setIsRunning] = useState(true);
  const resultRef = useRef(result);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    if (!result) return;
    resultRef.current = result;

    // Load initial events staggered
    const timers: ReturnType<typeof setTimeout>[] = [];
    MOCK_EVENTS.forEach((event, i) => {
      timers.push(setTimeout(() => {
        setEvents((prev) => [event, ...prev]);
      }, i * 200));
    });

    return () => timers.forEach(clearTimeout);
  }, [result]);

  // Simulate new events appearing
  useEffect(() => {
    if (!isRunning) return;

    const newEvents = [
      { type: 'execution' as const, text: 'Checking market conditions...', time: 'now' },
      { type: 'success' as const, text: 'SOL price: $189.15 (+1.2%)', time: 'now' },
      { type: 'info' as const, text: 'No threshold triggers active', time: 'now' },
      { type: 'success' as const, text: 'Wallet scan complete — all safe', time: 'now' },
    ];

    let eventIdx = 0;

    intervalRef.current = setInterval(() => {
      const event = newEvents[eventIdx % newEvents.length];
      setEvents((prev) => [{ ...event, time: 'now' }, ...prev.slice(0, 7)]);
      eventIdx++;
    }, 4000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  if (!result) return null;

  const togglePause = () => setIsRunning((prev) => !prev);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-4"
    >
      {/* Agent identity */}
      <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/50">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-xl bg-zinc-800 flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div
              className={cn(
                'absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-zinc-900',
                isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              )}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-agentfi-text">{result.agentName}</h4>
              <Badge className="text-[9px] px-1.5 py-0 bg-emerald-500/10 text-emerald-400 border-0">
                {isRunning ? 'Live' : 'Paused'}
              </Badge>
            </div>
            <p className="text-[10px] text-agentfi-text-muted mt-0.5 truncate">
              {result.agentDescription}
            </p>
          </div>
        </div>

        {/* Quick stats row */}
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-agentfi-border/60">
          <div className="flex items-center gap-1.5">
            <Shield className="w-3 h-3 text-agentfi-text-muted" />
            <Badge className={cn('text-[9px] px-1.5 py-0 border rounded-md', getRiskColor(result.riskLevel))}>
              {result.riskLevel}
            </Badge>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3 h-3 text-agentfi-text-muted" />
            <span className="text-[10px] text-agentfi-text-muted">{result.schedule}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Wrench className="w-3 h-3 text-agentfi-text-muted" />
            <span className="text-[10px] text-agentfi-text-muted">{result.tools.length} tools</span>
          </div>
        </div>
      </div>

      {/* Activity feed */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Activity className="w-3 h-3 text-agentfi-text-muted" />
            <span className="text-[10px] text-agentfi-text-muted uppercase tracking-wider font-medium">
              Live Activity
            </span>
          </div>
          <button
            onClick={togglePause}
            className="flex items-center gap-1 text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            {isRunning ? (
              <>
                <Circle className="w-2.5 h-2.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-2.5 h-2.5" />
                Resume
              </>
            )}
          </button>
        </div>

        <div className="space-y-1 max-h-[140px] overflow-y-auto custom-scrollbar">
          <AnimatePresence initial={false}>
            {events.map((event, i) => (
              <motion.div
                key={`${event.text}-${i}`}
                initial={{ opacity: 0, y: -4, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                transition={{ duration: 0.2 }}
                className="flex items-start gap-2 px-2 py-1.5 rounded-md hover:bg-zinc-900/40 transition-colors"
              >
                {event.type === 'execution' && (
                  <Loader2 className="w-3 h-3 text-zinc-500 animate-spin mt-0.5 flex-shrink-0" />
                )}
                {event.type === 'success' && (
                  <CheckCircle2 className="w-3 h-3 text-emerald-400/70 mt-0.5 flex-shrink-0" />
                )}
                {event.type === 'info' && (
                  <MessageSquare className="w-3 h-3 text-zinc-500 mt-0.5 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-[11px] leading-relaxed',
                    event.type === 'success' ? 'text-zinc-400' : 'text-zinc-500'
                  )}>
                    {event.text}
                  </p>
                </div>
                <span className="text-[9px] text-zinc-600 flex-shrink-0">{event.time}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Tools list */}
      <div className="pt-2 border-t border-agentfi-border space-y-1.5">
        <span className="text-[10px] text-agentfi-text-muted uppercase tracking-wider font-medium">
          Tools
        </span>
        {result.tools.map((tool) => (
          <div
            key={tool.name}
            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-zinc-900/40"
          >
            <div className="flex items-center gap-2">
              <Zap className="w-3 h-3 text-zinc-500" />
              <div>
                <span className="text-[11px] font-medium text-agentfi-text">{tool.name}</span>
                <p className="text-[9px] text-agentfi-text-muted">{tool.description}</p>
              </div>
            </div>
            <Badge className="text-[8px] px-1.5 py-0 bg-emerald-500/10 text-emerald-400 border-0">
              Active
            </Badge>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------
// Shared helpers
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
