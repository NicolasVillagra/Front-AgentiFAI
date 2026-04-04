// ============================================================
// AgentFi — WebSocket Mini-Service
// ============================================================
// A lightweight WebSocket server that handles real-time updates
// for agent creation and dashboard monitoring.
//
// Endpoints:
//   ws://localhost:3003/ws/create-agent   — Agent creation step updates
//   ws://localhost:3003/ws/dashboard/:id  — Dashboard log & status updates
//
// Message Types (inbound):
//   { type: "subscribe", agentId?: string }
//   { type: "ping" }
//   { type: "start_creation", prompt: string, wallet: string }
//
// Message Types (outbound — create-agent):
//   { type: "step_update", step: CreationStep }
//   { type: "creation_complete", agent: object }
//   { type: "creation_failed", error: string }
//   { type: "tool_generated", tools: object[] }
//
// Message Types (outbound — dashboard):
//   { type: "log_update", log: object }
//   { type: "agent_update", agent: object }
//   { type: "status_change", status: string }
//   { type: "heartbeat", nextRunIn: number }
// ============================================================

const PORT = 3003;

// -----------------------------------------------------------
// Types
// -----------------------------------------------------------

interface Connection {
  ws: WebSocket;
  path: string;
  agentId?: string;
  createdAt: number;
}

interface CreationStep {
  step: string;
  status: string;
  message: string;
  data: Record<string, unknown> | null;
}

// -----------------------------------------------------------
// Mock data for demo
// -----------------------------------------------------------

const CREATION_STEPS: { step: string; running: string; complete: string }[] = [
  {
    step: 'guardian',
    running: 'Analyzing your prompt and validating agent requirements...',
    complete: 'Prompt validated. Agent requirements are safe and feasible.',
  },
  {
    step: 'designer',
    running: 'Designing agent architecture, personality, and tool set...',
    complete: 'Agent architecture designed. Generated 3 specialized tools.',
  },
  {
    step: 'tester',
    running: 'Testing agent logic and validating tool execution...',
    complete: 'All tests passed. Agent is functioning correctly.',
  },
  {
    step: 'deployer',
    running: 'Deploying agent to Solana blockchain and minting NFT...',
    complete: 'Agent deployed successfully! NFT certificate minted.',
  },
];

const MOCK_TOOLS = [
  { id: 'tool-1', agentId: '', name: 'Price Fetcher', description: 'Fetches real-time price data from DEX aggregators', tested: true },
  { id: 'tool-2', agentId: '', name: 'Trade Executor', description: 'Executes swap transactions via Jupiter DEX aggregator', tested: true },
  { id: 'tool-3', agentId: '', name: 'Alert Sender', description: 'Sends notifications via on-chain messages and email', tested: true },
];

const MOCK_LOG_TOOLS = ['Price Fetcher', 'Analysis Engine', 'Alert Sender', 'Trade Executor', 'Portfolio Checker', 'News Scanner', 'Risk Analyzer'];

const MOCK_LOG_SUMMARIES = [
  'Fetched SOL/USDC price: $172.45 (+3.2% 24h)',
  'Confirmed price across Raydium: $172.38',
  'Technical analysis: RSI 62.3, MACD bullish, Bollinger mid-band',
  'Alert delivered: SOL approaching $175 resistance',
  'Trade analysis: HOLD recommendation (72% confidence)',
  'Portfolio: $4,520.30 total value (+12.4% P&L)',
  'Found 3 relevant articles. Market sentiment: positive',
  'Risk assessment: 35/100 score, suggested stop-loss at $158.50',
];

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

function generateMockAddress(): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 44; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// -----------------------------------------------------------
// Server
// -----------------------------------------------------------

const server = Bun.serve<{ connection: Connection }>({
  port: PORT,
  fetch(req, server) {
    const url = new URL(req.url);

    // Health check
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', service: 'agent-ws', port: PORT }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // WebSocket upgrade paths
    const createPath = '/ws/create-agent';
    const dashboardPath = '/ws/dashboard/';

    if (url.pathname === createPath || url.pathname.startsWith(dashboardPath)) {
      const agentId = url.pathname.startsWith(dashboardPath)
        ? url.pathname.slice(dashboardPath.length)
        : undefined;

      const upgraded = server.upgrade(req, {
        data: {
          ws: null as unknown as WebSocket, // will be set after upgrade
          path: url.pathname,
          agentId,
          createdAt: Date.now(),
        },
      });

      if (upgraded) {
        return; // Response will be handled by WebSocket
      }
    }

    // Fallback
    return new Response('WebSocket endpoint not found. Use /ws/create-agent or /ws/dashboard/:agentId', {
      status: 404,
    });
  },

  websocket: {
    open(ws) {
      const data = ws.data as Connection;
      data.ws = ws;
      console.log(`[WS] Client connected: ${data.path}${data.agentId ? ` (agent: ${data.agentId})` : ''}`);
      ws.send(JSON.stringify({ type: 'connected', path: data.path }));
    },

    message(ws, message) {
      const data = ws.data as Connection;

      try {
        const parsed = JSON.parse(message as string) as Record<string, unknown>;
        const msgType = parsed.type as string;

        if (msgType === 'ping') {
          ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
          return;
        }

        if (msgType === 'subscribe') {
          if (parsed.agentId) {
            data.agentId = parsed.agentId as string;
            console.log(`[WS] Client subscribed to agent: ${data.agentId}`);
            ws.send(JSON.stringify({ type: 'subscribed', agentId: data.agentId }));
          }
          return;
        }

        // Handle creation requests on create-agent path
        if (msgType === 'start_creation' && data.path === '/ws/create-agent') {
          handleCreation(ws, parsed);
          return;
        }

        // Echo unknown messages back for demo
        ws.send(JSON.stringify({
          type: 'echo',
          original: parsed,
          timestamp: Date.now(),
        }));
      } catch {
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Invalid JSON message',
        }));
      }
    },

    close(ws) {
      const data = ws.data as Connection;
      console.log(`[WS] Client disconnected: ${data.path}`);
    },

    drain(ws) {
      // Handle backpressure
    },
  },
});

console.log(`[WS] AgentFi WebSocket server running on ws://localhost:${PORT}`);
console.log(`[WS]   - Create agent: ws://localhost:${PORT}/ws/create-agent`);
console.log(`[WS]   - Dashboard:    ws://localhost:${PORT}/ws/dashboard/:agentId`);
console.log(`[WS]   - Health check: http://localhost:${PORT}/health`);

// -----------------------------------------------------------
// Creation simulation
// -----------------------------------------------------------

async function handleCreation(ws: WebSocket, parsed: Record<string, unknown>) {
  const prompt = (parsed.prompt as string) || 'Create a trading agent';
  const wallet = (parsed.wallet as string) || 'unknown';

  console.log(`[WS] Starting creation simulation for prompt: "${prompt.slice(0, 50)}..."`);

  const agentId = generateId();

  for (let i = 0; i < CREATION_STEPS.length; i++) {
    const step = CREATION_STEPS[i];
    const stepData: Record<string, unknown> | null = {};

    // Send running state
    const runningMsg: { type: string; step: CreationStep } = {
      type: 'step_update',
      step: {
        step: step.step,
        status: 'running',
        message: step.running,
        data: null,
      },
    };
    ws.send(JSON.stringify(runningMsg));

    // Simulate processing time
    await sleep(2000 + Math.random() * 1500);

    // Generate step-specific data
    let data: Record<string, unknown> | null = null;
    if (step.step === 'designer') {
      data = { toolsDesigned: 3 };
    } else if (step.step === 'tester') {
      data = { testsPassed: 12, testsTotal: 12 };
    } else if (step.step === 'deployer') {
      data = {
        txSignature: generateMockAddress().slice(0, 88),
        nftMint: generateMockAddress(),
      };
    }

    // Send complete state
    const completeMsg: { type: string; step: CreationStep } = {
      type: 'step_update',
      step: {
        step: step.step,
        status: 'complete',
        message: step.complete,
        data,
      },
    };
    ws.send(JSON.stringify(completeMsg));
  }

  // Send tools generated
  const tools = MOCK_TOOLS.map((t) => ({ ...t, agentId }));
  ws.send(JSON.stringify({
    type: 'tool_generated',
    tools,
  }));

  // Send creation complete with agent data
  const now = new Date().toISOString();
  const agent = {
    id: agentId,
    ownerWallet: wallet,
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

  ws.send(JSON.stringify({
    type: 'creation_complete',
    agent,
  }));

  console.log(`[WS] Creation complete for agent: ${agentId}`);
}

// -----------------------------------------------------------
// Dashboard simulation (runs in background for demo)
// -----------------------------------------------------------

// Simulate dashboard events periodically for all subscribed clients
setInterval(() => {
  try {
    // Get all connections and send heartbeats / log updates to dashboard clients
    // Note: Bun.serve doesn't expose connections list directly,
    // so this is handled per-connection in the message handler
  } catch {
    // Ignore errors in background interval
  }
}, 30000);

// -----------------------------------------------------------
// Utility
// -----------------------------------------------------------

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
