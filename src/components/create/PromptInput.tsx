'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, ArrowRight, RefreshCw, Wallet, Bot,
  Shield, Clock, Wrench, Activity, Play,
  Send, CheckCircle2, Cpu, Sparkles, Brain,
  Loader2, HelpCircle, X,
} from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useAgentStore } from '@/store/agentStore';
import { useToast } from '@/hooks/use-toast';
import { cn, getRiskColor } from '@/lib/utils';
import { CreationProgress, type CreationResult } from './CreationProgress';
import { AgentPreview } from './AgentPreview';

const MAX_CHARS = 2000;

// ============================================================
// Types
// ============================================================
interface ClarificationQuestion {
  id: string;
  question: string;
  suggestions: string[];
}

type InternalState = 'idle' | 'analyzing' | 'clarifying' | 'creating' | 'complete';

// ============================================================
// Main PromptInput component
// ============================================================
export function PromptInput() {
  const [internalState, setInternalState] = useState<InternalState>('idle');
  const [creationResult, setCreationResult] = useState<CreationResult | null>(null);
  const [questions, setQuestions] = useState<ClarificationQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [enhancedPrompt, setEnhancedPrompt] = useState('');
  const [analysisError, setAnalysisError] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const {
    walletAddress,
    creationPrompt,
    setCreationPrompt,
    clearCreationPrompt,
    setSelectedAgent,
  } = useAgentStore();

  const { toast } = useToast();

  // ----------------------------------------------------------
  // Deploy: analyze prompt → clarify → create
  // ----------------------------------------------------------
  const handleDeploy = useCallback(async () => {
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

    // Step 1: Analyze prompt for clarification
    setInternalState('analyzing');
    setAnalysisError(false);
    setAnswers({});

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/analyze-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: creationPrompt }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`API returned ${res.status}`);
      }

      const data = await res.json();

      // Check if aborted after fetch
      if (controller.signal.aborted) return;

      if (data.questions && data.questions.length > 0) {
        // Show clarifying questions
        setQuestions(data.questions);
        setInternalState('clarifying');
      } else {
        // No questions needed — go straight to creating
        setInternalState('creating');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      // On error, proceed to creating anyway
      console.error('Prompt analysis failed:', err);
      setAnalysisError(true);
      setInternalState('creating');
    }
  }, [walletAddress, creationPrompt, toast]);

  // ----------------------------------------------------------
  // Proceed with clarifications
  // ----------------------------------------------------------
  const handleContinueWithAnswers = useCallback(() => {
    // Build enhanced prompt with answers appended
    const originalPrompt = creationPrompt;
    let enhanced = originalPrompt;

    for (const q of questions) {
      const answer = answers[q.id]?.trim();
      if (answer) {
        enhanced += `\n\n${q.question} ${answer}`;
      }
    }

    setEnhancedPrompt(enhanced);
    setInternalState('creating');
  }, [creationPrompt, questions, answers]);

  // ----------------------------------------------------------
  // Skip clarifications
  // ----------------------------------------------------------
  const handleProceedAnyway = useCallback(() => {
    setEnhancedPrompt('');
    setInternalState('creating');
  }, []);

  // ----------------------------------------------------------
  // Back to idle
  // ----------------------------------------------------------
  const handleBackToIdle = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setInternalState('idle');
    setQuestions([]);
    setAnswers({});
    setEnhancedPrompt('');
    setAnalysisError(false);
  }, []);

  // ----------------------------------------------------------
  // Handle answer change
  // ----------------------------------------------------------
  const handleAnswerChange = useCallback((qId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
  }, []);

  // ----------------------------------------------------------
  // Click suggestion pill
  // ----------------------------------------------------------
  const handleSuggestionClick = useCallback((qId: string, suggestion: string) => {
    setAnswers((prev) => {
      const current = prev[qId] || '';
      // Toggle off if already selected
      if (current === suggestion) {
        return { ...prev, [qId]: '' };
      }
      return { ...prev, [qId]: suggestion };
    });
  }, []);

  // ----------------------------------------------------------
  // Creation complete
  // ----------------------------------------------------------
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
    setQuestions([]);
    setAnswers({});
    setEnhancedPrompt('');
    clearCreationPrompt();
  }, [clearCreationPrompt]);

  // The prompt used for creation
  const effectivePrompt = enhancedPrompt || creationPrompt;

  // Preview state mapping
  const previewState: 'idle' | 'creating' | 'complete' =
    internalState === 'complete'
      ? 'complete'
      : internalState === 'creating'
        ? 'creating'
        : 'idle';

  return (
    <div className="w-full max-w-6xl mx-auto">
      <AnimatePresence mode="wait">
        {/* ---- IDLE STATE ---- */}
        {(internalState === 'idle') && (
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

        {/* ---- ANALYZING STATE ---- */}
        {(internalState === 'analyzing') && (
          <motion.div
            key="analyzing"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-5 gap-6"
          >
            {/* Left: Analyzing UI */}
            <div className="lg:col-span-3 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-agentfi-text mb-2">
                  What should your agent do?
                </h2>
                <p className="text-agentfi-text-secondary">
                  Describe in plain English what you want your AI agent to do.
                </p>
              </div>

              {/* Prompt preview (read-only) */}
              <div className="relative">
                <div className="min-h-[200px] bg-agentfi-bg border-agentfi-border rounded-xl p-4 text-agentfi-text text-sm leading-relaxed opacity-60">
                  {creationPrompt}
                </div>
              </div>

              {/* Thinking state */}
              <AnalyzingCard />
            </div>

            {/* Right: Agent Preview sidebar */}
            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-6">
                <AgentPreview creationState={previewState} result={creationResult} />
              </div>
            </div>
          </motion.div>
        )}

        {/* ---- CLARIFYING STATE ---- */}
        {(internalState === 'clarifying') && (
          <motion.div
            key="clarifying"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-5 gap-6"
          >
            {/* Left: Clarification UI */}
            <div className="lg:col-span-3 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-agentfi-text mb-2">
                  What should your agent do?
                </h2>
                <p className="text-agentfi-text-secondary">
                  Describe in plain English what you want your AI agent to do.
                </p>
              </div>

              {/* Prompt preview (read-only) */}
              <div className="relative">
                <div className="min-h-[120px] bg-agentfi-bg border-agentfi-border rounded-xl p-4 text-agentfi-text text-sm leading-relaxed opacity-60 line-clamp-4">
                  {creationPrompt}
                </div>
              </div>

              {/* Clarification Questions */}
              <ClarificationCard
                questions={questions}
                answers={answers}
                onAnswerChange={handleAnswerChange}
                onSuggestionClick={handleSuggestionClick}
                onContinue={handleContinueWithAnswers}
                onProceedAnyway={handleProceedAnyway}
                onBack={handleBackToIdle}
              />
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
                    {effectivePrompt}
                  </p>
                </div>
              </div>

              <CreationProgress onComplete={handleComplete} prompt={effectivePrompt} />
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

// ============================================================
// Analyzing Card — AI thinking state
// ============================================================
function AnalyzingCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card p-6"
    >
      <div className="flex items-start gap-4">
        {/* AI brain icon */}
        <div className="flex-shrink-0">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Brain className="w-6 h-6 text-amber-400" />
            </div>
            {/* Pulsing ring */}
            <motion.div
              className="absolute inset-0 rounded-xl border border-amber-400/30"
              animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-agentfi-text">Analyzing your prompt</h3>
            <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
          </div>
          <p className="text-xs text-agentfi-text-secondary leading-relaxed">
            AI is reviewing your prompt to check if any details need clarification before deploying your agent...
          </p>

          {/* Animated dots */}
          <div className="flex items-center gap-1.5 pt-1">
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-amber-400/60"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: 0 }}
            />
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-amber-400/60"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
            />
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-amber-400/60"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================
// Clarification Card — Questions + suggestions
// ============================================================
function ClarificationCard({
  questions,
  answers,
  onAnswerChange,
  onSuggestionClick,
  onContinue,
  onProceedAnyway,
  onBack,
}: {
  questions: ClarificationQuestion[];
  answers: Record<string, string>;
  onAnswerChange: (qId: string, value: string) => void;
  onSuggestionClick: (qId: string, suggestion: string) => void;
  onContinue: () => void;
  onProceedAnyway: () => void;
  onBack: () => void;
}) {
  const answeredCount = Object.values(answers).filter((v) => v.trim().length > 0).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <HelpCircle className="w-4.5 h-4.5 text-amber-400" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-agentfi-text">Clarification Needed</h3>
            <Badge className="text-[9px] px-1.5 py-0 bg-amber-500/10 text-amber-400 border-0">
              {answeredCount}/{questions.length} answered
            </Badge>
          </div>
          <p className="text-xs text-agentfi-text-secondary mt-1 leading-relaxed">
            To build the best agent for your needs, please answer these questions or skip to proceed with defaults.
          </p>
        </div>
        <button
          onClick={onBack}
          className="flex-shrink-0 p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
          aria-label="Go back"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Divider */}
      <div className="border-t border-agentfi-border" />

      {/* Questions */}
      <div className="space-y-5">
        <AnimatePresence>
          {questions.map((q, i) => (
            <QuestionItem
              key={q.id}
              question={q}
              index={i}
              value={answers[q.id] || ''}
              onValueChange={(v) => onAnswerChange(q.id, v)}
              onSuggestionClick={(s) => onSuggestionClick(q.id, s)}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Actions */}
      <div className="border-t border-agentfi-border pt-4 space-y-3">
        <button
          onClick={onContinue}
          className={cn(
            'w-full flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold text-sm',
            'bg-white text-zinc-900 hover:bg-zinc-200 transition-colors'
          )}
        >
          <Send className="w-4 h-4" />
          Continue with Answers
        </button>
        <button
          onClick={onProceedAnyway}
          className="w-full text-xs text-agentfi-text-muted hover:text-agentfi-text-secondary transition-colors py-1"
        >
          Proceed with current prompt
        </button>
      </div>
    </motion.div>
  );
}

// ============================================================
// Question Item — individual question with input + suggestion pills
// ============================================================
function QuestionItem({
  question,
  index,
  value,
  onValueChange,
  onSuggestionClick,
}: {
  question: ClarificationQuestion;
  index: number;
  value: string;
  onValueChange: (v: string) => void;
  onSuggestionClick: (s: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, height: 0 }}
      animate={{ opacity: 1, y: 0, height: 'auto' }}
      transition={{ duration: 0.35, delay: index * 0.15, ease: 'easeOut' }}
      className="space-y-2.5 overflow-hidden"
    >
      {/* Question label */}
      <div className="flex items-start gap-2.5">
        <span className="flex-shrink-0 w-5 h-5 rounded-md bg-amber-500/10 text-amber-400 text-[10px] font-bold flex items-center justify-center mt-0.5">
          {index + 1}
        </span>
        <p className="text-sm text-agentfi-text leading-relaxed">{question.question}</p>
      </div>

      {/* Text input */}
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder="Type your answer..."
          className={cn(
            'w-full bg-agentfi-bg border border-agentfi-border rounded-lg px-3.5 py-2.5',
            'text-sm text-agentfi-text placeholder:text-agentfi-text-muted/50',
            'focus-visible:border-zinc-500 focus-visible:ring-zinc-500/20 focus-visible:outline-none',
            'transition-colors'
          )}
        />
        {value && (
          <button
            onClick={() => onValueChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-500 hover:text-zinc-300 transition-colors"
            aria-label="Clear answer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Suggestion pills */}
      <div className="flex flex-wrap gap-2 pl-7.5">
        {question.suggestions.map((suggestion) => {
          const isSelected = value === suggestion;
          return (
            <motion.button
              key={suggestion}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSuggestionClick(suggestion)}
              className={cn(
                'px-3 py-1.5 rounded-full text-[11px] font-medium border transition-all duration-200',
                isSelected
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-zinc-900/60 border-agentfi-border text-agentfi-text-secondary hover:border-zinc-600 hover:text-agentfi-text'
              )}
            >
              {isSelected && (
                <CheckCircle2 className="w-3 h-3 inline mr-1 -mt-0.5" />
              )}
              {suggestion}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

// ============================================================
// Agent Created Card — NOT a transaction receipt
// ============================================================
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
