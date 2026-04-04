'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { TerminalCanvas, type TerminalLine } from './TerminalCanvas';
import { generateId, generateMockAddress, generateAgentName } from '@/lib/utils';

// -----------------------------------------------------------
// Simulated tools
// -----------------------------------------------------------
const SIMULATED_TOOLS = [
  { name: 'price-monitor', description: 'Track token prices in real-time' },
  { name: 'trade-executor', description: 'Execute buy/sell on DEX' },
  { name: 'alert-notifier', description: 'Send notifications via wallet' },
];

const TOOL_DISPLAY_NAMES = ['Price Monitor', 'Trade Executor', 'Alert Notifier'];

// -----------------------------------------------------------
// Exposed result type (shared with AgentPreview and PromptInput)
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

// -----------------------------------------------------------
// Props
// -----------------------------------------------------------
interface CreationProgressProps {
  onComplete: (result: CreationResult) => void;
  prompt: string;
}

// -----------------------------------------------------------
// Generate terminal lines for the build simulation
// -----------------------------------------------------------
function generateTerminalLines(
  agentName: string,
  riskLevel: 'low' | 'medium',
  walletAddress: string,
  nftMintAddress: string,
  prompt: string
): TerminalLine[] {
  const lines: TerminalLine[] = [];
  let cumulativeDelay = 0;
  const addLine = (type: TerminalLine['type'], content: string, extraDelay: number, highlight?: TerminalLine['highlight']) => {
    cumulativeDelay += extraDelay;
    lines.push({
      id: `line-${lines.length}`,
      type,
      content,
      delay: cumulativeDelay,
      highlight: highlight ? [highlight] : undefined,
    });
  };
  const addBlank = (d: number) => addLine('blank', '', d);

  // ---- Header ----
  addBlank(0);
  addLine('header', '# AgentFi Deployment Pipeline', 0);
  addLine('separator', '# ────────────────────────────────────', 0);
  addBlank(0);

  // ---- Phase 1: Guardian (Safety Analysis) ----
  addLine('command', `$ agentfi guardian analyze \\`, 400);
  addLine('command', `  --prompt "${prompt.slice(0, 50)}${prompt.length > 50 ? '...' : ''}" \\`, 0);
  addLine('command', `  --wallet ${walletAddress.slice(0, 8)}...${walletAddress.slice(-4)}`, 0);
  addBlank(200);
  addLine('info', '  Loading safety constraints...      ', 600);
  addLine('info', '  Checking wallet permissions...      ', 500);
  addLine('info', '  Analyzing prompt risk factors...    ', 700);
  addLine('info', '  Validating against 12 constraints... ', 500);
  addBlank(200);
  addLine('success', `  ✓ Risk assessment: ${riskLevel.toUpperCase()}`, 0);
  addLine('success', '  ✓ All safety checks passed', 0);
  addLine('output', `  → ${riskLevel === 'low' ? '0' : '1'} warnings, 0 errors`, 0);
  addBlank(400);

  // ---- Phase 2: Designer (Architecture Generation) ----
  addLine('command', '$ agentfi designer build --agent-type autonomous', 500);
  addBlank(300);

  // Agent config block
  addLine('output', '  Generating agent configuration...', 400);
  addBlank(100);
  addLine('info', '  agent:', 0, { text: 'agent:', className: 'text-amber-400/70' });
  addLine('info', '    name: ', 200, { text: '    name: ', className: 'text-amber-400/70' });
  addLine('final', `      "${agentName}"`, 0, { text: `"${agentName}"`, className: 'text-zinc-200' });
  addLine('info', '    description: ', 100, { text: '    description: ', className: 'text-amber-400/70' });
  addLine('output', `      "${prompt.slice(0, 60)}${prompt.length > 60 ? '...' : ''}"`, 0);
  addLine('info', '    schedule: ', 150, { text: '    schedule: ', className: 'text-amber-400/70' });
  addLine('final', '      "Every 30 seconds"', 0, { text: '"Every 30 seconds"', className: 'text-zinc-200' });
  addLine('info', '    risk_level: ', 100, { text: '    risk_level: ', className: 'text-amber-400/70' });
  addLine('final', `      "${riskLevel}"`, 0, { text: `"${riskLevel}"`, className: 'text-zinc-200' });
  addLine('info', '    runtime: ', 100, { text: '    runtime: ', className: 'text-amber-400/70' });
  addLine('final', '      "solana-vm"', 0, { text: '"solana-vm"', className: 'text-zinc-200' });
  addBlank(200);

  // Tools block
  addLine('output', '  Generating tools...', 300);
  addLine('info', '  tools:', 200, { text: 'tools:', className: 'text-amber-400/70' });

  SIMULATED_TOOLS.forEach((tool, i) => {
    addBlank(100);
    addLine('info', `    - name: `, 400, { text: '    - name: ', className: 'text-amber-400/70' });
    addLine('final', `        "${tool.name}"`, 0, { text: `"${tool.name}"`, className: 'text-cyan-400/80' });
    addLine('info', '      description: ', 100, { text: '      description: ', className: 'text-amber-400/70' });
    addLine('output', `        "${tool.description}"`, 0);
    addLine('info', '      type: ', 100, { text: '      type: ', className: 'text-amber-400/70' });
    addLine('final', '        "builtin"', 0, { text: '"builtin"', className: 'text-zinc-400' });
    addLine('info', '      enabled: ', 100, { text: '      enabled: ', className: 'text-amber-400/70' });
    addLine('final', '        true', 0, { text: 'true', className: 'text-emerald-400/70' });
    addLine('success', `      ✓ Tool "${TOOL_DISPLAY_NAMES[i]}" generated`, 150);
  });

  addBlank(200);
  addLine('success', `  ✓ Architecture complete (${SIMULATED_TOOLS.length} tools)`, 0);
  addBlank(400);

  // ---- Phase 3: Tester ----
  addLine('command', '$ agentfi tester run --parallel false', 500);
  addBlank(200);

  // Test 1: Price Monitor
  addLine('info', '  → Testing price-monitor...', 300);
  addLine('output', '    Fetching SOL/USDC price from Jupiter...', 400);
  addLine('output', '    Price: $187.42 (+2.3% 24h)', 300);
  addLine('output', '    Checking threshold conditions...', 200);
  addLine('success', '    ✓ Price alert triggered correctly', 200);
  addLine('success', '    PASS — price-monitor', 300);
  addBlank(150);

  // Test 2: Trade Executor
  addLine('info', '  → Testing trade-executor...', 300);
  addLine('output', '    Simulating DEX swap on Raydium...', 400);
  addLine('output', '    Input: 0.5 SOL → Output: 93.67 USDC', 300);
  addLine('output', '    Signing transaction with agent keypair...', 300);
  addLine('output', '    Tx signature: 4kLm...xP9q', 200);
  addLine('success', '    ✓ Trade executed successfully', 200);
  addLine('success', '    PASS — trade-executor', 300);
  addBlank(150);

  // Test 3: Alert Notifier
  addLine('info', '  → Testing alert-notifier...', 300);
  addLine('output', '    Composing notification payload...', 300);
  addLine('output', '    Delivering to wallet inbox...', 400);
  addLine('output', '    Notification ID: ntf_8k2jMx', 200);
  addLine('success', '    ✓ Notification delivered', 200);
  addLine('success', '    PASS — alert-notifier', 300);
  addBlank(200);

  addLine('success', '  ✓ All 3 tools passed (2.8s)', 0);
  addLine('output', '  → Test coverage: 100%', 0);
  addBlank(400);

  // ---- Phase 4: Deployer ----
  addLine('command', '$ agentfi deploy --network mainnet-beta', 500);
  addBlank(200);

  addLine('info', '  → Creating Solana keypair...', 400);
  addLine('info', '  → Deriving program address...', 300);
  addBlank(100);
  addLine('info', '  wallet:', 200, { text: 'wallet:', className: 'text-amber-400/70' });
  addLine('info', '    address: ', 100, { text: '    address: ', className: 'text-amber-400/70' });
  addLine('final', `      "${walletAddress}"`, 0, { text: `"${walletAddress}"`, className: 'text-cyan-400/70' });
  addLine('info', '    balance: ', 100, { text: '    balance: ', className: 'text-amber-400/70' });
  addLine('final', '      "2.5 SOL"', 0, { text: '"2.5 SOL"', className: 'text-emerald-400/70' });
  addBlank(200);

  addLine('info', '  → Funding wallet with 2.5 SOL...', 400);
  addLine('output', '    Tx: 5Hk2...mN9p ✓ confirmed', 400);
  addBlank(200);

  addLine('info', '  → Minting identity NFT...', 300);
  addLine('info', '  nft:', 200, { text: 'nft:', className: 'text-amber-400/70' });
  addLine('info', '    mint: ', 100, { text: '    mint: ', className: 'text-amber-400/70' });
  addLine('final', `      "${nftMintAddress}"`, 0, { text: `"${nftMintAddress}"`, className: 'text-cyan-400/70' });
  addLine('info', '    standard: ', 100, { text: '    standard: ', className: 'text-amber-400/70' });
  addLine('final', '      "metaplex"', 0, { text: '"metaplex"', className: 'text-zinc-400' });
  addLine('success', '    ✓ NFT minted on-chain', 300);
  addBlank(200);

  addLine('info', '  → Deploying agent runtime to Solana...', 500);
  addLine('output', '    Compiling agent bytecode...     ', 600);
  addLine('output', '    Uploading program...            ', 500);
  addLine('output', '    Verifying deployment...         ', 400);
  addLine('success', '    ✓ Agent runtime deployed', 200);
  addBlank(300);

  // ---- Final ----
  addLine('separator', '─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─', 0);
  addBlank(200);
  addLine('final', `  🚀 ${agentName} is now live on Solana!`, 0, {
    text: `${agentName}`,
    className: 'text-white font-bold',
  });
  addBlank(100);
  addLine('output', `  Dashboard: agentfi.ai/agents/${generateId().slice(0, 8)}`, 0, {
    text: `agentfi.ai/agents/${generateId().slice(0, 8)}`,
    className: 'text-zinc-400 underline decoration-zinc-600',
  });
  addBlank(200);
  addLine('success', '  Build successful — 0 errors, 0 warnings', 0);

  return lines;
}

// -----------------------------------------------------------
// Main CreationProgress component (Terminal version)
// -----------------------------------------------------------
export function CreationProgress({ onComplete, prompt }: CreationProgressProps) {
  const [isRunning, setIsRunning] = useState(false);
  const hasCompleted = useRef(false);
  const resultRef = useRef<CreationResult | null>(null);

  // Generate consistent data for the simulation
  const simulationData = useMemo(() => {
    const agentId = generateId();
    const agentName = generateAgentName();
    const walletAddress = generateMockAddress();
    const nftMintAddress = generateMockAddress();
    const riskLevel = (['low', 'medium'] as const)[Math.floor(Math.random() * 2)];

    const result: CreationResult = {
      agentId,
      agentName,
      agentDescription: prompt.slice(0, 120) + (prompt.length > 120 ? '...' : ''),
      walletAddress,
      nftMintAddress,
      riskLevel,
      schedule: 'Every 30 seconds',
      tools: SIMULATED_TOOLS.map((t, i) => ({
        name: TOOL_DISPLAY_NAMES[i],
        description: t.description,
      })),
    };

    resultRef.current = result;

    const terminalLines = generateTerminalLines(
      agentName,
      riskLevel,
      walletAddress,
      nftMintAddress,
      prompt
    );

    return { terminalLines, result };
  }, [prompt]);

  // Start running when mounted
  useEffect(() => {
    setIsRunning(true);
    return () => {
      setIsRunning(false);
    };
  }, []);

  const handleTerminalDone = useCallback(() => {
    if (!hasCompleted.current && resultRef.current) {
      hasCompleted.current = true;
      // Small delay before triggering completion
      setTimeout(() => {
        onComplete(resultRef.current!);
      }, 600);
    }
  }, [onComplete]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-sm font-medium text-agentfi-text">
            Building your agent
          </span>
        </div>
        <span className="text-xs text-agentfi-text-muted font-mono">
          deploying...
        </span>
      </div>

      {/* Terminal */}
      <TerminalCanvas
        lines={simulationData.terminalLines}
        isRunning={isRunning}
        onDone={handleTerminalDone}
      />
    </div>
  );
}
