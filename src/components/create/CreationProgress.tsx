'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Wrench, FlaskConical, Rocket, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import type { CreationStepName, StepStatus, CreationStep } from '@/types';
import { cn, generateId, generateMockAddress, generateAgentName, delay } from '@/lib/utils';

// -----------------------------------------------------------
// Step metadata
// -----------------------------------------------------------
interface StepMeta {
  step: CreationStepName;
  label: string;
  icon: typeof Shield;
}

const STEP_META: StepMeta[] = [
  { step: 'guardian', label: 'Guardian', icon: Shield },
  { step: 'designer', label: 'Designer', icon: Wrench },
  { step: 'tester', label: 'Tester', icon: FlaskConical },
  { step: 'deployer', label: 'Deployer', icon: Rocket },
];

// -----------------------------------------------------------
// Simulated tools for the designer step
// -----------------------------------------------------------
const SIMULATED_TOOLS = [
  { name: 'Price Monitor', description: 'Track token prices in real-time' },
  { name: 'Trade Executor', description: 'Execute buy/sell on DEX' },
  { name: 'Alert Notifier', description: 'Send notifications via wallet' },
];

// -----------------------------------------------------------
// Exposed simulation result (for AgentPreview and onComplete)
// -----------------------------------------------------------
export interface CreationResult {
  agentId: string;
  agentName: string;
  agentDescription: string;
  walletAddress: string;
  nftMintAddress: string;
  riskLevel: 'low' | 'medium' | 'high';
  schedule: string;
  tools: { name: string; description: string }[];
}

interface CreationProgressProps {
  onComplete: (result: CreationResult) => void;
  prompt: string;
}

// -----------------------------------------------------------
// Status badge component
// -----------------------------------------------------------
function StatusBadge({ status }: { status: StepStatus }) {
  const config: Record<StepStatus, { label: string; className: string }> = {
    pending: { label: 'Pending', className: 'text-agentfi-text-muted bg-agentfi-border/30' },
    running: { label: 'Running', className: 'text-agentfi-purple bg-purple-500/10' },
    complete: { label: 'Complete', className: 'text-agentfi-green bg-emerald-500/10' },
    failed: { label: 'Failed', className: 'text-agentfi-red bg-red-500/10' },
  };

  const { label, className } = config[status];

  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium', className)}>
      {status === 'running' && <Loader2 className="w-3 h-3 animate-spin" />}
      {status === 'complete' && <CheckCircle2 className="w-3 h-3" />}
      {status === 'failed' && <AlertCircle className="w-3 h-3" />}
      {label}
    </span>
  );
}

// -----------------------------------------------------------
// Single step row
// -----------------------------------------------------------
function StepRow({
  stepMeta,
  stepData,
  index,
}: {
  stepMeta: StepMeta;
  stepData: CreationStep;
  index: number;
}) {
  const Icon = stepMeta.icon;
  const borderColor =
    stepData.status === 'running'
      ? 'border-l-purple-500'
      : stepData.status === 'complete'
        ? 'border-l-emerald-500'
        : stepData.status === 'failed'
          ? 'border-l-red-500'
          : 'border-l-agentfi-border';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: index * 0.2 }}
      className="relative"
    >
      {stepData.status === 'running' && (
        <div className="animated-gradient-border">
          <div className="bg-agentfi-card p-4 rounded-xl">
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                <Icon className="w-5 h-5 text-agentfi-purple" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-semibold text-agentfi-text">{stepMeta.label}</span>
                  <StatusBadge status={stepData.status} />
                </div>
                <p className="text-sm text-agentfi-text-secondary">{stepData.message}</p>
                {stepData.data && (
                  <div className="mt-2 space-y-1">
                    {Object.entries(stepData.data).map(([key, value]) => (
                      <div key={key} className="flex items-center gap-2 text-xs">
                        <span className="text-agentfi-text-muted">{key}:</span>
                        <span className="font-mono text-agentfi-cyan">
                          {typeof value === 'string' ? value : JSON.stringify(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {stepData.status !== 'running' && (
        <div className={cn('border-l-2 p-4 rounded-xl bg-agentfi-card/60', borderColor)}>
          <div className="flex items-start gap-3">
            <div className="mt-0.5">
              <Icon
                className={cn('w-5 h-5', {
                  'text-agentfi-text-muted': stepData.status === 'pending',
                  'text-emerald-400': stepData.status === 'complete',
                  'text-red-400': stepData.status === 'failed',
                })}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={cn('text-sm font-semibold', {
                    'text-agentfi-text-muted': stepData.status === 'pending',
                    'text-agentfi-text': stepData.status !== 'pending',
                  })}
                >
                  {stepMeta.label}
                </span>
                <StatusBadge status={stepData.status} />
              </div>
              <p
                className={cn('text-sm', {
                  'text-agentfi-text-muted': stepData.status === 'pending',
                  'text-agentfi-text-secondary': stepData.status === 'running',
                  'text-agentfi-text-secondary': stepData.status !== 'pending' && stepData.status !== 'running',
                })}
              >
                {stepData.message}
              </p>
              {stepData.data && (
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 space-y-1"
                  >
                    {Object.entries(stepData.data).map(([key, value]) => (
                      <div key={key} className="flex items-center gap-2 text-xs slide-in-bottom">
                        <span className="text-agentfi-text-muted">{key}:</span>
                        <span className="font-mono text-agentfi-cyan">
                          {typeof value === 'string' ? value : JSON.stringify(value)}
                        </span>
                      </div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// -----------------------------------------------------------
// Main CreationProgress component
// -----------------------------------------------------------
export function CreationProgress({ onComplete, prompt }: CreationProgressProps) {
  const [steps, setSteps] = useState<CreationStep[]>([
    { step: 'guardian', status: 'pending', message: 'Waiting to start...', data: null },
    { step: 'designer', status: 'pending', message: 'Waiting to start...', data: null },
    { step: 'tester', status: 'pending', message: 'Waiting to start...', data: null },
    { step: 'deployer', status: 'pending', message: 'Waiting to start...', data: null },
  ]);

  const hasCompleted = useRef(false);
  const resultRef = useRef<CreationResult | null>(null);

  const updateStep = useCallback((index: number, update: Partial<CreationStep>) => {
    setSteps((prev) =>
      prev.map((s, i) => (i === index ? { ...s, ...update } : s))
    );
  }, []);

  useEffect(() => {
    let cancelled = false;

    // Generate the final result upfront so it's consistent
    const agentId = generateId();
    const agentName = generateAgentName();
    const walletAddress = generateMockAddress();
    const nftMintAddress = generateMockAddress();
    const riskLevel = (['low', 'medium'] as const)[Math.floor(Math.random() * 2)];

    resultRef.current = {
      agentId,
      agentName,
      agentDescription: prompt.slice(0, 120) + (prompt.length > 120 ? '...' : ''),
      walletAddress,
      nftMintAddress,
      riskLevel,
      schedule: 'Every 30 seconds',
      tools: SIMULATED_TOOLS,
    };

    const runSimulation = async () => {
      // ---- Step 1: Guardian (2s) ----
      updateStep(0, { status: 'running', message: 'Analyzing safety constraints...' });
      await delay(1200);
      if (cancelled) return;
      updateStep(0, { message: 'Checking wallet permission scopes...' });
      await delay(800);
      if (cancelled) return;
      updateStep(0, {
        status: 'complete',
        message: 'All safety constraints passed',
        data: { riskLevel, constraintsChecked: '12' },
      });

      // ---- Step 2: Designer (3s) ----
      updateStep(1, { status: 'running', message: 'Designing agent architecture...' });
      await delay(1000);
      if (cancelled) return;
      updateStep(1, { message: 'Generating tools...' });
      await delay(600);
      if (cancelled) return;
      // Add tools one by one
      for (let i = 0; i < SIMULATED_TOOLS.length; i++) {
        if (cancelled) return;
        updateStep(1, {
          message: `Generating tools... ${i + 1}/${SIMULATED_TOOLS.length}`,
          data: {
            tools: SIMULATED_TOOLS.slice(0, i + 1).map((t) => t.name),
          },
        });
        await delay(500);
      }
      if (cancelled) return;
      updateStep(1, {
        status: 'complete',
        message: 'Agent architecture designed',
        data: {
          tools: SIMULATED_TOOLS.map((t) => t.name),
          name: agentName,
          schedule: 'Every 30 seconds',
        },
      });

      // ---- Step 3: Tester (3s) ----
      updateStep(2, { status: 'running', message: 'Testing tools... 0/3' });
      for (let i = 1; i <= 3; i++) {
        if (cancelled) return;
        await delay(1000);
        updateStep(2, { message: `Testing tools... ${i}/3 ✓` });
      }
      if (cancelled) return;
      updateStep(2, {
        status: 'complete',
        message: 'All 3 tools tested successfully',
        data: { testsPassed: '3/3', testDuration: '2.8s' },
      });

      // ---- Step 4: Deployer (2s) ----
      updateStep(3, { status: 'running', message: 'Creating Solana wallet...' });
      await delay(1000);
      if (cancelled) return;
      updateStep(3, {
        message: 'Minting identity NFT...',
        data: { walletAddress },
      });
      await delay(800);
      if (cancelled) return;
      updateStep(3, {
        status: 'complete',
        message: 'Agent deployed successfully',
        data: { walletAddress, nftMint: nftMintAddress },
      });

      if (!cancelled && !hasCompleted.current) {
        hasCompleted.current = true;
        await delay(400);
        if (!cancelled && resultRef.current) {
          onComplete(resultRef.current);
        }
      }
    };

    runSimulation();

    return () => {
      cancelled = true;
    };
  }, [prompt, updateStep, onComplete]);

  const completedCount = steps.filter((s) => s.status === 'complete').length;
  const progressPercent = (completedCount / steps.length) * 100;

  return (
    <div className="space-y-4">
      {/* Progress header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 text-agentfi-purple animate-spin" />
          <span className="text-sm font-medium text-agentfi-text">
            Deploying Agent...
          </span>
        </div>
        <span className="text-xs text-agentfi-text-muted">
          {completedCount}/{steps.length} steps
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-agentfi-border rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-purple-600 to-cyan-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {/* Steps */}
      <div className="space-y-3 mt-6">
        {steps.map((stepData, index) => (
          <StepRow
            key={stepData.step}
            stepMeta={STEP_META[index]}
            stepData={stepData}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
