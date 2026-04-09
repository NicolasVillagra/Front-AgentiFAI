'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  KeyRound,
  Plus,
  Eye,
  EyeOff,
  Copy,
  Check,
  Trash2,
  AlertTriangle,
  Shield,
  Zap,
  Globe,
  Code2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

// -----------------------------------------------------------
// Animation
// -----------------------------------------------------------
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

// -----------------------------------------------------------
// Types
// -----------------------------------------------------------
interface ApiKey {
  id: string;
  name: string;
  key: string;
  prefix: 'Production' | 'Development' | 'CI-CD';
  created: string;
  lastUsed: string;
  status: 'active' | 'revoked';
}

// -----------------------------------------------------------
// Mock data
// -----------------------------------------------------------
const initialKeys: ApiKey[] = [
  {
    id: 'key_001',
    name: 'Production API',
    key: 'afi_prod_k8x2mPnQrStUvWxYz',
    prefix: 'Production',
    created: 'Nov 12, 2024',
    lastUsed: '2 hours ago',
    status: 'active',
  },
  {
    id: 'key_002',
    name: 'Staging Deploy',
    key: 'afi_dev_aB3cD4eF5gH6iJ7kL8m',
    prefix: 'Development',
    created: 'Dec 1, 2024',
    lastUsed: '5 hours ago',
    status: 'active',
  },
  {
    id: 'key_003',
    name: 'CI/CD Pipeline',
    key: 'afi_ci_X9y8Z7w6V5u4T3s2R1q',
    prefix: 'CI-CD',
    created: 'Dec 10, 2024',
    lastUsed: '1 day ago',
    status: 'active',
  },
  {
    id: 'key_004',
    name: 'Old Integration',
    key: 'afi_prod_qWeRtYuIoP1a2S3d4F5',
    prefix: 'Production',
    created: 'Oct 5, 2024',
    lastUsed: '30 days ago',
    status: 'revoked',
  },
];

// -----------------------------------------------------------
// Helper: mask key
// -----------------------------------------------------------
function maskKey(key: string): string {
  return '****' + key.slice(-4);
}

// -----------------------------------------------------------
// RevealButton
// -----------------------------------------------------------
function RevealButton({ revealed, onToggle }: { revealed: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className="p-1 rounded-md text-agentfi-text-muted hover:text-agentfi-text hover:bg-agentfi-border/50 transition-colors"
      aria-label={revealed ? 'Hide key' : 'Reveal key'}
    >
      {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
    </button>
  );
}

// -----------------------------------------------------------
// CopyButton
// -----------------------------------------------------------
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Copied to clipboard');
    } catch {
      toast.error('Failed to copy');
    }
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      className="p-1 rounded-md text-agentfi-text-muted hover:text-agentfi-text hover:bg-agentfi-border/50 transition-colors"
      aria-label="Copy key"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-400" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </button>
  );
}

// -----------------------------------------------------------
// Stats bar
// -----------------------------------------------------------
function StatsBar({ keys }: { keys: ApiKey[] }) {
  const total = keys.length;
  const active = keys.filter((k) => k.status === 'active').length;
  const revoked = total - active;
  const createdThisMonth = keys.filter((k) => k.created.startsWith('Dec')).length;

  const stats = [
    { label: 'Total Keys', value: total, icon: <KeyRound className="h-4 w-4" /> },
    { label: 'Active', value: active, icon: <Zap className="h-4 w-4" /> },
    { label: 'Revoked', value: revoked, icon: <Trash2 className="h-4 w-4" /> },
    { label: 'Created this month', value: createdThisMonth, icon: <Plus className="h-4 w-4" /> },
  ];

  return (
    <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((s) => (
        <div key={s.label} className="glass-card p-4 flex items-center gap-3">
          <div className="text-agentfi-text-muted">{s.icon}</div>
          <div>
            <p className="text-xl font-semibold text-agentfi-text">{s.value}</p>
            <p className="text-xs text-agentfi-text-muted">{s.label}</p>
          </div>
        </div>
      ))}
    </motion.div>
  );
}

// -----------------------------------------------------------
// Info banner
// -----------------------------------------------------------
function InfoBanner() {
  return (
    <motion.div variants={item}>
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 flex gap-3">
        <Shield className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-400">
            Security Best Practices
          </p>
          <p className="text-xs text-agentfi-text-secondary mt-1">
            Never expose your API keys in client-side code or public repositories.
            Use environment variables, rotate keys regularly, and revoke any keys that
            may have been compromised. Each key should have a unique prefix to identify
            its purpose.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------
// CreateKeyDialog
// -----------------------------------------------------------
function CreateKeyDialog({
  onCreated,
}: {
  onCreated: (name: string, prefix: 'Production' | 'Development' | 'CI-CD', secret: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [prefix, setPrefix] = useState<'Production' | 'Development' | 'CI-CD'>('Production');

  const handleCreate = () => {
    if (!name.trim()) return;
    const random = Math.random().toString(36).slice(2, 18);
    const prefixMap = { Production: 'afi_prod', Development: 'afi_dev', 'CI-CD': 'afi_ci' };
    const secret = `${prefixMap[prefix]}_${random}`;
    setOpen(false);
    setName('');
    onCreated(name.trim(), prefix, secret);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-white text-zinc-900 hover:bg-zinc-200 gap-2">
          <Plus className="h-4 w-4" />
          Create API Key
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-agentfi-card border-agentfi-border">
        <DialogHeader>
          <DialogTitle className="text-agentfi-text">Create New API Key</DialogTitle>
          <DialogDescription className="text-agentfi-text-secondary">
            Generate a new API key for accessing the AgentFi platform.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 my-4">
          <div className="space-y-2">
            <Label className="text-sm text-agentfi-text-secondary">Key Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Production API"
              className="bg-agentfi-bg border-agentfi-border text-agentfi-text placeholder:text-agentfi-text-muted focus:border-zinc-500"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-agentfi-text-secondary">Environment</Label>
            <Select value={prefix} onValueChange={(v) => setPrefix(v as typeof prefix)}>
              <SelectTrigger className="bg-agentfi-bg border-agentfi-border text-agentfi-text">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-agentfi-card border-agentfi-border">
                <SelectItem value="Production" className="text-agentfi-text focus:bg-agentfi-border/50 focus:text-agentfi-text">Production</SelectItem>
                <SelectItem value="Development" className="text-agentfi-text focus:bg-agentfi-border/50 focus:text-agentfi-text">Development</SelectItem>
                <SelectItem value="CI-CD" className="text-agentfi-text focus:bg-agentfi-border/50 focus:text-agentfi-text">CI/CD</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="rounded-lg bg-agentfi-bg p-3 space-y-1">
            <p className="text-xs text-agentfi-text-secondary flex items-center gap-1.5">
              <Shield className="h-3 w-3" />
              The secret key will be shown only once after creation.
            </p>
            <p className="text-xs text-agentfi-text-muted">
              Make sure to copy and store it in a secure location.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="bg-white text-zinc-900 hover:bg-zinc-200"
          >
            Create Key
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// -----------------------------------------------------------
// SecretRevealDialog
// -----------------------------------------------------------
function SecretRevealDialog({
  secret,
  open,
  onClose,
}: {
  secret: string;
  open: boolean;
  onClose: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);

  const handleClose = () => {
    if (confirmed) {
      setConfirmed(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && confirmed && handleClose()}>
      <DialogContent
        className="bg-agentfi-card border-agentfi-border"
        onPointerDownOutside={(e) => {
          if (!confirmed) e.preventDefault();
        }}
        onInteractOutside={(e) => {
          if (!confirmed) e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-agentfi-text flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
            Save Your Secret Key
          </DialogTitle>
          <DialogDescription className="text-agentfi-text-secondary">
            This is the only time you will be able to view your secret key. Store it in a secure location.
          </DialogDescription>
        </DialogHeader>

        <div className="my-4 space-y-4">
          {/* Warning */}
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
            <p className="text-xs text-amber-400 font-medium">
              This secret will not be shown again.
            </p>
          </div>

          {/* Secret display */}
          <div className="rounded-lg bg-agentfi-bg border border-agentfi-border p-4 font-mono text-sm text-agentfi-text break-all select-all">
            {secret}
          </div>

          <CopyButton text={secret} />

          {/* Confirmation */}
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-agentfi-border bg-agentfi-bg accent-white"
            />
            <span className="text-sm text-agentfi-text-secondary group-hover:text-agentfi-text transition-colors">
              I have saved my secret key in a secure location
            </span>
          </label>
        </div>

        <DialogFooter>
          <Button
            onClick={handleClose}
            disabled={!confirmed}
            className="bg-white text-zinc-900 hover:bg-zinc-200"
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// -----------------------------------------------------------
// RevokeDialog
// -----------------------------------------------------------
function RevokeDialog({
  keyName,
  onRevoke,
}: {
  keyName: string;
  onRevoke: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-red-400 hover:text-red-400 hover:bg-red-500/10 gap-1.5 text-xs"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Revoke
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="bg-agentfi-card border-agentfi-border">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-agentfi-text flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-red-400" />
            Revoke API Key
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div>
              <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-3 mb-3">
                <p className="text-xs text-red-400 font-medium">
                  Warning: This action cannot be undone.
                </p>
              </div>
              <p className="text-agentfi-text-secondary">
                Are you sure you want to revoke{' '}
                <span className="text-agentfi-text font-medium">"{keyName}"</span>?
                All applications using this key will receive{' '}
                <span className="text-red-400 font-medium">401 Unauthorized</span>{' '}
                errors immediately.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="bg-agentfi-bg border-agentfi-border text-agentfi-text hover:bg-agentfi-border/50 hover:text-agentfi-text">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onRevoke}
            className="bg-red-500 text-white hover:bg-red-600"
          >
            Yes, revoke key
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// -----------------------------------------------------------
// KeysTable
// -----------------------------------------------------------
function KeysTable({
  keys,
  onRevoke,
}: {
  keys: ApiKey[];
  onRevoke: (id: string) => void;
}) {
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set());

  const toggleReveal = (id: string) => {
    setRevealedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <motion.div variants={item} className="glass-card p-6">
      <div className="overflow-x-auto">
        {/* Desktop table */}
        <div className="hidden sm:block min-w-[600px]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-agentfi-border">
                <th className="text-left py-3 px-2 text-xs font-medium text-agentfi-text-muted uppercase tracking-wide">
                  Name
                </th>
                <th className="text-left py-3 px-2 text-xs font-medium text-agentfi-text-muted uppercase tracking-wide">
                  Key
                </th>
                <th className="text-left py-3 px-2 text-xs font-medium text-agentfi-text-muted uppercase tracking-wide">
                  Created
                </th>
                <th className="text-left py-3 px-2 text-xs font-medium text-agentfi-text-muted uppercase tracking-wide">
                  Last Used
                </th>
                <th className="text-left py-3 px-2 text-xs font-medium text-agentfi-text-muted uppercase tracking-wide">
                  Status
                </th>
                <th className="text-right py-3 px-2 text-xs font-medium text-agentfi-text-muted uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-agentfi-border">
              {keys.map((k) => (
                <tr key={k.id} className="group">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <span className="text-agentfi-text font-medium">
                        {k.name}
                      </span>
                      <Badge
                        variant="outline"
                        className="border-agentfi-border text-agentfi-text-muted text-[10px]"
                      >
                        {k.prefix}
                      </Badge>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-1.5 font-mono text-xs text-agentfi-text-secondary">
                      <span>{revealedKeys.has(k.id) ? k.key : maskKey(k.key)}</span>
                      <RevealButton
                        revealed={revealedKeys.has(k.id)}
                        onToggle={() => toggleReveal(k.id)}
                      />
                      <CopyButton text={k.key} />
                    </div>
                  </td>
                  <td className="py-3 px-2 text-agentfi-text-muted text-xs whitespace-nowrap">
                    {k.created}
                  </td>
                  <td className="py-3 px-2 text-agentfi-text-muted text-xs whitespace-nowrap">
                    {k.lastUsed}
                  </td>
                  <td className="py-3 px-2">
                    <Badge
                      variant="outline"
                      className={`border-transparent text-[10px] ${
                        k.status === 'active'
                          ? 'text-emerald-400 bg-emerald-400/10'
                          : 'text-red-400 bg-red-400/10'
                      }`}
                    >
                      {k.status === 'active' ? 'Active' : 'Revoked'}
                    </Badge>
                  </td>
                  <td className="py-3 px-2 text-right">
                    {k.status === 'active' && (
                      <RevokeDialog
                        keyName={k.name}
                        onRevoke={() => onRevoke(k.id)}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="sm:hidden space-y-3">
          {keys.map((k) => (
            <div
              key={k.id}
              className="rounded-lg border border-agentfi-border p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-agentfi-text">
                    {k.name}
                  </span>
                  <Badge
                    variant="outline"
                    className={`border-transparent text-[10px] ${
                      k.status === 'active'
                        ? 'text-emerald-400 bg-emerald-400/10'
                        : 'text-red-400 bg-red-400/10'
                    }`}
                  >
                    {k.status}
                  </Badge>
                </div>
                <Badge
                  variant="outline"
                  className="border-agentfi-border text-agentfi-text-muted text-[10px]"
                >
                  {k.prefix}
                </Badge>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-xs text-agentfi-text-secondary">
                <span>{revealedKeys.has(k.id) ? k.key : maskKey(k.key)}</span>
                <RevealButton
                  revealed={revealedKeys.has(k.id)}
                  onToggle={() => toggleReveal(k.id)}
                />
                <CopyButton text={k.key} />
              </div>
              <div className="flex items-center justify-between text-xs text-agentfi-text-muted">
                <span>Created {k.created}</span>
                <span>Used {k.lastUsed}</span>
              </div>
              {k.status === 'active' && (
                <RevokeDialog keyName={k.name} onRevoke={() => onRevoke(k.id)} />
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------
// Quick Start Guide
// -----------------------------------------------------------
function QuickStartGuide() {
  return (
    <motion.div variants={item} className="glass-card p-6">
      <h3 className="text-sm font-semibold text-agentfi-text mb-4">
        Quick Start Guide
      </h3>
      <div className="space-y-4">
        {/* cURL */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Globe className="h-3.5 w-3.5 text-agentfi-text-muted" />
            <span className="text-xs font-medium text-agentfi-text-secondary uppercase tracking-wide">
              cURL
            </span>
          </div>
          <div className="rounded-lg bg-agentfi-bg border border-agentfi-border p-4 font-mono text-xs text-agentfi-text-secondary overflow-x-auto">
            <pre className="whitespace-pre">{`curl -X POST https://api.agentfi.dev/v1/agents/run \\
  -H "Authorization: Bearer afi_prod_k8x2..." \\
  -H "Content-Type: application/json" \\
  -d '{"agent_id": "agent_001", "input": "Check SOL price"}'`}</pre>
          </div>
        </div>

        {/* Node.js */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Code2 className="h-3.5 w-3.5 text-agentfi-text-muted" />
            <span className="text-xs font-medium text-agentfi-text-secondary uppercase tracking-wide">
              Node.js
            </span>
          </div>
          <div className="rounded-lg bg-agentfi-bg border border-agentfi-border p-4 font-mono text-xs text-agentfi-text-secondary overflow-x-auto">
            <pre className="whitespace-pre">{`const response = await fetch(
  'https://api.agentfi.dev/v1/agents/run',
  {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer afi_prod_k8x2...',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      agent_id: 'agent_001',
      input: 'Check SOL price'
    })
  }
);

const data = await response.json();`}</pre>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------
// ApiKeysContent (content only — used inside UserDashboard)
// -----------------------------------------------------------
export function ApiKeysContent() {
  const [keys, setKeys] = useState<ApiKey[]>(initialKeys);
  const [secretReveal, setSecretReveal] = useState<{
    open: boolean;
    secret: string;
  }>({ open: false, secret: '' });

  const handleCreate = (
    name: string,
    prefix: 'Production' | 'Development' | 'CI-CD',
    secret: string
  ) => {
    const newKey: ApiKey = {
      id: `key_${Date.now()}`,
      name,
      key: secret,
      prefix,
      created: 'Dec 18, 2024',
      lastUsed: 'Never',
      status: 'active',
    };
    setKeys((prev) => [newKey, ...prev]);
    setSecretReveal({ open: true, secret });
    toast.success('API key created successfully');
  };

  const handleRevoke = (id: string) => {
    setKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, status: 'revoked' as const } : k))
    );
    toast.success('API key revoked');
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <StatsBar keys={keys} />
      <InfoBanner />

      {/* Header with create button */}
      <motion.div
        variants={item}
        className="flex items-center justify-between"
      >
        <h3 className="text-sm font-semibold text-agentfi-text">
          Your API Keys
        </h3>
        <CreateKeyDialog onCreated={handleCreate} />
      </motion.div>

      <KeysTable keys={keys} onRevoke={handleRevoke} />
      <QuickStartGuide />

      {/* Secret reveal dialog */}
      <SecretRevealDialog
        secret={secretReveal.secret}
        open={secretReveal.open}
        onClose={() => setSecretReveal({ open: false, secret: '' })}
      />
    </motion.div>
  );
}

// -----------------------------------------------------------
// ApiKeysView (standalone with header — for direct page use)
// -----------------------------------------------------------
export function ApiKeysView() {
  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-agentfi-text">
            API Keys
          </h1>
          <p className="mt-1 text-sm text-agentfi-text-secondary">
            Manage your API keys and access tokens.
          </p>
        </div>
        <ApiKeysContent />
      </div>
    </div>
  );
}

export default ApiKeysView;
