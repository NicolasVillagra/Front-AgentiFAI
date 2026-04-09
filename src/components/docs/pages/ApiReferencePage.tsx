'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Callout } from '../Callout';
import { CodeBlock } from '../CodeBlock';
import { cn } from '@/lib/utils';

// -----------------------------------------------------------
// Types
// -----------------------------------------------------------
interface Param {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

interface Endpoint {
  id: string;
  method: 'POST' | 'GET' | 'DELETE';
  path: string;
  title: string;
  description: string;
  params: Param[];
  codeExample: string;
  responseExample: string;
}

// -----------------------------------------------------------
// Endpoint data
// -----------------------------------------------------------
const endpoints: Endpoint[] = [
  {
    id: 'create-agent',
    method: 'POST',
    path: '/v1/agents',
    title: 'Create Agent',
    description: 'Create a new autonomous AI agent from a natural language prompt. The Guardian system validates the request, selects appropriate tools, and deploys the agent on Solana.',
    params: [
      { name: 'prompt', type: 'string', required: true, description: 'Natural language description of what the agent should do' },
      { name: 'riskLevel', type: 'string', required: false, description: 'Risk tolerance: "low", "medium", or "high". Defaults to "medium".' },
      { name: 'schedule', type: 'string', required: false, description: 'Cron expression for execution schedule. Defaults to hourly.' },
      { name: 'userWallet', type: 'string', required: true, description: 'Solana wallet address of the agent owner' },
    ],
    codeExample: `curl -X POST https://api.agentfi.dev/v1/agents \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Monitor SOL price and alert me on significant changes.",
    "riskLevel": "low",
    "schedule": "*/30 * * * *",
    "userWallet": "7xK...abc"
  }'`,
    responseExample: `{
  "agentId": "agent_7f3a2b1c4d",
  "agent": {
    "id": "agent_7f3a2b1c4d",
    "name": "SOL Price Monitor",
    "description": "Monitors SOL/USDC price every 30 minutes and sends alerts on significant changes.",
    "status": "running",
    "riskLevel": "low",
    "schedule": "*/30 * * * *",
    "tools": ["get_token_price", "send_notification"],
    "solanaPublicKey": "7xK...xyz",
    "createdAt": "2025-01-15T10:30:00Z"
  }
}`,
  },
  {
    id: 'list-agents',
    method: 'GET',
    path: '/v1/agents',
    title: 'List Agents',
    description: 'Retrieve a paginated list of agents owned by the authenticated wallet. Supports filtering by status and sorting.',
    params: [
      { name: 'status', type: 'string', required: false, description: 'Filter by status: "running", "paused", "failed", or "all"' },
      { name: 'limit', type: 'number', required: false, description: 'Maximum number of agents to return (1-100). Default: 20.' },
      { name: 'offset', type: 'number', required: false, description: 'Number of agents to skip. Default: 0.' },
    ],
    codeExample: `curl -X GET "https://api.agentfi.dev/v1/agents?status=running&limit=10" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
    responseExample: `{
  "agents": [
    {
      "id": "agent_7f3a2b1c4d",
      "name": "SOL Price Monitor",
      "status": "running",
      "riskLevel": "low",
      "totalExecutions": 142,
      "successRate": 98.6,
      "createdAt": "2025-01-15T10:30:00Z"
    }
  ],
  "total": 3,
  "limit": 10,
  "offset": 0
}`,
  },
  {
    id: 'get-agent',
    method: 'GET',
    path: '/v1/agents/:agentId',
    title: 'Get Agent',
    description: 'Retrieve detailed information about a specific agent, including its configuration, tools, and recent execution stats.',
    params: [
      { name: 'agentId', type: 'string', required: true, description: 'The unique identifier of the agent' },
    ],
    codeExample: `curl -X GET "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
    responseExample: `{
  "id": "agent_7f3a2b1c4d",
  "name": "SOL Price Monitor",
  "description": "Monitors SOL/USDC price every 30 minutes...",
  "status": "running",
  "riskLevel": "low",
  "schedule": "*/30 * * * *",
  "personality": "Analytical and precise. Focuses on data-driven insights.",
  "tools": [
    { "name": "get_token_price", "description": "Fetches real-time token prices", "tested": true },
    { "name": "send_notification", "description": "Sends alerts via configured channels", "tested": true }
  ],
  "stats": {
    "totalExecutions": 142,
    "successRate": 98.6,
    "totalTokensUsed": 28400,
    "totalSolSpent": 0.0042
  }
}`,
  },
  {
    id: 'execute-agent',
    method: 'POST',
    path: '/v1/agents/:agentId/execute',
    title: 'Execute Agent',
    description: 'Manually trigger an agent execution outside of its regular schedule. Useful for testing or on-demand actions.',
    params: [
      { name: 'agentId', type: 'string', required: true, description: 'The unique identifier of the agent' },
      { name: 'params', type: 'object', required: false, description: 'Optional parameters to pass to this specific execution' },
    ],
    codeExample: `curl -X POST "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/execute" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "params": {
      "token": "SOL",
      "alertThreshold": 5
    }
  }'`,
    responseExample: `{
  "executionId": "exec_9c8b7a6d",
  "status": "running",
  "agentId": "agent_7f3a2b1c4d",
  "startedAt": "2025-01-15T14:30:00Z",
  "message": "Execution started. Processing 2 tools..."
}`,
  },
  {
    id: 'chat',
    method: 'POST',
    path: '/v1/agents/:agentId/chat',
    title: 'Chat with Agent',
    description: 'Send a message to an agent and receive an AI-generated response. The agent can use its tools to gather data before responding.',
    params: [
      { name: 'agentId', type: 'string', required: true, description: 'The unique identifier of the agent' },
      { name: 'message', type: 'string', required: true, description: 'The message to send to the agent' },
    ],
    codeExample: `curl -X POST "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/chat" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "message": "What was the SOL price 6 hours ago and how does it compare to now?"
  }'`,
    responseExample: `{
  "messageId": "msg_a1b2c3d4",
  "role": "agent",
  "content": "Six hours ago, SOL was trading at $148.20. Currently, it's at $152.85, representing a 3.14% increase. This is within the normal volatility range for the 6-hour window.",
  "toolsUsed": ["get_token_price", "get_price_history"],
  "tokensUsed": 245,
  "timestamp": "2025-01-15T14:31:12Z"
}`,
  },
  {
    id: 'get-logs',
    method: 'GET',
    path: '/v1/agents/:agentId/logs',
    title: 'Get Execution Logs',
    description: 'Retrieve execution logs for an agent. Each log contains details about tools called, inputs/outputs, and execution status.',
    params: [
      { name: 'agentId', type: 'string', required: true, description: 'The unique identifier of the agent' },
      { name: 'status', type: 'string', required: false, description: 'Filter by execution status: "success", "failed", or "running"' },
      { name: 'limit', type: 'number', required: false, description: 'Max number of logs to return. Default: 20.' },
    ],
    codeExample: `curl -X GET "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/logs?limit=5" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
    responseExample: `{
  "logs": [
    {
      "id": "exec_9c8b7a6d",
      "startedAt": "2025-01-15T14:00:00Z",
      "finishedAt": "2025-01-15T14:00:03Z",
      "status": "success",
      "resultSummary": "Checked SOL price ($152.85). No alert triggered (within threshold).",
      "actionsTaken": [
        {
          "tool": "get_token_price",
          "input": { "tokenMint": "So11111111111111111111111111111111", "vsToken": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v" },
          "output": { "price": 152.85, "change24h": 3.14 },
          "timestamp": "2025-01-15T14:00:01Z"
        }
      ],
      "tokensUsed": 180
    }
  ]
}`,
  },
  {
    id: 'get-stats',
    method: 'GET',
    path: '/v1/agents/:agentId/stats',
    title: 'Get Agent Stats',
    description: 'Retrieve aggregate statistics for an agent including execution count, success rate, token usage, and SOL spent.',
    params: [
      { name: 'agentId', type: 'string', required: true, description: 'The unique identifier of the agent' },
      { name: 'period', type: 'string', required: false, description: 'Time period: "24h", "7d", "30d", or "all". Default: "30d".' },
    ],
    codeExample: `curl -X GET "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/stats?period=7d" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
    responseExample: `{
  "period": "7d",
  "totalExecutions": 336,
  "successRate": 97.3,
  "failedExecutions": 9,
  "totalTokensUsed": 67200,
  "totalSolSpent": 0.0098,
  "averageExecutionTime": "2.3s",
  "topToolsUsed": [
    { "name": "get_token_price", "count": 336 },
    { "name": "send_notification", "count": 12 }
  ]
}`,
  },
  {
    id: 'delete-agent',
    method: 'DELETE',
    path: '/v1/agents/:agentId',
    title: 'Delete Agent',
    description: 'Permanently delete an agent and all associated data including execution logs, chat history, and the on-chain NFT representation.',
    params: [
      { name: 'agentId', type: 'string', required: true, description: 'The unique identifier of the agent' },
    ],
    codeExample: `curl -X DELETE "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
    responseExample: `{
  "message": "Agent deleted successfully",
  "agentId": "agent_7f3a2b1c4d",
  "deletedAt": "2025-01-15T15:00:00Z"
}`,
  },
];

// -----------------------------------------------------------
// Method color mapping
// -----------------------------------------------------------
const methodColors: Record<string, { badge: string; border: string }> = {
  POST: { badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', border: 'border-l-emerald-500' },
  GET: { badge: 'bg-sky-400/10 text-sky-400 border-sky-400/20', border: 'border-l-sky-400' },
  DELETE: { badge: 'bg-red-500/10 text-red-400 border-red-500/20', border: 'border-l-red-500' },
};

// -----------------------------------------------------------
// EndpointCard
// -----------------------------------------------------------
function EndpointCard({ endpoint }: { endpoint: Endpoint }) {
  const [expanded, setExpanded] = useState(false);
  const colors = methodColors[endpoint.method];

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
        <div className={cn('rounded-md border px-2 py-1 text-xs font-bold font-mono', colors.badge)}>
          {endpoint.method}
        </div>
        <code className="text-sm font-mono text-agentfi-text flex-1 truncate">
          {endpoint.path}
        </code>
        <span className="text-sm text-agentfi-text-secondary hidden sm:inline">
          {endpoint.title}
        </span>
        <motion.div
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.15 }}
        >
          <ChevronDown className="h-4 w-4 text-agentfi-text-muted" />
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
              {/* Description */}
              <p className="text-sm text-agentfi-text-secondary leading-relaxed">
                {endpoint.description}
              </p>

              {/* Parameters table */}
              {endpoint.params.length > 0 && (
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
                        {endpoint.params.map((param, i) => (
                          <tr key={param.name} className={cn('border-t border-agentfi-border', i % 2 === 1 && 'bg-agentfi-bg-secondary/50')}>
                            <td className="px-3 py-2">
                              <code className="text-xs font-mono text-agentfi-text">{param.name}</code>
                            </td>
                            <td className="px-3 py-2 text-xs text-agentfi-text-muted font-mono">
                              {param.type}
                            </td>
                            <td className="px-3 py-2 hidden sm:table-cell">
                              {param.required ? (
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 border-red-500/20 text-red-400">Required</Badge>
                              ) : (
                                <span className="text-xs text-agentfi-text-muted">Optional</span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-xs text-agentfi-text-secondary">
                              {param.description}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Request example */}
              <div>
                <h4 className="text-xs font-medium uppercase tracking-wider text-agentfi-text-muted mb-3">
                  Example Request
                </h4>
                <CodeBlock code={endpoint.codeExample} language="bash" filename="Terminal" />
              </div>

              {/* Response example */}
              <div>
                <h4 className="text-xs font-medium uppercase tracking-wider text-agentfi-text-muted mb-3">
                  Response
                </h4>
                <CodeBlock code={endpoint.responseExample} language="json" filename="response.json" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// -----------------------------------------------------------
// API Reference Page
// -----------------------------------------------------------
export function ApiReferencePage() {
  return (
    <div className="space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <h1 className="text-3xl font-bold tracking-tight text-agentfi-text">
          API Reference
        </h1>
        <p className="text-lg text-agentfi-text-secondary leading-relaxed max-w-2xl">
          Complete reference for the AgentFi REST API. All endpoints require
          authentication via API key or Solana wallet signature.
        </p>

        <div className="flex items-center gap-2 text-sm">
          <Badge variant="outline" className="border-agentfi-border text-agentfi-text-muted text-xs">
            Base URL
          </Badge>
          <code className="text-sm font-mono text-agentfi-text-secondary">
            https://api.agentfi.dev
          </code>
        </div>

        <Callout variant="info" title="Rate Limits">
          The API enforces rate limits of 100 requests/minute on the free tier and 1,000 requests/minute on Pro. Exceeding the limit returns a <code className="text-xs bg-agentfi-border/40 px-1 py-0.5 rounded font-mono">429 Too Many Requests</code> response.
        </Callout>
      </motion.div>

      {/* Endpoints */}
      <div className="space-y-3">
        {endpoints.map((endpoint) => (
          <EndpointCard key={endpoint.id} endpoint={endpoint} />
        ))}
      </div>
    </div>
  );
}
