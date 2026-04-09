'use client';

import { motion } from 'framer-motion';
import { Shield, Clock, Globe, AlertTriangle } from 'lucide-react';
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
// Configuration Page
// -----------------------------------------------------------
export function ConfigurationPage() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <Section>
        <div className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight text-agentfi-text">
            Configuration
          </h1>
          <p className="text-lg text-agentfi-text-secondary leading-relaxed max-w-2xl">
            Fine-tune your agent&apos;s behavior through configuration options including
            risk levels, scheduling, environment variables, and more.
          </p>
        </div>
      </Section>

      {/* Agent Options */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          Agent Options
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          When creating an agent, you can pass additional options to customize its behavior.
          Here&apos;s a full example with all available options:
        </p>
        <CodeBlock
          code={`const agent = await client.agents.create({
  prompt: "Monitor SOL/USDC price and trade based on RSI signals.",

  // Risk configuration
  riskLevel: "medium",

  // Schedule: when the agent executes
  schedule: "*/30 * * * *",  // every 30 minutes

  // Agent personality: how it communicates
  personality: "You are a cautious analyst. Always explain your reasoning before taking action.",

  // Tool overrides: specify exactly which tools to use
  tools: ["get_token_price", "execute_swap", "send_notification"],

  // Budget limits
  budget: {
    maxSOLPerDay: 0.5,       // Max SOL to spend per day
    maxTokensPerDay: 100000, // Max AI tokens per day
    alertsAt: 0.8,          // Alert when 80% of budget is used
  },

  // Notification preferences
  notifications: {
    onSuccess: false,        // Don't notify on every success
    onFailure: true,         // Always notify on failures
    onBudgetAlert: true,     // Notify on budget warnings
    channels: ["discord"],   // Where to send notifications
  },
});`}
          language="typescript"
          filename="src/create-agent.ts"
        />
      </Section>

      {/* Risk Levels */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          Risk Levels
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-6">
          Risk levels determine the Guardian system&apos;s validation strictness and the types
          of operations your agent is allowed to perform.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Low */}
          <div className="glass-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-agentfi-text">Low</h3>
            </div>
            <p className="text-sm text-agentfi-text-secondary leading-relaxed">
              Read-only operations. Agent can monitor prices, fetch data, and send notifications but cannot execute trades or transfers.
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Price monitoring
              </div>
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Data collection
              </div>
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Notifications
              </div>
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                No trading
              </div>
            </div>
          </div>

          {/* Medium */}
          <div className="glass-card p-5 space-y-3 border-zinc-500">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-agentfi-text">Medium</h3>
            </div>
            <p className="text-sm text-agentfi-text-secondary leading-relaxed">
              Limited trading within budget constraints. Requires approval for trades above a threshold. Slippage protection enforced.
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Small trades (&lt; 0.5 SOL)
              </div>
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Slippage protection
              </div>
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Budget limits enforced
              </div>
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                Large trades need approval
              </div>
            </div>
          </div>

          {/* High */}
          <div className="glass-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-red-400" />
              <h3 className="text-sm font-semibold text-agentfi-text">High</h3>
            </div>
            <p className="text-sm text-agentfi-text-secondary leading-relaxed">
              Full autonomy. Agent can execute any trade within its budget without approval. Higher risk, higher potential reward.
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                Unlimited trades
              </div>
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                No approval required
              </div>
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                Advanced strategies
              </div>
              <div className="flex items-center gap-2 text-xs text-agentfi-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                Budget still enforced
              </div>
            </div>
          </div>
        </div>
        <Callout variant="warning" title="Risk Level Assignment" className="mt-4">
          The Guardian system may override your requested risk level if it detects potential for harmful behavior. For example, requesting &ldquo;high&rdquo; risk with a prompt involving large transfers may be downgraded to &ldquo;medium&rdquo; with additional constraints.
        </Callout>
      </Section>

      {/* Scheduling */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          Scheduling
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          Agents run on cron schedules. Here are common patterns for different use cases:
        </p>
        <div className="space-y-3">
          {[
            { cron: '*/5 * * * *', label: 'Every 5 minutes', use: 'High-frequency price monitoring' },
            { cron: '*/15 * * * *', label: 'Every 15 minutes', use: 'Active trading strategies' },
            { cron: '0 * * * *', label: 'Every hour', use: 'Regular price checks and alerts' },
            { cron: '0 */6 * * *', label: 'Every 6 hours', use: 'Portfolio rebalancing' },
            { cron: '0 9 * * 1-5', label: 'Weekdays at 9 AM UTC', use: 'Market open analysis' },
            { cron: '0 0 * * 0', label: 'Every Sunday midnight', use: 'Weekly portfolio review' },
          ].map((item) => (
            <div key={item.cron} className="glass-card p-4 flex items-center gap-4">
              <code className="text-sm font-mono text-agentfi-text bg-agentfi-bg px-3 py-1.5 rounded-md shrink-0">
                {item.cron}
              </code>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-agentfi-text">{item.label}</p>
                <p className="text-xs text-agentfi-text-muted">{item.use}</p>
              </div>
            </div>
          ))}
        </div>

        <CodeBlock
          code={`// Set or update an agent's schedule
await client.agents.update(agentId, {
  schedule: '*/15 * * * *', // Change to every 15 minutes
});

// Pause an agent (stop scheduled execution)
await client.agents.pause(agentId);

// Resume a paused agent
await client.agents.resume(agentId);`}
          language="typescript"
          filename="src/schedule.ts"
        />
      </Section>

      {/* Environment Variables */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          Environment Variables
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          The AgentFi SDK and CLI read the following environment variables for configuration:
        </p>
        <div className="rounded-lg border border-agentfi-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-agentfi-bg-secondary">
                <th className="text-left px-4 py-3 text-xs font-medium text-agentfi-text-muted">Variable</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-agentfi-text-muted hidden sm:table-cell">Default</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-agentfi-text-muted">Description</th>
              </tr>
            </thead>
            <tbody>
              {[
                { var: 'AGENTFI_API_KEY', def: '—', desc: 'Your AgentFi API key' },
                { var: 'AGENTFI_BASE_URL', def: 'https://api.agentfi.dev', desc: 'API base URL (use test URL for development)' },
                { var: 'AGENTFI_WALLET', def: '—', desc: 'Default Solana wallet address' },
                { var: 'AGENTFI_LOG_LEVEL', def: 'info', desc: 'Logging verbosity: "debug", "info", "warn", "error"' },
                { var: 'AGENTFI_MAX_RETRIES', def: '3', desc: 'Max retry attempts for failed API calls' },
                { var: 'AGENTFI_TIMEOUT', def: '30000', desc: 'Request timeout in milliseconds' },
              ].map((row, i) => (
                <tr key={row.var} className={`border-t border-agentfi-border ${i % 2 === 1 ? 'bg-agentfi-bg-secondary/50' : ''}`}>
                  <td className="px-4 py-3">
                    <code className="text-xs font-mono text-agentfi-text">{row.var}</code>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <code className="text-xs font-mono text-agentfi-text-muted">{row.def}</code>
                  </td>
                  <td className="px-4 py-3 text-xs text-agentfi-text-secondary">{row.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <CodeBlock
          code={`# .env.example
AGENTFI_API_KEY=af_live_sk_your_key_here
AGENTFI_BASE_URL=https://api.agentfi.dev
AGENTFI_WALLET=7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU
AGENTFI_LOG_LEVEL=info
AGENTFI_MAX_RETRIES=3
AGENTFI_TIMEOUT=30000`}
          language="bash"
          filename=".env.example"
        />
      </Section>
    </div>
  );
}
