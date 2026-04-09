'use client';

import { useState } from 'react';
import {
  Activity,
  Coins,
  Cpu,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Zap,
  Filter,
  Download,
  RefreshCw,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import {
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Bar,
  BarChart,
} from 'recharts';

// ============================================================
// Types
// ============================================================
interface ExecutionRecord {
  id: string;
  agentName: string;
  agentId: string;
  status: 'success' | 'failed' | 'running';
  tokensUsed: number;
  cost: number;
  duration: number; // seconds
  timestamp: string;
  model: string;
}

interface DailyStats {
  date: string;
  executions: number;
  tokens: number;
  cost: number;
  success: number;
  failed: number;
}

interface HourlyActivity {
  hour: string;
  executions: number;
  tokens: number;
}

// ============================================================
// Mock Data
// ============================================================
const MOCK_EXECUTIONS: ExecutionRecord[] = [
  { id: 'exec-001', agentName: 'SolanaTrader Pro', agentId: 'agent-1', status: 'success', tokensUsed: 4820, cost: 0.0482, duration: 12.4, timestamp: '2025-01-15T14:32:00Z', model: 'gpt-4o' },
  { id: 'exec-002', agentName: 'NFT Price Oracle', agentId: 'agent-2', status: 'success', tokensUsed: 2140, cost: 0.0214, duration: 5.8, timestamp: '2025-01-15T14:28:00Z', model: 'gpt-4o-mini' },
  { id: 'exec-003', agentName: 'DeFi Monitor', agentId: 'agent-3', status: 'failed', tokensUsed: 890, cost: 0.0089, duration: 2.1, timestamp: '2025-01-15T14:15:00Z', model: 'gpt-4o-mini' },
  { id: 'exec-004', agentName: 'SolanaTrader Pro', agentId: 'agent-1', status: 'success', tokensUsed: 5230, cost: 0.0523, duration: 14.2, timestamp: '2025-01-15T13:55:00Z', model: 'gpt-4o' },
  { id: 'exec-005', agentName: 'Twitter Sentiment Bot', agentId: 'agent-4', status: 'success', tokensUsed: 3100, cost: 0.0310, duration: 8.7, timestamp: '2025-01-15T13:42:00Z', model: 'gpt-4o' },
  { id: 'exec-006', agentName: 'NFT Price Oracle', agentId: 'agent-2', status: 'success', tokensUsed: 1980, cost: 0.0198, duration: 4.9, timestamp: '2025-01-15T13:20:00Z', model: 'gpt-4o-mini' },
  { id: 'exec-007', agentName: 'DeFi Monitor', agentId: 'agent-3', status: 'success', tokensUsed: 2750, cost: 0.0275, duration: 7.3, timestamp: '2025-01-15T12:58:00Z', model: 'gpt-4o' },
  { id: 'exec-008', agentName: 'Wallet Analyzer', agentId: 'agent-5', status: 'running', tokensUsed: 1500, cost: 0.0150, duration: 3.2, timestamp: '2025-01-15T12:45:00Z', model: 'gpt-4o-mini' },
  { id: 'exec-009', agentName: 'SolanaTrader Pro', agentId: 'agent-1', status: 'success', tokensUsed: 6100, cost: 0.0610, duration: 16.8, timestamp: '2025-01-15T12:30:00Z', model: 'gpt-4o' },
  { id: 'exec-010', agentName: 'Twitter Sentiment Bot', agentId: 'agent-4', status: 'success', tokensUsed: 2890, cost: 0.0289, duration: 7.9, timestamp: '2025-01-15T12:10:00Z', model: 'gpt-4o' },
  { id: 'exec-011', agentName: 'NFT Price Oracle', agentId: 'agent-2', status: 'failed', tokensUsed: 420, cost: 0.0042, duration: 1.0, timestamp: '2025-01-15T11:55:00Z', model: 'gpt-4o-mini' },
  { id: 'exec-012', agentName: 'DeFi Monitor', agentId: 'agent-3', status: 'success', tokensUsed: 3400, cost: 0.0340, duration: 9.5, timestamp: '2025-01-15T11:38:00Z', model: 'gpt-4o' },
  { id: 'exec-013', agentName: 'SolanaTrader Pro', agentId: 'agent-1', status: 'success', tokensUsed: 4900, cost: 0.0490, duration: 13.1, timestamp: '2025-01-15T11:20:00Z', model: 'gpt-4o' },
  { id: 'exec-014', agentName: 'Wallet Analyzer', agentId: 'agent-5', status: 'success', tokensUsed: 2200, cost: 0.0220, duration: 6.2, timestamp: '2025-01-15T11:05:00Z', model: 'gpt-4o-mini' },
  { id: 'exec-015', agentName: 'Twitter Sentiment Bot', agentId: 'agent-4', status: 'success', tokensUsed: 3350, cost: 0.0335, duration: 8.4, timestamp: '2025-01-15T10:50:00Z', model: 'gpt-4o' },
  { id: 'exec-016', agentName: 'NFT Price Oracle', agentId: 'agent-2', status: 'success', tokensUsed: 2050, cost: 0.0205, duration: 5.3, timestamp: '2025-01-15T10:35:00Z', model: 'gpt-4o-mini' },
  { id: 'exec-017', agentName: 'DeFi Monitor', agentId: 'agent-3', status: 'success', tokensUsed: 2980, cost: 0.0298, duration: 8.1, timestamp: '2025-01-15T10:18:00Z', model: 'gpt-4o' },
  { id: 'exec-018', agentName: 'SolanaTrader Pro', agentId: 'agent-1', status: 'success', tokensUsed: 5680, cost: 0.0568, duration: 15.5, timestamp: '2025-01-15T10:00:00Z', model: 'gpt-4o' },
];

const MOCK_DAILY_STATS: DailyStats[] = [
  { date: 'Jan 9', executions: 22, tokens: 58400, cost: 0.584, success: 20, failed: 2 },
  { date: 'Jan 10', executions: 31, tokens: 78200, cost: 0.782, success: 28, failed: 3 },
  { date: 'Jan 11', executions: 28, tokens: 71400, cost: 0.714, success: 26, failed: 2 },
  { date: 'Jan 12', executions: 35, tokens: 89200, cost: 0.892, success: 32, failed: 3 },
  { date: 'Jan 13', executions: 19, tokens: 47800, cost: 0.478, success: 17, failed: 2 },
  { date: 'Jan 14', executions: 42, tokens: 108500, cost: 1.085, success: 38, failed: 4 },
  { date: 'Jan 15', executions: 38, tokens: 97300, cost: 0.973, success: 35, failed: 3 },
];

const HOURLY_ACTIVITY: HourlyActivity[] = [
  { hour: '00:00', executions: 2, tokens: 4200 },
  { hour: '02:00', executions: 1, tokens: 1800 },
  { hour: '04:00', executions: 0, tokens: 0 },
  { hour: '06:00', executions: 3, tokens: 6400 },
  { hour: '08:00', executions: 5, tokens: 12800 },
  { hour: '10:00', executions: 8, tokens: 19600 },
  { hour: '12:00', executions: 11, tokens: 28400 },
  { hour: '14:00', executions: 9, tokens: 23200 },
  { hour: '16:00', executions: 7, tokens: 18000 },
  { hour: '18:00', executions: 6, tokens: 15600 },
  { hour: '20:00', executions: 4, tokens: 10200 },
  { hour: '22:00', executions: 3, tokens: 7800 },
];

// ============================================================
// Computed Values
// ============================================================
const TOTAL_EXECUTIONS = MOCK_EXECUTIONS.length;
const TOTAL_TOKENS = MOCK_EXECUTIONS.reduce((sum, e) => sum + e.tokensUsed, 0);
const TOTAL_COST = MOCK_EXECUTIONS.reduce((sum, e) => sum + e.cost, 0);
const SUCCESS_RATE = ((MOCK_EXECUTIONS.filter(e => e.status === 'success').length / TOTAL_EXECUTIONS) * 100).toFixed(1);
const AVG_DURATION = (MOCK_EXECUTIONS.reduce((sum, e) => sum + e.duration, 0) / TOTAL_EXECUTIONS).toFixed(1);

// ============================================================
// Chart Configs
// ============================================================
const executionsChartConfig = {
  executions: { label: 'Executions', color: '#FAFAFA' },
  success: { label: 'Success', color: '#4ADE80' },
  failed: { label: 'Failed', color: '#F87171' },
} satisfies ChartConfig;

const tokensChartConfig = {
  tokens: { label: 'Tokens', color: '#A1A1AA' },
} satisfies ChartConfig;

const hourlyChartConfig = {
  executions: { label: 'Executions', color: '#FAFAFA' },
  tokens: { label: 'Tokens (÷1000)', color: '#4ADE80' },
} satisfies ChartConfig;

// ============================================================
// Helper Functions
// ============================================================
function formatTimestamp(ts: string) {
  const date = new Date(ts);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatDate(ts: string) {
  const date = new Date(ts);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatDuration(seconds: number) {
  if (seconds < 1) return `${Math.round(seconds * 1000)}ms`;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}m ${secs}s`;
}

function StatusBadge({ status }: { status: ExecutionRecord['status'] }) {
  const variants: Record<string, { className: string; label: string }> = {
    success: { className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', label: 'Success' },
    failed: { className: 'bg-red-500/10 text-red-400 border-red-500/20', label: 'Failed' },
    running: { className: 'bg-amber-500/10 text-amber-400 border-amber-500/20', label: 'Running' },
  };
  const v = variants[status];
  return (
    <Badge variant="outline" className={v.className}>
      <span className={`size-1.5 rounded-full ${status === 'success' ? 'bg-emerald-400' : status === 'failed' ? 'bg-red-400' : 'bg-amber-400 animate-pulse'}`} />
      {v.label}
    </Badge>
  );
}

// ============================================================
// Stat Card
// ============================================================
function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  trendValue,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: 'up' | 'down';
  trendValue?: string;
}) {
  return (
    <Card className="bg-agentfi-card border-agentfi-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardDescription className="text-agentfi-text-secondary text-xs font-medium uppercase tracking-wider">
          {title}
        </CardDescription>
        <div className="size-8 rounded-lg bg-agentfi-border/50 flex items-center justify-center">
          <Icon className="size-4 text-agentfi-text-secondary" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-agentfi-text tracking-tight">{value}</span>
          {trend && trendValue && (
            <span className={`flex items-center gap-0.5 text-xs font-medium mb-0.5 ${trend === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>
              {trend === 'up' ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
              {trendValue}
            </span>
          )}
        </div>
        <p className="text-xs text-agentfi-text-muted mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}

// ============================================================
// Main Component
// ============================================================
export function AnalyticsView() {
  const [timeRange, setTimeRange] = useState('7d');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [agentFilter, setAgentFilter] = useState<string>('all');

  const filteredExecutions = MOCK_EXECUTIONS.filter((e) => {
    if (statusFilter !== 'all' && e.status !== statusFilter) return false;
    if (agentFilter !== 'all' && e.agentName !== agentFilter) return false;
    return true;
  });

  const uniqueAgents = Array.from(new Set(MOCK_EXECUTIONS.map(e => e.agentName)));

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-agentfi-text tracking-tight">Analytics</h1>
            <p className="text-sm text-agentfi-text-secondary mt-1">
              Monitor your agent execution metrics, usage, and costs
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="bg-agentfi-card border-agentfi-border text-agentfi-text-secondary text-xs h-8 w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-agentfi-card border-agentfi-border">
                <SelectItem value="24h">Last 24h</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <button className="flex items-center gap-1.5 px-3 h-8 rounded-md text-xs font-medium text-agentfi-text-secondary hover:text-agentfi-text border border-agentfi-border hover:border-agentfi-purple/30 transition-colors">
              <RefreshCw className="size-3" />
              Refresh
            </button>
            <button className="flex items-center gap-1.5 px-3 h-8 rounded-md text-xs font-medium text-agentfi-text-secondary hover:text-agentfi-text border border-agentfi-border hover:border-agentfi-purple/30 transition-colors">
              <Download className="size-3" />
              Export
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Executions"
            value={TOTAL_EXECUTIONS.toLocaleString()}
            description="Across all agents"
            icon={Activity}
            trend="up"
            trendValue="+12.5%"
          />
          <StatCard
            title="Total Tokens"
            value={TOTAL_TOKENS.toLocaleString()}
            description="Tokens consumed"
            icon={Cpu}
            trend="up"
            trendValue="+8.2%"
          />
          <StatCard
            title="Credits Spent"
            value={`$${TOTAL_COST.toFixed(4)}`}
            description="Total API cost"
            icon={Coins}
            trend="up"
            trendValue="+5.7%"
          />
          <StatCard
            title="Success Rate"
            value={`${SUCCESS_RATE}%`}
            description={`${AVG_DURATION}s avg duration`}
            icon={Zap}
            trend="up"
            trendValue="+2.1%"
          />
        </div>

        {/* Charts Section */}
        <Tabs defaultValue="executions" className="space-y-4">
          <div className="flex items-center justify-between">
            <TabsList className="bg-agentfi-card border border-agentfi-border">
              <TabsTrigger value="executions" className="text-xs data-[state=active]:bg-agentfi-border data-[state=active]:text-agentfi-text">
                Executions
              </TabsTrigger>
              <TabsTrigger value="tokens" className="text-xs data-[state=active]:bg-agentfi-border data-[state=active]:text-agentfi-text">
                Token Usage
              </TabsTrigger>
              <TabsTrigger value="hourly" className="text-xs data-[state=active]:bg-agentfi-border data-[state=active]:text-agentfi-text">
                Hourly
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Executions Over Time */}
          <TabsContent value="executions">
            <Card className="bg-agentfi-card border-agentfi-border">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-semibold text-agentfi-text">Executions Over Time</CardTitle>
                    <CardDescription className="text-xs text-agentfi-text-secondary mt-0.5">
                      Daily agent execution count — success vs failed
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-agentfi-text-muted">
                    <span className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-emerald-400" />
                      Success
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-red-400" />
                      Failed
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ChartContainer config={executionsChartConfig} className="h-[300px] w-full">
                  <BarChart data={MOCK_DAILY_STATS} barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272A" />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: '#52525B' }}
                      dy={10}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: '#52525B' }}
                      dx={-10}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="success" fill="#4ADE80" radius={[4, 4, 0, 0]} stackId="a" />
                    <Bar dataKey="failed" fill="#F87171" radius={[0, 0, 0, 0]} stackId="a" />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Token Usage */}
          <TabsContent value="tokens">
            <Card className="bg-agentfi-card border-agentfi-border">
              <CardHeader className="pb-4">
                <div>
                  <CardTitle className="text-sm font-semibold text-agentfi-text">Token Usage Over Time</CardTitle>
                  <CardDescription className="text-xs text-agentfi-text-secondary mt-0.5">
                    Daily token consumption across all agents
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <ChartContainer config={tokensChartConfig} className="h-[300px] w-full">
                  <AreaChart data={MOCK_DAILY_STATS}>
                    <defs>
                      <linearGradient id="tokenGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#A1A1AA" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="#A1A1AA" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272A" />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: '#52525B' }}
                      dy={10}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: '#52525B' }}
                      dx={-10}
                      tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                    />
                    <ChartTooltip
                      content={<ChartTooltipContent formatter={(value) => `${Number(value).toLocaleString()}`} />}
                    />
                    <Area
                      type="monotone"
                      dataKey="tokens"
                      stroke="#A1A1AA"
                      strokeWidth={2}
                      fill="url(#tokenGradient)"
                    />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Hourly Activity */}
          <TabsContent value="hourly">
            <Card className="bg-agentfi-card border-agentfi-border">
              <CardHeader className="pb-4">
                <div>
                  <CardTitle className="text-sm font-semibold text-agentfi-text">Hourly Activity</CardTitle>
                  <CardDescription className="text-xs text-agentfi-text-secondary mt-0.5">
                    Execution distribution by hour (today)
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <ChartContainer config={hourlyChartConfig} className="h-[300px] w-full">
                  <AreaChart data={HOURLY_ACTIVITY}>
                    <defs>
                      <linearGradient id="hourlyExecGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FAFAFA" stopOpacity={0.15} />
                        <stop offset="100%" stopColor="#FAFAFA" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="hourlyTokenGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4ADE80" stopOpacity={0.15} />
                        <stop offset="100%" stopColor="#4ADE80" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272A" />
                    <XAxis
                      dataKey="hour"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: '#52525B' }}
                      dy={10}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: '#52525B' }}
                      dx={-10}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="executions"
                      stroke="#FAFAFA"
                      strokeWidth={2}
                      fill="url(#hourlyExecGradient)"
                    />
                    <Area
                      type="monotone"
                      dataKey="tokens"
                      stroke="#4ADE80"
                      strokeWidth={2}
                      fill="url(#hourlyTokenGradient)"
                      strokeDasharray="4 2"
                    />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Execution History Table */}
        <Card className="bg-agentfi-card border-agentfi-border">
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-sm font-semibold text-agentfi-text">Execution History</CardTitle>
                <CardDescription className="text-xs text-agentfi-text-secondary mt-0.5">
                  Recent agent executions with detailed metrics
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="bg-agentfi-bg border-agentfi-border text-agentfi-text-secondary text-xs h-8 w-[110px]">
                    <Filter className="size-3 mr-1" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent className="bg-agentfi-card border-agentfi-border">
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="running">Running</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={agentFilter} onValueChange={setAgentFilter}>
                  <SelectTrigger className="bg-agentfi-bg border-agentfi-border text-agentfi-text-secondary text-xs h-8 w-[160px]">
                    <SelectValue placeholder="Agent" />
                  </SelectTrigger>
                  <SelectContent className="bg-agentfi-card border-agentfi-border">
                    <SelectItem value="all">All Agents</SelectItem>
                    {uniqueAgents.map((name) => (
                      <SelectItem key={name} value={name}>{name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="max-h-[480px] overflow-y-auto custom-scrollbar rounded-lg border border-agentfi-border">
              <Table>
                <TableHeader>
                  <TableRow className="border-agentfi-border hover:bg-transparent">
                    <TableHead className="text-agentfi-text-muted text-xs font-medium">Status</TableHead>
                    <TableHead className="text-agentfi-text-muted text-xs font-medium">Agent</TableHead>
                    <TableHead className="text-agentfi-text-muted text-xs font-medium">Model</TableHead>
                    <TableHead className="text-agentfi-text-muted text-xs font-medium text-right">Tokens</TableHead>
                    <TableHead className="text-agentfi-text-muted text-xs font-medium text-right">Cost</TableHead>
                    <TableHead className="text-agentfi-text-muted text-xs font-medium text-right">Duration</TableHead>
                    <TableHead className="text-agentfi-text-muted text-xs font-medium text-right">Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredExecutions.map((exec) => (
                    <TableRow key={exec.id} className="border-agentfi-border/50 hover:bg-agentfi-border/20 transition-colors">
                      <TableCell>
                        <StatusBadge status={exec.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-agentfi-text">{exec.agentName}</span>
                          <span className="text-[10px] text-agentfi-text-muted font-mono">{exec.id}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-mono text-agentfi-text-secondary px-2 py-0.5 rounded bg-agentfi-bg">
                          {exec.model}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-sm font-mono text-agentfi-text tabular-nums">
                          {exec.tokensUsed.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-sm font-mono text-agentfi-text-secondary tabular-nums">
                          ${exec.cost.toFixed(4)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1 text-agentfi-text-secondary">
                          <Clock className="size-3" />
                          <span className="text-sm font-mono tabular-nums">{formatDuration(exec.duration)}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-xs text-agentfi-text-secondary">{formatTimestamp(exec.timestamp)}</span>
                          <span className="text-[10px] text-agentfi-text-muted">{formatDate(exec.timestamp)}</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {/* Table footer */}
            <div className="flex items-center justify-between pt-3 text-xs text-agentfi-text-muted">
              <span>
                Showing {filteredExecutions.length} of {MOCK_EXECUTIONS.length} executions
              </span>
              <div className="flex items-center gap-1">
                <span>Total tokens: <span className="font-mono text-agentfi-text-secondary">{filteredExecutions.reduce((s, e) => s + e.tokensUsed, 0).toLocaleString()}</span></span>
                <span className="mx-2">·</span>
                <span>Total cost: <span className="font-mono text-agentfi-text-secondary">${filteredExecutions.reduce((s, e) => s + e.cost, 0).toFixed(4)}</span></span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
