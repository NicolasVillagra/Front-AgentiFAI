'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, CheckCircle2, ExternalLink, ArrowRight, RefreshCw, Wallet } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useAgentStore } from '@/store/agentStore';
import { useToast } from '@/hooks/use-toast';
import { AddressDisplay } from '@/components/shared/AddressDisplay';
import { cn } from '@/lib/utils';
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

        {/* ---- CREATING STATE ---- Full-width terminal */}
        {internalState === 'creating' && (
          <motion.div
            key="creating"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-5 gap-6"
          >
            {/* Left: Terminal (full width feel) */}
            <div className="lg:col-span-3">
              {/* Prompt summary */}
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

        {/* ---- COMPLETE STATE ---- */}
        {internalState === 'complete' && creationResult && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4 }}
            className="max-w-lg mx-auto"
          >
            <div className="glass-card p-6 space-y-5">
              {/* Success header */}
              <div className="flex flex-col items-center text-center space-y-3">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
                  className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center"
                >
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-agentfi-text">
                    Agent Created Successfully!
                  </h3>
                  <p className="text-sm text-agentfi-text-secondary mt-1">
                    Your autonomous AI agent is now live on Solana.
                  </p>
                </div>
              </div>

              {/* Agent details */}
              <div className="space-y-3 pt-2 border-t border-agentfi-border">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-agentfi-text-muted uppercase tracking-wider">
                    Agent Name
                  </span>
                  <span className="text-sm font-semibold gradient-text">
                    {creationResult.agentName}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-agentfi-text-muted uppercase tracking-wider">
                    Wallet Address
                  </span>
                  <AddressDisplay
                    address={creationResult.walletAddress}
                    className="text-sm"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-agentfi-text-muted uppercase tracking-wider">
                    NFT Identity
                  </span>
                  <a
                    href={`https://solscan.io/token/${creationResult.nftMintAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors"
                  >
                    View on Solscan
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-agentfi-text-muted uppercase tracking-wider">
                    Tools Active
                  </span>
                  <span className="text-sm text-agentfi-text">
                    {creationResult.tools.length} tools
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-agentfi-text-muted uppercase tracking-wider">
                    Schedule
                  </span>
                  <span className="text-sm text-agentfi-text">
                    {creationResult.schedule}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleViewDashboard}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold text-sm',
                    'bg-white text-zinc-900 hover:bg-zinc-200 transition-colors'
                  )}
                >
                  <ArrowRight className="w-4 h-4" />
                  View Dashboard
                </button>
                <button
                  onClick={handleCreateAnother}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold text-sm',
                    'bg-agentfi-border text-agentfi-text-secondary',
                    'hover:bg-agentfi-border/80 hover:text-agentfi-text transition-all'
                  )}
                >
                  <RefreshCw className="w-4 h-4" />
                  Create Another
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
