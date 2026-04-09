'use client';

import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { Callout } from '../Callout';
import { CodeTabs, CodeBlock } from '../CodeTabs';

// -----------------------------------------------------------
// Shared helpers
// -----------------------------------------------------------
const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};

function Section({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.section
      variants={fade}
      initial="initial"
      animate="animate"
      transition={{ duration: 0.35, delay }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

function Heading({ id, step, children }: { id: string; step: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-xl font-semibold text-agentfi-text tracking-tight scroll-mt-20">
      <span className="inline-flex items-center justify-center size-7 rounded-lg bg-agentfi-border/40 text-xs font-mono text-agentfi-text-muted mr-2.5 align-middle">
        {step}
      </span>
      {children}
    </h2>
  );
}

// -----------------------------------------------------------
// Quick Start Page
// -----------------------------------------------------------
export function QuickStartPage() {
  return (
    <div className="space-y-12">
      {/* Prerequisites */}
      <Section>
        <div className="mb-5">
          <h2 id="prerequisites" className="text-xl font-semibold text-agentfi-text tracking-tight scroll-mt-20">
            Prerequisites
          </h2>
          <p className="text-sm text-agentfi-text-secondary mt-2">
            Make sure you have these tools installed before getting started.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              title: 'Node.js 18+',
              desc: 'Required for the JS SDK',
              hint: 'node --version',
            },
            {
              title: 'Solana Wallet',
              desc: 'Phantom or Solflare with some SOL',
              hint: 'devnet or mainnet',
            },
            {
              title: 'AgentFi Account',
              desc: 'Sign up to get your API key',
              hint: 'Free tier: 100 executions/mo',
            },
          ].map((req) => (
            <div key={req.title} className="glass-card p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="size-4 text-emerald-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-agentfi-text">{req.title}</p>
                  <p className="text-xs text-agentfi-text-muted mt-0.5">{req.desc}</p>
                  <code className="inline-block mt-1.5 text-[10px] bg-agentfi-border/30 px-1.5 py-0.5 rounded font-mono text-agentfi-text-muted">
                    {req.hint}
                  </code>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Step 1 — Install the SDK (single CodeBlock, bash only) */}
      <Section delay={0.05}>
        <Heading id="install-the-sdk" step="1">Install the SDK</Heading>
        <p className="text-sm text-agentfi-text-secondary mt-2 mb-4">
          Install the AgentFi SDK using your preferred package manager.
        </p>
        <CodeBlock
          code={`# npm
npm install @agentfi/sdk

# bun
bun add @agentfi/sdk

# yarn
yarn add @agentfi/sdk`}
          language="bash"
          filename="Terminal"
        />
      </Section>

      {/* Step 2 — Initialize the Client (Node.js + Python tabs) */}
      <Section delay={0.08}>
        <Heading id="initialize-the-client" step="2">Initialize the Client</Heading>
        <p className="text-sm text-agentfi-text-secondary mt-2 mb-4">
          Create an AgentFi client with your API key. Find your key in the Dashboard under API Keys.
        </p>
        <CodeTabs
          tabs={[
            {
              label: 'Node.js',
              language: 'typescript',
              filename: 'src/lib/agentfi.ts',
              code: `import { AgentFiClient } from '@agentfi/sdk';

const client = new AgentFiClient({
  apiKey: process.env.AGENTFI_API_KEY,
  wallet: {
    publicKey: 'your-solana-wallet-address',
  },
});

// Verify the connection
const health = await client.health();
console.log('AgentFi is', health.status);`,
            },
            {
              label: 'Python',
              language: 'python',
              filename: 'main.py',
              code: `from agentfi import AgentFiClient

client = AgentFiClient(api_key="your-api-key")

# Verify the connection
health = await client.health()
print(f"AgentFi is {health.status}")`,
            },
          ]}
        />
      </Section>

      {/* Step 3 — Create Your Agent (Node.js + Python + cURL tabs) */}
      <Section delay={0.11}>
        <Heading id="create-your-agent" step="3">Create Your Agent</Heading>
        <p className="text-sm text-agentfi-text-secondary mt-2 mb-4">
          Describe what you want your agent to do. The Guardian system validates it and automatically selects the right tools.
        </p>
        <CodeTabs
          tabs={[
            {
              label: 'Node.js',
              language: 'typescript',
              filename: 'src/create-agent.ts',
              code: `const agent = await client.agents.create({
  prompt: "Monitor SOL/USDC price every hour. Buy 0.5 SOL when price drops below $140 and sell when it goes above $180.",
  riskLevel: 'medium',
  schedule: '0 * * * *', // every hour
});

console.log(\`Agent \${agent.name} created with ID: \${agent.id}\`);
console.log('Status:', agent.status); // → "running"`,
            },
            {
              label: 'Python',
              language: 'python',
              filename: 'main.py',
              code: `agent = await client.agents.create(
    prompt="Track top 10 Solana tokens by volume. Alert me if any moves more than 15% in 1 hour.",
    risk_level="low",
    schedule="*/5 * * * *",  # every 5 minutes
)
print(f"Agent {agent.name} is {agent.status}")`,
            },
            {
              label: 'cURL',
              language: 'bash',
              filename: 'Terminal',
              code: `curl -X POST https://api.agentfi.dev/v1/agents \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Monitor SOL/USDC price every hour. Buy 0.5 SOL when price drops below $140.",
    "riskLevel": "medium",
    "schedule": "0 * * * *",
    "userWallet": "your-wallet-address"
  }'`,
            },
          ]}
        />
        <Callout variant="tip" title="Prompt Tips">
          Be specific about what you want the agent to do. Include trigger conditions, actions, and constraints. The more detail you provide, the better the agent will perform.
        </Callout>
      </Section>

      {/* Step 4 — Monitor & Chat (Node.js + Python tabs) */}
      <Section delay={0.14}>
        <Heading id="monitor-and-chat" step="4">Monitor & Chat</Heading>
        <p className="text-sm text-agentfi-text-secondary mt-2 mb-4">
          Once running, you can monitor execution logs and chat with your agent in real time.
        </p>
        <CodeTabs
          tabs={[
            {
              label: 'Node.js',
              language: 'typescript',
              filename: 'src/monitor.ts',
              code: `// Get execution logs
const logs = await client.agents.logs(agent.id, {
  limit: 10,
  status: 'success',
});

for (const log of logs) {
  console.log(\`[\${log.status}] \${log.resultSummary}\`);
  for (const action of log.actionsTaken) {
    console.log(\`  → \${action.tool}: \${JSON.stringify(action.output)}\`);
  }
}

// Chat with your agent
const response = await client.agents.chat(agent.id, {
  message: "What's the current SOL price and should I adjust my strategy?",
});

console.log(response.content);`,
            },
            {
              label: 'Python',
              language: 'python',
              filename: 'main.py',
              code: `# Stream execution logs
async for event in client.agents.stream(agent.id):
    print(f"[{event.type}] {event.data}")

# Chat with your agent
response = await client.agents.chat(
    agent.id,
    message="What's the current SOL price and should I adjust my strategy?",
)
print(response.content)`,
            },
          ]}
        />
        <Callout variant="success" title="You're done!">
          Your agent is now running autonomously on Solana. Check the dashboard to see live execution logs, or use the chat API to interact with your agent at any time.
        </Callout>
      </Section>
    </div>
  );
}
