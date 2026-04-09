'use client';

import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Callout } from '../Callout';
import { CodeBlock } from '../CodeBlock';

// -----------------------------------------------------------
const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
};

function Section({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.section variants={fade} initial="initial" animate="animate" transition={{ duration: 0.3 }} className={className}>
      {children}
    </motion.section>
  );
}

// -----------------------------------------------------------
// SDKs Page
// -----------------------------------------------------------
export function SdksPage() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <Section>
        <div className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight text-agentfi-text">
            SDKs
          </h1>
          <p className="text-lg text-agentfi-text-secondary leading-relaxed max-w-2xl">
            Official SDKs for JavaScript/TypeScript and Python. Both provide
            full access to the AgentFi API with type safety, retries, and
            convenient abstractions.
          </p>
        </div>
      </Section>

      {/* JavaScript/TypeScript SDK */}
      <Section>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold text-agentfi-text">
              JavaScript / TypeScript
            </h2>
            <Badge variant="outline" className="text-xs border-agentfi-border text-agentfi-text-muted">
              @agentfi/sdk
            </Badge>
          </div>
          <p className="text-sm text-agentfi-text-secondary">
            The JavaScript SDK works in Node.js, Bun, Deno, and browser environments.
            It provides full TypeScript support with auto-generated types.
          </p>

          <CodeBlock
            code={`import { AgentFiClient } from '@agentfi/sdk';

// Initialize the client
const client = new AgentFiClient({
  apiKey: process.env.AGENTFI_API_KEY,
  baseURL: 'https://api.agentfi.dev',
});

// --- Create an agent ---
const agent = await client.agents.create({
  prompt: "Track the top 5 Solana tokens by volume. Report significant price movements every hour.",
  riskLevel: 'low',
  schedule: '0 * * * *',
  userWallet: 'your-wallet-address',
});

console.log(\`Created agent: \${agent.name} (\${agent.id})\`);
console.log('Tools:', agent.tools.map(t => t.name).join(', '));

// --- List agents ---
const { agents, total } = await client.agents.list({
  status: 'running',
  limit: 20,
});

for (const a of agents) {
  console.log(\`- \${a.name}: \${a.status} (\${a.totalExecutions} executions)\`);
}

// --- Chat with an agent ---
const chat = await client.agents.chat(agent.id, {
  message: "What's the current market sentiment for Solana DeFi tokens?",
});

console.log('Agent:', chat.content);
console.log('Tools used:', chat.toolsUsed);

// --- Stream logs in real-time ---
const stream = client.agents.stream(agent.id);

for await (const event of stream) {
  switch (event.type) {
    case 'execution_start':
      console.log(\`[START] Execution \${event.data.executionId}\`);
      break;
    case 'tool_call':
      console.log(\`[TOOL] \${event.data.tool} → \${JSON.stringify(event.data.output)}\`);
      break;
    case 'execution_complete':
      console.log(\`[DONE] \${event.data.status}: \${event.data.resultSummary}\`);
      break;
  }
}

// --- Get agent stats ---
const stats = await client.agents.stats(agent.id, { period: '7d' });
console.log(\`Success rate: \${stats.successRate}%\`);
console.log(\`Total executions: \${stats.totalExecutions}\`);
console.log(\`SOL spent: \${stats.totalSolSpent} SOL\`);`}
            language="typescript"
            filename="src/sdk-example.ts"
          />
        </div>
      </Section>

      {/* React Hooks */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          React Hooks
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          The SDK includes React hooks for seamless integration with your frontend. Built on top of TanStack Query for automatic caching and refetching.
        </p>
        <CodeBlock
          code={`import { AgentFiProvider, useAgent, useAgents, useAgentChat } from '@agentfi/sdk/react';
import { useWallet } from '@solana/wallet-adapter-react';

function AgentDashboard() {
  const { agents } = useAgents({ status: 'running' });
  const { agent, logs, stats } = useAgent('agent_7f3a2b1c4d');
  const { sendMessage, messages, isTyping } = useAgentChat('agent_7f3a2b1c4d');

  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Agent list */}
      <div>
        <h2>My Agents ({agents.length})</h2>
        {agents.map(a => (
          <div key={a.id} className="p-2 border rounded">
            <span>{a.name}</span>
            <span className="text-xs text-gray-500">{a.status}</span>
          </div>
        ))}
      </div>

      {/* Agent detail */}
      <div>
        <h2>{agent?.name}</h2>
        <p>Success rate: {stats?.successRate}%</p>

        {/* Chat */}
        <div className="border rounded p-2 mt-4">
          {messages.map(msg => (
            <p key={msg.id} className={\`text-sm \${msg.role === 'user' ? 'text-right' : 'text-left'}\`}>
              {msg.content}
            </p>
          ))}
          {isTyping && <p className="text-xs text-gray-400">Agent is typing...</p>}
          <input
            placeholder="Ask your agent..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') sendMessage(e.currentTarget.value);
            }}
          />
        </div>
      </div>
    </div>
  );
}

// Wrap your app with the provider
function App() {
  const wallet = useWallet();

  return (
    <AgentFiProvider apiKey={process.env.NEXT_PUBLIC_AGENTFI_KEY}>
      <AgentDashboard />
    </AgentFiProvider>
  );
}`}
            language="typescript"
            filename="src/components/AgentDashboard.tsx"
        />
      </Section>

      {/* Python SDK */}
      <Section>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold text-agentfi-text">
              Python
            </h2>
            <Badge variant="outline" className="text-xs border-agentfi-border text-agentfi-text-muted">
              agentfi
            </Badge>
          </div>
          <p className="text-sm text-agentfi-text-secondary">
            The Python SDK supports both sync and async interfaces. It&apos;s ideal
            for data pipelines, algorithmic trading scripts, and backend services.
          </p>

          <CodeBlock
            code={`# pip install agentfi

import asyncio
from agentfi import AgentFiClient, AgentFiAsyncClient

# --- Sync client ---
client = AgentFiClient(api_key="your-api-key")

agent = client.agents.create(
    prompt="Monitor BTC/USDC and ETH/USDC prices. Alert me on 5%+ moves.",
    risk_level="low",
    schedule="*/10 * * * *",
    user_wallet="your-wallet-address",
)

print(f"Agent: {agent.name} — {agent.status}")

# List agents
agents = client.agents.list(status="running")
for a in agents:
    print(f"  {a.name}: {a.total_executions} executions, {a.success_rate}% success")

# Get stats
stats = client.agents.stats(agent.id, period="7d")
print(f"Stats: {stats.total_executions} executions, {stats.total_sol_spent} SOL spent")

# Chat
response = client.agents.chat(agent.id, message="What's BTC doing right now?")
print(f"Agent: {response.content}")

# --- Async client (recommended for production) ---
async def main():
    async with AgentFiAsyncClient(api_key="your-api-key") as client:
        # Stream events in real-time
        async for event in client.agents.stream(agent.id):
            if event.type == "tool_call":
                print(f"[TOOL] {event.data.tool}: {event.data.output}")
            elif event.type == "execution_complete":
                print(f"[DONE] {event.data.result_summary}")

        # Concurrent operations
        agents = await asyncio.gather(*[
            client.agents.create(prompt=p, risk_level="low")
            for p in prompts
        ])

asyncio.run(main())`}
            language="python"
            filename="main.py"
          />
        </div>
      </Section>

      {/* SDK Features Checklist */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-6">
          SDK Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { title: 'Type-safe API', desc: 'Full TypeScript types with auto-generated interfaces for all endpoints.' },
            { title: 'Automatic Retries', desc: 'Exponential backoff retry logic for transient failures.' },
            { title: 'Streaming Support', desc: 'Real-time event streaming via async iterators.' },
            { title: 'React Hooks', desc: 'First-class React integration with TanStack Query caching.' },
            { title: 'Error Handling', desc: 'Structured error types with human-readable messages.' },
            { title: 'Request Interceptors', desc: 'Custom middleware for logging, auth rotation, and metrics.' },
            { title: 'Browser & Node', desc: 'Universal JavaScript that works in any runtime.' },
            { title: 'Python Async', desc: 'Native async/await support with context managers.' },
            { title: 'Rate Limiting', desc: 'Built-in rate limit handling with automatic backoff.' },
            { title: 'Logging', desc: 'Configurable log levels for debugging and monitoring.' },
          ].map((feature) => (
            <div key={feature.title} className="glass-card p-4 flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-agentfi-text">{feature.title}</h4>
                <p className="text-xs text-agentfi-text-secondary mt-0.5">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <Callout variant="tip" title="SDK Source" className="mt-6">
          Both SDKs are open source and available on GitHub. Contributions and bug reports are welcome. Check the <strong>README</strong> for build instructions and contribution guidelines.
        </Callout>
      </Section>
    </div>
  );
}
