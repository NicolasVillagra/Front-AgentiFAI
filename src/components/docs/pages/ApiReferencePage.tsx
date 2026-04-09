'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Callout } from '../Callout';
import { CodeTabs, CodeBlock } from '../CodeTabs';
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
  codeTabs: { label: string; language: string; code: string; filename?: string }[];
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
    codeTabs: [
      {
        label: 'cURL',
        language: 'bash',
        filename: 'Terminal',
        code: `curl -X POST https://api.agentfi.dev/v1/agents \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Monitor SOL price and alert me on significant changes.",
    "riskLevel": "low",
    "schedule": "*/30 * * * *",
    "userWallet": "7xK...abc"
  }'`,
      },
      {
        label: 'Node.js',
        language: 'javascript',
        filename: 'create-agent.js',
        code: `const res = await fetch('https://api.agentfi.dev/v1/agents', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    prompt: 'Monitor SOL price and alert me on significant changes.',
    riskLevel: 'low',
    schedule: '*/30 * * * *',
    userWallet: '7xK...abc',
  }),
});
const agent = await res.json();`,
      },
      {
        label: 'Python',
        language: 'python',
        filename: 'create_agent.py',
        code: `import requests

res = requests.post('https://api.agentfi.dev/v1/agents',
    headers={'Authorization': 'Bearer YOUR_API_KEY'},
    json={
        'prompt': 'Monitor SOL price and alert me on significant changes.',
        'riskLevel': 'low',
        'schedule': '*/30 * * * *',
        'userWallet': '7xK...abc',
    },
)
agent = res.json()`,
      },
    ],
    responseExample: `{
  "agentId": "agent_7f3a2b1c4d",
  "agent": {
    "id": "agent_7f3a2b1c4d",
    "name": "SOL Price Monitor",
    "description": "Monitors SOL/USDC price every 30 minutes and sends alerts.",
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
    codeTabs: [
      {
        label: 'cURL',
        language: 'bash',
        filename: 'Terminal',
        code: `curl -X GET "https://api.agentfi.dev/v1/agents?status=running&limit=10" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
      },
      {
        label: 'Node.js',
        language: 'javascript',
        filename: 'list-agents.js',
        code: `const res = await fetch(
  'https://api.agentfi.dev/v1/agents?status=running&limit=10',
  { headers: { 'Authorization': 'Bearer YOUR_API_KEY' } },
);
const { agents } = await res.json();`,
      },
      {
        label: 'Python',
        language: 'python',
        filename: 'list_agents.py',
        code: `import requests

res = requests.get('https://api.agentfi.dev/v1/agents',
    headers={'Authorization': 'Bearer YOUR_API_KEY'},
    params={'status': 'running', 'limit': 10},
)
agents = res.json()['agents']`,
      },
    ],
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
    codeTabs: [
      {
        label: 'cURL',
        language: 'bash',
        filename: 'Terminal',
        code: `curl -X GET "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
      },
      {
        label: 'Node.js',
        language: 'javascript',
        filename: 'get-agent.js',
        code: `const res = await fetch(
  'https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d',
  { headers: { 'Authorization': 'Bearer YOUR_API_KEY' } },
);
const agent = await res.json();`,
      },
      {
        label: 'Python',
        language: 'python',
        filename: 'get_agent.py',
        code: `import requests

res = requests.get('https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d',
    headers={'Authorization': 'Bearer YOUR_API_KEY'},
)
agent = res.json()`,
      },
    ],
    responseExample: `{
  "id": "agent_7f3a2b1c4d",
  "name": "SOL Price Monitor",
  "status": "running",
  "riskLevel": "low",
  "schedule": "*/30 * * * *",
  "tools": [
    { "name": "get_token_price", "tested": true },
    { "name": "send_notification", "tested": true }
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
    codeTabs: [
      {
        label: 'cURL',
        language: 'bash',
        filename: 'Terminal',
        code: `curl -X POST "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/execute" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"params": {"token": "SOL", "alertThreshold": 5}}'`,
      },
      {
        label: 'Node.js',
        language: 'javascript',
        filename: 'execute-agent.js',
        code: `const res = await fetch(
  'https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/execute',
  {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ params: { token: 'SOL', alertThreshold: 5 } }),
  },
);
const execution = await res.json();`,
      },
      {
        label: 'Python',
        language: 'python',
        filename: 'execute_agent.py',
        code: `import requests

res = requests.post(
    'https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/execute',
    headers={'Authorization': 'Bearer YOUR_API_KEY'},
    json={'params': {'token': 'SOL', 'alertThreshold': 5}},
)
execution = res.json()`,
      },
    ],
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
    codeTabs: [
      {
        label: 'cURL',
        language: 'bash',
        filename: 'Terminal',
        code: `curl -X POST "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/chat" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"message": "What was the SOL price 6 hours ago?"}'`,
      },
      {
        label: 'Node.js',
        language: 'javascript',
        filename: 'chat.js',
        code: `const res = await fetch(
  'https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/chat',
  {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message: 'What was the SOL price 6 hours ago?' }),
  },
);
const reply = await res.json();`,
      },
      {
        label: 'Python',
        language: 'python',
        filename: 'chat.py',
        code: `import requests

res = requests.post(
    'https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/chat',
    headers={'Authorization': 'Bearer YOUR_API_KEY'},
    json={'message': 'What was the SOL price 6 hours ago?'},
)
reply = res.json()`,
      },
    ],
    responseExample: `{
  "messageId": "msg_a1b2c3d4",
  "role": "agent",
  "content": "Six hours ago, SOL was at $148.20. Currently $152.85, a 3.14% increase.",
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
    codeTabs: [
      {
        label: 'cURL',
        language: 'bash',
        filename: 'Terminal',
        code: `curl -X GET "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/logs?limit=5" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
      },
      {
        label: 'Node.js',
        language: 'javascript',
        filename: 'get-logs.js',
        code: `const res = await fetch(
  'https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/logs?limit=5',
  { headers: { 'Authorization': 'Bearer YOUR_API_KEY' } },
);
const { logs } = await res.json();`,
      },
      {
        label: 'Python',
        language: 'python',
        filename: 'get_logs.py',
        code: `import requests

res = requests.get('https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/logs',
    headers={'Authorization': 'Bearer YOUR_API_KEY'},
    params={'limit': 5},
)
logs = res.json()['logs']`,
      },
    ],
    responseExample: `{
  "logs": [
    {
      "id": "exec_9c8b7a6d",
      "startedAt": "2025-01-15T14:00:00Z",
      "finishedAt": "2025-01-15T14:00:03Z",
      "status": "success",
      "resultSummary": "Checked SOL price ($152.85). No alert triggered.",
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
    codeTabs: [
      {
        label: 'cURL',
        language: 'bash',
        filename: 'Terminal',
        code: `curl -X GET "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/stats?period=7d" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
      },
      {
        label: 'Node.js',
        language: 'javascript',
        filename: 'get-stats.js',
        code: `const res = await fetch(
  'https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/stats?period=7d',
  { headers: { 'Authorization': 'Bearer YOUR_API_KEY' } },
);
const stats = await res.json();`,
      },
      {
        label: 'Python',
        language: 'python',
        filename: 'get_stats.py',
        code: `import requests

res = requests.get('https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d/stats',
    headers={'Authorization': 'Bearer YOUR_API_KEY'},
    params={'period': '7d'},
)
stats = res.json()`,
      },
    ],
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
    codeTabs: [
      {
        label: 'cURL',
        language: 'bash',
        filename: 'Terminal',
        code: `curl -X DELETE "https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
      },
      {
        label: 'Node.js',
        language: 'javascript',
        filename: 'delete-agent.js',
        code: `const res = await fetch(
  'https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d',
  {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer YOUR_API_KEY' },
  },
);
const result = await res.json();`,
      },
      {
        label: 'Python',
        language: 'python',
        filename: 'delete_agent.py',
        code: `import requests

res = requests.delete(
    'https://api.agentfi.dev/v1/agents/agent_7f3a2b1c4d',
    headers={'Authorization': 'Bearer YOUR_API_KEY'},
)
result = res.json()`,
      },
    ],
    responseExample: `{
  "message": "Agent deleted successfully",
  "agentId": "agent_7f3a2b1c4d",
  "deletedAt": "2025-01-15T15:00:00Z"
}`,
  },
];

// -----------------------------------------------------------
// Method style mapping
// -----------------------------------------------------------
const methodStyles: Record<string, { badge: string; accent: string }> = {
  POST: {
    badge: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    accent: 'border-l-emerald-500',
  },
  GET: {
    badge: 'bg-sky-400/10 text-sky-400 border border-sky-400/20',
    accent: 'border-l-sky-400',
  },
  DELETE: {
    badge: 'bg-red-500/10 text-red-400 border border-red-500/20',
    accent: 'border-l-red-500',
  },
};

// -----------------------------------------------------------
// EndpointCard
// -----------------------------------------------------------
function EndpointCard({ endpoint }: { endpoint: Endpoint }) {
  const [expanded, setExpanded] = useState(false);
  const style = methodStyles[endpoint.method];

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('rounded-xl border overflow-hidden', expanded ? 'border-zinc-500' : 'border-agentfi-border', style.accent, 'border-l-2')}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-3 w-full p-4 text-left hover:bg-white/[0.02] transition-colors"
      >
        <span className={cn('rounded-md px-2 py-0.5 text-[11px] font-bold font-mono shrink-0', style.badge)}>
          {endpoint.method}
        </span>
        <code className="text-sm font-mono text-agentfi-text flex-1 truncate">
          {endpoint.path}
        </code>
        <span className="text-sm text-agentfi-text-secondary hidden md:inline shrink-0">
          {endpoint.title}
        </span>
        <motion.div
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.15 }}
          className="shrink-0"
        >
          <ChevronDown className="size-4 text-agentfi-text-muted" />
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
            <div className="border-t border-agentfi-border p-5 space-y-6">
              {/* Description */}
              <p className="text-sm text-agentfi-text-secondary leading-relaxed">
                {endpoint.description}
              </p>

              {/* Parameters table */}
              {endpoint.params.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-agentfi-text-muted mb-3">
                    Parameters
                  </h4>
                  <div className="rounded-lg border border-agentfi-border overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-agentfi-bg-secondary/80">
                          <th className="text-left px-3.5 py-2.5 text-xs font-medium text-agentfi-text-muted">Name</th>
                          <th className="text-left px-3.5 py-2.5 text-xs font-medium text-agentfi-text-muted">Type</th>
                          <th className="text-left px-3.5 py-2.5 text-xs font-medium text-agentfi-text-muted hidden sm:table-cell">Required</th>
                          <th className="text-left px-3.5 py-2.5 text-xs font-medium text-agentfi-text-muted">Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-agentfi-border">
                        {endpoint.params.map((param) => (
                          <tr key={param.name} className="hover:bg-agentfi-card/50 transition-colors">
                            <td className="px-3.5 py-2.5">
                              <code className="text-xs font-mono text-agentfi-text">{param.name}</code>
                            </td>
                            <td className="px-3.5 py-2.5">
                              <span className="text-[11px] font-mono text-agentfi-text-muted bg-agentfi-border/30 px-1.5 py-0.5 rounded">
                                {param.type}
                              </span>
                            </td>
                            <td className="px-3.5 py-2.5 hidden sm:table-cell">
                              {param.required ? (
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 border-red-500/20 text-red-400">Required</Badge>
                              ) : (
                                <span className="text-xs text-agentfi-text-muted">Optional</span>
                              )}
                            </td>
                            <td className="px-3.5 py-2.5 text-xs text-agentfi-text-secondary leading-relaxed">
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
                <h4 className="text-xs font-semibold uppercase tracking-wider text-agentfi-text-muted mb-3">
                  Example Request
                </h4>
                <CodeTabs tabs={endpoint.codeTabs} />
              </div>

              {/* Response example */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-agentfi-text-muted mb-3">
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
    <div className="space-y-10">
      {/* Intro */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Badge variant="outline" className="border-agentfi-border text-agentfi-text-muted text-xs font-mono">
            Base URL
          </Badge>
          <code className="text-sm font-mono text-agentfi-text-secondary">
            https://api.agentfi.dev
          </code>
        </div>
        <Callout variant="info" title="Rate Limits">
          The API enforces rate limits of <strong>100 req/min</strong> on the free tier and <strong>1,000 req/min</strong> on Pro. Exceeding returns a <code className="text-xs bg-agentfi-border/30 px-1.5 py-0.5 rounded font-mono">429 Too Many Requests</code> response.
        </Callout>
      </motion.div>

      {/* Endpoints */}
      <div id="endpoints" className="space-y-3 scroll-mt-20">
        {endpoints.map((endpoint) => (
          <EndpointCard key={endpoint.id} endpoint={endpoint} />
        ))}
      </div>
    </div>
  );
}
