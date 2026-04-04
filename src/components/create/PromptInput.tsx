'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, ArrowRight, RefreshCw, Wallet, Bot,
  Shield, Clock, Wrench, Activity, Play,
  Send, CheckCircle2, Cpu, Sparkles,
} from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useAgentStore } from '@/store/agentStore';
import { useToast } from '@/hooks/use-toast';
import { cn, getRiskColor } from '@/lib/utils';
import { CreationProgress, type CreationResult } from './CreationProgress';
import { AgentPreview } from './AgentPreview';

const MAX_CHARS = 2000;

// -----------------------------------------------------------
// Main PromptInput component
// -----------------------------------------------------------
export function PromptInput() {
  const [internalState, setInternalState] = useState<'idle' | 'creating' | 'complete'>('idle');
  const [creationResult, setCreationResult] = useState<CreationResult | null>(null);

  const {
    walletAddress,
    creationPrompt,
    setCreationPrompt,
    clearCreationPrompt,
    setSelectedAgent,
  } = useAgentStore();

  const { toast } = useToast();

  const handleDeploy = useCallback(() => {
    if (!walletAddress) {
      toast({
        title: 'Wallet Required',
        description: 'Connect your wallet first to deploy an agent.',
      });
      return;
    }
    if (!creationPrompt.trim()) {
      toast({
        title: 'Prompt Required',
        description: 'Please describe what you want your agent to do.',
      });
      return;
    }
    setInternalState('creating');
  }, [walletAddress, creationPrompt, toast]);

  const handleComplete = useCallback(
    (result: CreationResult) => {
      setCreationResult(result);
      setInternalState('complete');
    },
    []
  );

  const handleViewDashboard = useCallback(() => {
    if (creationResult) {
      setSelectedAgent(creationResult.agentId);
    }
  }, [creationResult, setSelectedAgent]);

  const handleCreateAnother = useCallback(() => {
    setInternalState('idle');
    setCreationResult(null);
    clearCreationPrompt();
  }, [clearCreationPrompt]);

  const previewState = internalState === 'complete' ? 'complete' : internalState === 'creating' ? 'creating' : 'idle';

  return (
    <div className="w-full max-w-6xl mx-auto">
      <AnimatePresence mode="wait">
        {/* ---- IDLE STATE ---- */}
        {internalState === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-5 gap-6"
          >
            {/* Left: Main input area */}
            <div className="lg:col-span-3 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-agentfi-text mb-2">
                  What should your agent do?
                </h2>
                <p className="text-agentfi-text-secondary">
                  Describe in plain English what you want your AI agent to do.
                </p>
              </div>

              <div className="relative">
                <Textarea
                  value={creationPrompt}
                  onChange={(e) => {
                    if (e.target.value.length <= MAX_CHARS) {
                      setCreationPrompt(e.target.value);
                    }
                  }}
                  placeholder={
                    'Examples:\n• Monitor SOL price and buy when it drops 5%\n• Research trending tokens and send daily reports\n• Watch my wallet and alert me on suspicious activity'
                  }
                  className={cn(
                    'min-h-[200px] bg-agentfi-bg border-agentfi-border rounded-xl p-4',
                    'text-agentfi-text resize-none placeholder:text-agentfi-text-muted/60',
                    'focus-visible:border-zinc-500 focus-visible:ring-zinc-500/20',
                    'text-sm leading-relaxed'
                  )}
                  disabled={internalState !== 'idle'}
                />
                <div className="absolute bottom-3 right-3 text-agentfi-text-muted text-sm">
                  {creationPrompt.length}/{MAX_CHARS}
                </div>
              </div>

              {!walletAddress ? (
                <button
                  onClick={() => {
                    toast({
                      title: 'Wallet Required',
                      description: 'Connect your wallet first to deploy an agent.',
                    });
                  }}
                  disabled
                  className={cn(
                    'flex items-center gap-2 rounded-xl px-8 py-3 font-semibold text-sm',
                    'bg-zinc-800 text-zinc-500 cursor-not-allowed',
                    'transition-all'
                  )}
                >
                  <Wallet className="w-4 h-4" />
                  Connect Wallet First
                </button>
              ) : (
                <button
                  onClick={handleDeploy}
                  disabled={!creationPrompt.trim()}
                  className={cn(
                    'flex items-center gap-2 rounded-xl px-8 py-3 font-semibold text-sm',
                    'bg-white text-zinc-900 hover:bg-zinc-200 transition-colors',
                    'disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none'
                  )}
                >
                  <Zap className="w-4 h-4" />
                  Deploy Agent
                </button>
              )}
            </div>

            {/* Right: Agent Preview sidebar */}
            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-6">
                <AgentPreview creationState={previewState} result={creationResult} />
              </div>
            </div>
          </motion.div>
        )}

        {/* ---- CREATING STATE ---- */}
        {internalState === 'creating' && (
          <motion.div
            key="creating"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-5 gap-6"
          >
            {/* Left: Terminal */}
            <div className="lg:col-span-3">
              <div className="mb-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Zap className="w-4 h-4 text-zinc-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-agentfi-text">Deploying from prompt</p>
                  <p className="text-xs text-agentfi-text-muted line-clamp-2 mt-0.5">
                    {creationPrompt}
                  </p>
                </div>
              </div>

              <CreationProgress onComplete={handleComplete} prompt={creationPrompt} />
            </div>

            {/* Right: Agent Preview sidebar */}
            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-6">
                <AgentPreview creationState={previewState} result={creationResult} />
              </div>
            </div>
          </motion.div>
        )}

        {/* ---- COMPLETE STATE ---- Agent creation celebration */}
        {internalState === 'complete' && creationResult && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 lg:grid-cols-5 gap-6"
          >
            {/* Left: Agent profile card */}
            <div className="lg:col-span-3">
              <AgentCreatedCard
                result={creationResult}
                onViewDashboard={handleViewDashboard}
                onCreateAnother={handleCreateAnother}
              />
            </div>

            {/* Right: Live preview */}
            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-6">
                <AgentPreview creationState={previewState} result={creationResult} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// -----------------------------------------------------------
// Agent Created Card — NOT a transaction receipt
// -----------------------------------------------------------
function AgentCreatedCard({
  result,
  onViewDashboard,
  onCreateAnother,
}: {
  result: CreationResult;
  onViewDashboard: () => void;
  onCreateAnother: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="space-y-6"
    >
      {/* Hero: Agent is alive */}
      <div className="glass-card p-8 relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 grid-pattern opacity-30 pointer-events-none" />

        <div className="relative">
          {/* Agent avatar + status */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 150, damping: 12, delay: 0.2 }}
            className="w-20 h-20 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-6 mx-auto"
          >
            <Bot className="w-10 h-10 text-white" />
          </motion.div>

          {/* Success message */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-center space-y-2"
          >
            <div className="flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h2 className="text-2xl font-bold text-agentfi-text">
                {result.agentName}
              </h2>
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
            <p className="text-sm text-agentfi-text-secondary max-w-md mx-auto">
              Your AI agent is now live and running autonomously on Solana. It will execute its tasks according to the schedule you defined.
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-400 font-medium">Running on Solana</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Agent capabilities */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-card p-5 space-y-4"
      >
        <h3 className="text-xs text-agentfi-text-muted uppercase tracking-wider font-medium">
          Agent Capabilities
        </h3>

        {/* Description */}
        <p className="text-sm text-agentfi-text-secondary leading-relaxed">
          {result.agentDescription}
        </p>

        {/* Tools grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {result.tools.map((tool, i) => (
            <motion.div
              key={tool.name}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.1 }}
              className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/50"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-zinc-800 flex items-center justify-center">
                  <Cpu className="w-3.5 h-3.5 text-zinc-400" />
                </div>
                <span className="text-xs font-semibold text-agentfi-text">{tool.name}</span>
              </div>
              <p className="text-[10px] text-agentfi-text-muted leading-relaxed">
                {tool.description}
              </p>
              <div className="flex items-center gap-1 mt-2">
                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                <span className="text-[9px] text-emerald-400">Tested & active</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Config details */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="glass-card p-5 space-y-3"
      >
        <h3 className="text-xs text-agentfi-text-muted uppercase tracking-wider font-medium">
          Configuration
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-3 rounded-lg bg-zinc-900/40 text-center">
            <Shield className="w-4 h-4 text-zinc-500 mx-auto mb-1.5" />
            <span className="text-[9px] text-agentfi-text-muted block mb-1">Risk Level</span>
            <Badge className={cn('text-[10px] px-2 py-0.5 border rounded-md', getRiskColor(result.riskLevel))}>
              {result.riskLevel}
            </Badge>
          </div>
          <div className="p-3 rounded-lg bg-zinc-900/40 text-center">
            <Clock className="w-4 h-4 text-zinc-500 mx-auto mb-1.5" />
            <span className="text-[9px] text-agentfi-text-muted block mb-1">Schedule</span>
            <span className="text-xs font-medium text-agentfi-text">{result.schedule}</span>
          </div>
          <div className="p-3 rounded-lg bg-zinc-900/40 text-center">
            <Wrench className="w-4 h-4 text-zinc-500 mx-auto mb-1.5" />
            <span className="text-[9px] text-agentfi-text-muted block mb-1">Tools</span>
            <span className="text-xs font-medium text-agentfi-text">{result.tools.length} active</span>
          </div>
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1 }}
        className="flex gap-3"
      >
        <button
          onClick={onViewDashboard}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-semibold text-sm',
            'bg-white text-zinc-900 hover:bg-zinc-200 transition-colors'
          )}
        >
          <Activity className="w-4 h-4" />
          Open Dashboard
        </button>
        <button
          onClick={onCreateAnother}
          className={cn(
            'flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-semibold text-sm',
            'bg-agentfi-border text-agentfi-text-secondary',
            'hover:bg-agentfi-border/80 hover:text-agentfi-text transition-all'
          )}
        >
          <RefreshCw className="w-4 h-4" />
          Create Another
        </button>
      </motion.div>
    </motion.div>
  );
}
