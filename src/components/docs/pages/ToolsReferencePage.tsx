'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Plug } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Callout } from '../Callout';
import { CodeBlock } from '../CodeBlock';
import { cn } from '@/lib/utils';

// -----------------------------------------------------------
// Types
// -----------------------------------------------------------
interface ToolParam {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

interface ToolDef {
  id: string;
  name: string;
  category: string;
  description: string;
  params: ToolParam[];
  requestExample: string;
  responseExample: string;
}

// -----------------------------------------------------------
// Tool definitions
// -----------------------------------------------------------
const tools: ToolDef[] = [
  {
    id: 'get-token-price',
    name: 'get_token_price',
    category: 'Price Data',
    description: 'Fetch the current price of any Solana token from on-chain DEX aggregators. Returns the price in USDC with 24-hour change percentage.',
    params: [
      { name: 'tokenMint', type: 'string', required: true, description: 'Solana token mint address (e.g., "So11111111111111111111111111111111" for SOL)' },
      { name: 'vsToken', type: 'string', required: false, description: 'Quote token address. Defaults to USDC.' },
    ],
    requestExample: `{
  "tool": "get_token_price",
  "input": {
    "tokenMint": "So11111111111111111111111111111111",
    "vsToken": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"
  }
}`,
    responseExample: `{
  "price": 152.85,
  "vsToken": "USDC",
  "change24h": 3.14,
  "change7d": -1.2,
  "volume24h": 284000000,
  "marketCap": 68000000000,
  "timestamp": "2025-01-15T14:30:00Z"
}`,
  },
  {
    id: 'execute-swap',
    name: 'execute_swap',
    category: 'Trading',
    description: 'Execute a token swap on Solana DEXes (Jupiter aggregator). Supports slippage protection and route optimization.',
    params: [
      { name: 'inputMint', type: 'string', required: true, description: 'Token to sell mint address' },
      { name: 'outputMint', type: 'string', required: true, description: 'Token to buy mint address' },
      { name: 'amount', type: 'number', required: true, description: 'Amount of input token to swap (in lamports/smallest unit)' },
      { name: 'slippageBps', type: 'number', required: false, description: 'Slippage tolerance in basis points. Default: 50 (0.5%).' },
    ],
    requestExample: `{
  "tool": "execute_swap",
  "input": {
    "inputMint": "So11111111111111111111111111111111",
    "outputMint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    "amount": 100000000,
    "slippageBps": 50
  }
}`,
    responseExample: `{
  "txSignature": "5UfG...abc123",
  "inputAmount": 0.1,
  "outputAmount": 15.28,
  "priceImpact": 0.02,
  "route": ["SOL → USDC via Jupiter"],
  "status": "success"
}`,
  },
  {
    id: 'get-price-history',
    name: 'get_price_history',
    category: 'Price Data',
    description: 'Retrieve historical price data for any Solana token. Returns OHLCV candles for the specified time range and resolution.',
    params: [
      { name: 'tokenMint', type: 'string', required: true, description: 'Solana token mint address' },
      { name: 'resolution', type: 'string', required: false, description: 'Candle resolution: "1m", "5m", "15m", "1h", "4h", "1d". Default: "1h".' },
      { name: 'from', type: 'string', required: false, description: 'Start timestamp (ISO 8601). Default: 24 hours ago.' },
      { name: 'to', type: 'string', required: false, description: 'End timestamp (ISO 8601). Default: now.' },
    ],
    requestExample: `{
  "tool": "get_price_history",
  "input": {
    "tokenMint": "So11111111111111111111111111111111",
    "resolution": "1h",
    "from": "2025-01-14T14:30:00Z",
    "to": "2025-01-15T14:30:00Z"
  }
}`,
    responseExample: `{
  "candles": [
    {
      "time": "2025-01-14T14:00:00Z",
      "open": 148.2,
      "high": 149.1,
      "low": 147.8,
      "close": 148.9,
      "volume": 12400000
    }
  ],
  "count": 24
}`,
  },
  {
    id: 'get-token-info',
    name: 'get_token_info',
    category: 'Token Data',
    description: 'Get detailed metadata and on-chain information about a Solana token including supply, holders, and metadata.',
    params: [
      { name: 'tokenMint', type: 'string', required: true, description: 'Solana token mint address' },
    ],
    requestExample: `{
  "tool": "get_token_info",
  "input": {
    "tokenMint": "So11111111111111111111111111111111"
  }
}`,
    responseExample: `{
  "name": "Solana",
  "symbol": "SOL",
  "decimals": 9,
  "supply": 570000000,
  "holders": 1840000,
  "price": 152.85,
  "logoUrl": "https://cdn.agentfi.dev/tokens/sol.png",
  "isVerified": true
}`,
  },
  {
    id: 'send-notification',
    name: 'send_notification',
    category: 'Communication',
    description: 'Send notifications to the agent owner through configured channels (email, Discord webhook, Telegram, or Twitter DM).',
    params: [
      { name: 'message', type: 'string', required: true, description: 'Notification message content (supports markdown)' },
      { name: 'channel', type: 'string', required: false, description: 'Target channel: "email", "discord", "telegram", "twitter", or "all". Default: "all".' },
      { name: 'priority', type: 'string', required: false, description: 'Priority level: "low", "normal", or "high". Default: "normal".' },
    ],
    requestExample: `{
  "tool": "send_notification",
  "input": {
    "message": "**Price Alert**: SOL just dropped below $140. Current price: $138.50 (-3.2% in 1h). Consider reviewing your strategy.",
    "channel": "discord",
    "priority": "high"
  }
}`,
    responseExample: `{
  "notificationId": "notif_xyz789",
  "channel": "discord",
  "status": "delivered",
  "deliveredAt": "2025-01-15T14:31:00Z"
}`,
  },
];

// -----------------------------------------------------------
// ToolCard
// -----------------------------------------------------------
function ToolCard({ tool }: { tool: ToolDef }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-3 w-full p-4 text-left hover:bg-agentfi-border/10 transition-colors"
      >
        <div className="h-8 w-8 rounded-lg bg-agentfi-border/40 flex items-center justify-center shrink-0">
          <code className="text-[10px] font-mono text-agentfi-text-muted font-bold">
            fn
          </code>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <code className="text-sm font-mono text-agentfi-text">{tool.name}</code>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 border-agentfi-border text-agentfi-text-muted">
              {tool.category}
            </Badge>
          </div>
          <p className="text-xs text-agentfi-text-muted mt-0.5 truncate">
            {tool.description}
          </p>
        </div>
        <motion.div
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.15 }}
        >
          <ChevronDown className="h-4 w-4 text-agentfi-text-muted shrink-0" />
        </motion.div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="border-t border-agentfi-border p-4 space-y-5">
              <p className="text-sm text-agentfi-text-secondary leading-relaxed">
                {tool.description}
              </p>

              {/* Parameters table */}
              {tool.params.length > 0 && (
                <div>
                  <h4 className="text-xs font-medium uppercase tracking-wider text-agentfi-text-muted mb-3">
                    Parameters
                  </h4>
                  <div className="rounded-lg border border-agentfi-border overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-agentfi-bg-secondary">
                          <th className="text-left px-3 py-2 text-xs font-medium text-agentfi-text-muted">Name</th>
                          <th className="text-left px-3 py-2 text-xs font-medium text-agentfi-text-muted">Type</th>
                          <th className="text-left px-3 py-2 text-xs font-medium text-agentfi-text-muted hidden sm:table-cell">Required</th>
                          <th className="text-left px-3 py-2 text-xs font-medium text-agentfi-text-muted">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tool.params.map((param, i) => (
                          <tr key={param.name} className={cn('border-t border-agentfi-border', i % 2 === 1 && 'bg-agentfi-bg-secondary/50')}>
                            <td className="px-3 py-2">
                              <code className="text-xs font-mono text-agentfi-text">{param.name}</code>
                            </td>
                            <td className="px-3 py-2 text-xs text-agentfi-text-muted font-mono">{param.type}</td>
                            <td className="px-3 py-2 hidden sm:table-cell">
                              {param.required ? (
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 border-red-500/20 text-red-400">Required</Badge>
                              ) : (
                                <span className="text-xs text-agentfi-text-muted">Optional</span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-xs text-agentfi-text-secondary">{param.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Examples */}
              <div>
                <h4 className="text-xs font-medium uppercase tracking-wider text-agentfi-text-muted mb-3">
                  Example Request
                </h4>
                <CodeBlock code={tool.requestExample} language="json" filename="request.json" />
              </div>
              <div>
                <h4 className="text-xs font-medium uppercase tracking-wider text-agentfi-text-muted mb-3">
                  Example Response
                </h4>
                <CodeBlock code={tool.responseExample} language="json" filename="response.json" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// -----------------------------------------------------------
// Tools Reference Page
// -----------------------------------------------------------
export function ToolsReferencePage() {
  return (
    <div className="space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <h1 className="text-3xl font-bold tracking-tight text-agentfi-text">
          Tools Reference
        </h1>
        <p className="text-lg text-agentfi-text-secondary leading-relaxed max-w-2xl">
          AgentFi includes a library of pre-built tools that agents can invoke.
          Tools are automatically selected during agent creation based on your
          prompt, or you can specify them explicitly.
        </p>
        <Callout variant="info" title="Automatic Tool Selection">
          When you create an agent, the Guardian system analyzes your prompt and selects the most appropriate tools. You don&apos;t need to manually configure tools unless you want fine-grained control.
        </Callout>
      </motion.div>

      {/* Built-in tools */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          Built-in Tools
        </h2>
        <div className="space-y-3">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </motion.div>

      {/* Custom Tools */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="space-y-4"
      >
        <h2 className="text-xl font-semibold text-agentfi-text">
          Custom Tools
        </h2>
        <p className="text-sm text-agentfi-text-secondary leading-relaxed">
          You can extend your agent with custom tools by registering HTTP endpoints
          that conform to the AgentFi tool schema. Custom tools are validated by
          the Guardian system before being attached to an agent.
        </p>

        <CodeBlock
          code={`{
  "name": "check_weather",
  "description": "Get current weather conditions for a given city",
  "endpoint": "https://your-api.com/tools/weather",
  "method": "POST",
  "params": [
    {
      "name": "city",
      "type": "string",
      "required": true,
      "description": "City name to check weather for"
    }
  ],
  "auth": {
    "type": "bearer",
    "tokenEnv": "WEATHER_API_KEY"
  }
}`}
          language="json"
          filename="custom-tool-schema.json"
        />

        <CodeBlock
          code={`// Register a custom tool
const tool = await client.tools.register({
  name: "check_weather",
  description: "Get current weather conditions for a given city",
  endpoint: "https://your-api.com/tools/weather",
  method: "POST",
  params: [
    { name: "city", type: "string", required: true, description: "City name" }
  ],
  auth: { type: "bearer", tokenEnv: "WEATHER_API_KEY" },
});

console.log('Tool registered:', tool.id, tool.status);
// → Tool registered: tool_abc123 validated`}
          language="typescript"
          filename="src/register-tool.ts"
        />

        <Callout variant="warning" title="Security Review">
          All custom tools go through the Guardian safety review. Tools that access sensitive data (private keys, personal info) or perform irreversible actions (deletions, transfers) require explicit approval and may be subject to additional rate limiting.
        </Callout>
      </motion.div>
    </div>
  );
}
