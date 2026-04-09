'use client';

import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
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
// Quick Start Page
// -----------------------------------------------------------
export function QuickStartPage() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <Section>
        <div className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight text-agentfi-text">
            Quick Start
          </h1>
          <p className="text-lg text-agentfi-text-secondary leading-relaxed max-w-2xl">
            Build your first autonomous agent in under 5 minutes. Follow these
            four steps to go from idea to a running agent on Solana.
          </p>
        </div>
      </Section>

      {/* Prerequisites */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          Prerequisites
        </h2>
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-agentfi-text">Node.js 18+</p>
              <p className="text-xs text-agentfi-text-muted mt-0.5">
                Required for the JavaScript SDK. Check with <code className="text-xs bg-agentfi-border/40 px-1 py-0.5 rounded font-mono">node --version</code>
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-agentfi-text">Solana Wallet</p>
              <p className="text-xs text-agentfi-text-muted mt-0.5">
                Phantom or Solflare wallet for deploying agents on-chain. You&apos;ll need some SOL for transaction fees.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-agentfi-text">AgentFi Account</p>
              <p className="text-xs text-agentfi-text-muted mt-0.5">
                Sign up at agentfi.dev to get your API key. Free tier includes 100 agent executions/month.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Step 1 */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          <span className="text-agentfi-text-muted font-mono text-sm mr-2">01</span>
          Install the SDK
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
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

      {/* Step 2 */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          <span className="text-agentfi-text-muted font-mono text-sm mr-2">02</span>
          Initialize the Client
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          Create an AgentFi client with your API key. You can find your API key in the dashboard under Settings.
        </p>
        <CodeBlock
          code={`import { AgentFiClient } from '@agentfi/sdk';

const client = new AgentFiClient({
  apiKey: process.env.AGENTFI_API_KEY,
  wallet: {
    publicKey: 'your-solana-wallet-address',
  },
});

// Verify the connection
const health = await client.health();
console.log('AgentFi is', health.status);`}
          language="typescript"
          filename="src/lib/agentfi.ts"
        />
      </Section>

      {/* Step 3 */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          <span className="text-agentfi-text-muted font-mono text-sm mr-2">03</span>
          Create Your Agent
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          Describe what you want your agent to do. The Guardian system will validate it and automatically select the right tools.
        </p>
        <CodeBlock
          code={`const agent = await client.agents.create({
  prompt: "Monitor SOL/USDC price every hour. Buy 0.5 SOL when price drops below $140 and sell when it goes above $180.",
  riskLevel: 'medium',
  schedule: '0 * * * *', // every hour
});

console.log(\`Agent \${agent.name} created with ID: \${agent.id}\`);
console.log('Status:', agent.status); // → "running"`}
          language="typescript"
          filename="src/create-agent.ts"
        />
        <Callout variant="tip" title="Prompt Tips" className="mt-4">
          Be specific about what you want the agent to do. Include trigger conditions, actions, and any constraints. The more detail you provide, the better the agent will perform.
        </Callout>
      </Section>

      {/* Step 4 */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          <span className="text-agentfi-text-muted font-mono text-sm mr-2">04</span>
          Monitor &amp; Chat
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          Once your agent is running, you can monitor its execution logs and chat with it in real time.
        </p>
        <CodeBlock
          code={`// Get execution logs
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

console.log(response.content);`}
          language="typescript"
          filename="src/monitor.ts"
        />
      </Section>

      {/* Python alternative */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          Using Python
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          The same workflow is available in Python with full async support.
        </p>
        <CodeBlock
          code={`import asyncio
from agentfi import AgentFiClient

async def main():
    client = AgentFiClient(api_key="your-api-key")
    
    # Create agent
    agent = await client.agents.create(
        prompt="Track top 10 Solana tokens by volume. Alert me if any moves more than 15% in 1 hour.",
        risk_level="low",
        schedule="*/5 * * * *",  # every 5 minutes
    )
    print(f"Agent {agent.name} is {agent.status}")
    
    # Stream logs
    async for event in client.agents.stream(agent.id):
        print(f"[{event.type}] {event.data}")

asyncio.run(main())`}
          language="python"
          filename="main.py"
        />
      </Section>

      {/* cURL alternative */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          Using cURL
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          If you prefer working directly with the REST API, here&apos;s the equivalent cURL command.
        </p>
        <CodeBlock
          code={`curl -X POST https://api.agentfi.dev/v1/agents \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Monitor SOL/USDC price every hour. Buy 0.5 SOL when price drops below $140.",
    "riskLevel": "medium",
    "schedule": "0 * * * *",
    "userWallet": "your-wallet-address"
  }'`}
          language="bash"
          filename="Terminal"
        />
        <Callout variant="success" title="You're done!">
          Your agent is now running autonomously on Solana. Check the dashboard to see live execution logs, or use the chat API to interact with your agent at any time.
        </Callout>
      </Section>
    </div>
  );
}
