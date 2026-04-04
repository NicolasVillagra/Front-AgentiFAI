'use client';

import { useState, useCallback, useRef } from 'react';
import type { CreationStep, Agent, AgentTool, CreationStepName, StepStatus } from '@/types';
import { generateId, generateMockAddress } from '@/lib/utils';

interface UseAgentCreationReturn {
  steps: CreationStep[];
  currentStep: number;
  isCreating: boolean;
  isComplete: boolean;
  isFailed: boolean;
  createdAgent: Agent | null;
  createdTools: AgentTool[];
  error: string | null;
  progress: number;
  startCreation: (prompt: string, userWallet: string) => void;
  reset: () => void;
}

const STEP_ORDER: CreationStepName[] = ['guardian', 'designer', 'tester', 'deployer'];

const STEP_MESSAGES: Record<CreationStepName, { running: string; complete: string }> = {
  guardian: {
    running: 'Analyzing your prompt and validating agent requirements...',
    complete: 'Prompt validated. Agent requirements are safe and feasible.',
  },
  designer: {
    running: 'Designing agent architecture, personality, and tool set...',
    complete: 'Agent architecture designed. Generated 3 specialized tools.',
  },
  tester: {
    running: 'Testing agent logic and validating tool execution...',
    complete: 'All tests passed. Agent is functioning correctly.',
  },
  deployer: {
    running: 'Deploying agent to Solana blockchain and minting NFT...',
    complete: 'Agent deployed successfully! NFT certificate minted.',
  },
};

const MOCK_TOOLS: AgentTool[] = [
  {
    id: 'tool-1',
    agentId: '',
    name: 'Price Fetcher',
    description: 'Fetches real-time price data from DEX aggregators',
    tested: true,
  },
  {
    id: 'tool-2',
    agentId: '',
    name: 'Trade Executor',
    description: 'Executes swap transactions via Jupiter DEX aggregator',
    tested: true,
  },
  {
    id: 'tool-3',
    agentId: '',
    name: 'Alert Sender',
    description: 'Sends notifications via on-chain messages and email',
    tested: true,
  },
];

function createInitialSteps(): CreationStep[] {
  return STEP_ORDER.map((step) => ({
    step,
    status: 'pending' as StepStatus,
    message: '',
    data: null,
  }));
}

export function useAgentCreation(): UseAgentCreationReturn {
  const [steps, setSteps] = useState<CreationStep[]>(createInitialSteps());
  const [currentStep, setCurrentStep] = useState(0);
  const [isCreating, setIsCreating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  const [createdAgent, setCreatedAgent] = useState<Agent | null>(null);
  const [createdTools, setCreatedTools] = useState<AgentTool[]>([]);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef(false);

  const reset = useCallback(() => {
    abortRef.current = false;
    setSteps(createInitialSteps());
    setCurrentStep(0);
    setIsCreating(false);
    setIsComplete(false);
    setIsFailed(false);
    setCreatedAgent(null);
    setCreatedTools([]);
    setError(null);
  }, []);

  const startCreation = useCallback(async (prompt: string, userWallet: string) => {
    reset();
    abortRef.current = false;
    setIsCreating(true);

    const agentId = generateId();
    const now = new Date().toISOString();

    try {
      for (let i = 0; i < STEP_ORDER.length; i++) {
        if (abortRef.current) break;

        const stepName = STEP_ORDER[i];
        setCurrentStep(i);

        // Mark step as running
        setSteps((prev) =>
          prev.map((s, idx) =>
            idx === i
              ? { ...s, status: 'running' as StepStatus, message: STEP_MESSAGES[stepName].running }
              : s
          )
        );

        // Simulate work for 2-3 seconds
        const duration = 2000 + Math.random() * 1000;
        await new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, duration);
          // Check abort periodically
          const interval = setInterval(() => {
            if (abortRef.current) {
              clearTimeout(timer);
              clearInterval(interval);
              resolve();
            }
          }, 200);
        });

        if (abortRef.current) break;

        // Mark step as complete with step-specific data
        const stepData: Record<string, unknown> = {};
        if (stepName === 'designer') {
          stepData.toolsDesigned = 3;
        } else if (stepName === 'tester') {
          stepData.testsPassed = 12;
          stepData.testsTotal = 12;
        } else if (stepName === 'deployer') {
          stepData.txSignature = generateMockAddress().slice(0, 88);
          stepData.nftMint = generateMockAddress();
        }

        setSteps((prev) =>
          prev.map((s, idx) =>
            idx === i
              ? { ...s, status: 'complete' as StepStatus, message: STEP_MESSAGES[stepName].complete, data: stepData }
              : s
          )
        );
      }

      if (!abortRef.current) {
        // Create the agent
        const agent: Agent = {
          id: agentId,
          ownerWallet: userWallet,
          name: prompt.length > 30 ? prompt.slice(0, 30) + '...' : prompt,
          description: prompt,
          personality: 'Professional and analytical',
          schedule: '0 */5 * * * *',
          status: 'running',
          solanaPublicKey: generateMockAddress(),
          nftMintAddress: generateMockAddress(),
          riskLevel: 'medium',
          createdAt: now,
          updatedAt: now,
        };

        const tools = MOCK_TOOLS.map((t) => ({ ...t, agentId }));
        setCreatedAgent(agent);
        setCreatedTools(tools);
        setIsComplete(true);
      }
    } catch (err) {
      if (!abortRef.current) {
        const msg = err instanceof Error ? err.message : 'An unknown error occurred';
        setError(msg);
        setIsFailed(true);
        // Mark current step as failed
        setSteps((prev) =>
          prev.map((s, idx) =>
            idx === currentStep
              ? { ...s, status: 'failed' as StepStatus, message: `Failed: ${msg}` }
              : s
          )
        );
      }
    } finally {
      setIsCreating(false);
    }
  }, [reset, currentStep]);

  const progress = steps.filter((s) => s.status === 'complete').length / steps.length;

  return {
    steps,
    currentStep,
    isCreating,
    isComplete,
    isFailed,
    createdAgent,
    createdTools,
    error,
    progress,
    startCreation,
    reset,
  };
}
