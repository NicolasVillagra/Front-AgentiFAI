'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  BookOpen,
  Zap,
  Shield,
  Wrench,
  Settings,
  Code2,
  FileText,
  ArrowRight,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

// -----------------------------------------------------------
// Searchable doc entries
// -----------------------------------------------------------
interface DocEntry {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  icon: React.ReactNode;
  onSelect: () => void;
}

interface DocsSearchProps {
  onSelectPage: (pageId: string) => void;
}

// -----------------------------------------------------------
// Component
// -----------------------------------------------------------
export function DocsSearch({ onSelectPage }: DocsSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allEntries: DocEntry[] = [
    {
      id: 'overview',
      title: 'Overview',
      description: 'What is AgentFi, architecture, and key concepts',
      keywords: ['agentfi', 'about', 'architecture', 'pipeline', 'concepts', 'introduction'],
      icon: <BookOpen className="h-4 w-4 text-zinc-400" />,
      onSelect: () => onSelectPage('overview'),
    },
    {
      id: 'quickstart',
      title: 'Quick Start',
      description: 'Get started in under 5 minutes',
      keywords: ['quickstart', 'quick start', 'getting started', 'setup', 'install', 'guide', 'beginner'],
      icon: <Zap className="h-4 w-4 text-zinc-400" />,
      onSelect: () => onSelectPage('quickstart'),
    },
    {
      id: 'api-reference',
      title: 'API Reference',
      description: 'REST API endpoints for agent management',
      keywords: ['api', 'rest', 'endpoint', 'http', 'request', 'response', 'create', 'delete', 'execute', 'chat'],
      icon: <FileText className="h-4 w-4 text-zinc-400" />,
      onSelect: () => onSelectPage('api-reference'),
    },
    {
      id: 'authentication',
      title: 'Authentication',
      description: 'API keys, wallet auth, and security',
      keywords: ['auth', 'authentication', 'api key', 'wallet', 'security', 'token', 'bearer'],
      icon: <Shield className="h-4 w-4 text-zinc-400" />,
      onSelect: () => onSelectPage('authentication'),
    },
    {
      id: 'tools-reference',
      title: 'Tools Reference',
      description: 'Built-in tools and custom tool integration',
      keywords: ['tools', 'swap', 'price', 'token', 'notification', 'custom', 'built-in'],
      icon: <Wrench className="h-4 w-4 text-zinc-400" />,
      onSelect: () => onSelectPage('tools-reference'),
    },
    {
      id: 'configuration',
      title: 'Configuration',
      description: 'Agent options, risk levels, scheduling, env vars',
      keywords: ['config', 'configuration', 'options', 'risk', 'schedule', 'cron', 'environment', 'env'],
      icon: <Settings className="h-4 w-4 text-zinc-400" />,
      onSelect: () => onSelectPage('configuration'),
    },
    {
      id: 'sdks',
      title: 'SDKs',
      description: 'JavaScript/TypeScript and Python SDK guides',
      keywords: ['sdk', 'javascript', 'typescript', 'python', 'react', 'hooks', 'library', 'package'],
      icon: <Code2 className="h-4 w-4 text-zinc-400" />,
      onSelect: () => onSelectPage('sdks'),
    },
  ];

  const filtered = query.trim()
    ? allEntries.filter(
        (entry) =>
          entry.title.toLowerCase().includes(query.toLowerCase()) ||
          entry.description.toLowerCase().includes(query.toLowerCase()) ||
          entry.keywords.some((kw) => kw.includes(query.toLowerCase()))
      )
    : allEntries;

  // Reset selection when results change (derived from query)
  const safeIndex = filtered.length > 0 ? Math.min(selectedIndex, filtered.length - 1) : 0;

  // Keyboard shortcut: Cmd/Ctrl + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        inputRef.current?.focus();
        setQuery('');
      }, 0);
    }
  }, [open]);

  // Keyboard navigation within dialog
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev < filtered.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev > 0 ? prev - 1 : filtered.length - 1
      );
    } else if (e.key === 'Enter' && filtered[safeIndex]) {
      e.preventDefault();
      filtered[safeIndex].onSelect();
      setOpen(false);
    }
  };

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-agentfi-border bg-agentfi-card text-agentfi-text-muted text-sm hover:border-zinc-500 hover:text-agentfi-text-secondary transition-colors"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Search docs...</span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 ml-4 px-1.5 py-0.5 rounded border border-agentfi-border bg-agentfi-bg text-[10px] text-agentfi-text-muted font-mono">
          <span className="text-xs">&#8984;</span>K
        </kbd>
      </button>

      {/* Search modal */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              onClick={() => setOpen(false)}
            />

            {/* Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              transition={{ duration: 0.15 }}
              className="fixed left-1/2 top-[15%] z-50 w-full max-w-lg -translate-x-1/2"
            >
              <div className="glass-card overflow-hidden shadow-2xl">
                {/* Input area */}
                <div className="flex items-center gap-3 px-4 border-b border-agentfi-border">
                  <Search className="h-4 w-4 text-agentfi-text-muted shrink-0" />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search documentation..."
                    className="flex-1 py-3.5 bg-transparent text-sm text-agentfi-text placeholder:text-agentfi-text-muted outline-none"
                  />
                  <kbd className="px-1.5 py-0.5 rounded border border-agentfi-border bg-agentfi-bg text-[10px] text-agentfi-text-muted font-mono">
                    ESC
                  </kbd>
                </div>

                {/* Results */}
                <div className="max-h-72 overflow-y-auto custom-scrollbar py-2">
                  {filtered.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-agentfi-text-muted">
                      No results found for &ldquo;{query}&rdquo;
                    </div>
                  ) : (
                    filtered.map((entry, index) => (
                      <button
                        key={entry.id}
                        onClick={() => {
                          entry.onSelect();
                          setOpen(false);
                        }}
                        className={cn(
                          'flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors',
                          index === safeIndex
                            ? 'bg-agentfi-border/40 text-agentfi-text'
                            : 'text-agentfi-text-secondary hover:bg-agentfi-border/20'
                        )}
                      >
                        <div
                          className={cn(
                            'flex items-center justify-center h-8 w-8 rounded-lg shrink-0',
                            index === safeIndex
                              ? 'bg-agentfi-border'
                              : 'bg-agentfi-bg'
                          )}
                        >
                          {entry.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{entry.title}</p>
                          <p className="text-xs text-agentfi-text-muted truncate">
                            {entry.description}
                          </p>
                        </div>
                        {index === safeIndex && (
                          <ArrowRight className="h-3.5 w-3.5 text-agentfi-text-muted shrink-0" />
                        )}
                      </button>
                    ))
                  )}
                </div>

                {/* Footer hint */}
                <div className="flex items-center gap-4 px-4 py-2 border-t border-agentfi-border text-[11px] text-agentfi-text-muted">
                  <span className="flex items-center gap-1">
                    <kbd className="px-1 py-0.5 rounded border border-agentfi-border bg-agentfi-bg font-mono">
                      &uarr;
                    </kbd>
                    <kbd className="px-1 py-0.5 rounded border border-agentfi-border bg-agentfi-bg font-mono">
                      &darr;
                    </kbd>
                    Navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 rounded border border-agentfi-border bg-agentfi-bg font-mono">
                      &crarr;
                    </kbd>
                    Open
                  </span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
