'use client';

import {
  BookOpen,
  Zap,
  FileText,
  Shield,
  Wrench,
  Settings,
  Code2,
  MessageCircle,
  Bot,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// -----------------------------------------------------------
// Types
// -----------------------------------------------------------
export type DocPageId =
  | 'overview'
  | 'quickstart'
  | 'api-reference'
  | 'authentication'
  | 'tools-reference'
  | 'configuration'
  | 'sdks';

interface NavItem {
  id: DocPageId;
  label: string;
  icon: React.ReactNode;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

interface DocsSidebarProps {
  activePage: DocPageId;
  onSelectPage: (pageId: DocPageId) => void;
}

// -----------------------------------------------------------
// Navigation groups
// -----------------------------------------------------------
const navGroups: NavGroup[] = [
  {
    title: 'Getting Started',
    items: [
      {
        id: 'overview',
        label: 'Overview',
        icon: <BookOpen className="size-[15px]" />,
      },
      {
        id: 'quickstart',
        label: 'Quick Start',
        icon: <Zap className="size-[15px]" />,
      },
    ],
  },
  {
    title: 'API',
    items: [
      {
        id: 'api-reference',
        label: 'API Reference',
        icon: <FileText className="size-[15px]" />,
      },
      {
        id: 'authentication',
        label: 'Authentication',
        icon: <Shield className="size-[15px]" />,
      },
      {
        id: 'tools-reference',
        label: 'Tools',
        icon: <Wrench className="size-[15px]" />,
      },
      {
        id: 'configuration',
        label: 'Configuration',
        icon: <Settings className="size-[15px]" />,
      },
    ],
  },
  {
    title: 'SDKs',
    items: [
      {
        id: 'sdks',
        label: 'JavaScript & Python',
        icon: <Code2 className="size-[15px]" />,
      },
    ],
  },
];

// -----------------------------------------------------------
// Sidebar Component
// -----------------------------------------------------------
export function DocsSidebar({ activePage, onSelectPage }: DocsSidebarProps) {
  return (
    <aside className="flex flex-col h-screen bg-agentfi-bg-secondary/50 border-r border-agentfi-border sticky top-16">
      {/* Logo area */}
      <div className="px-4 py-5 border-b border-agentfi-border">
        <button
          onClick={() => onSelectPage('overview')}
          className="flex items-center gap-2.5 group"
        >
          <div className="flex items-center justify-center size-7 rounded-lg bg-white group-hover:scale-105 transition-transform duration-200">
            <Bot className="size-4 text-zinc-900" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-agentfi-text">
              AgentFi Docs
            </span>
            {/* Premium version badge */}
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold tracking-wide bg-gradient-to-r from-amber-500/10 to-emerald-500/10 border border-amber-500/20 text-amber-400/90">
              v1.0
            </span>
          </div>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto custom-scrollbar py-4 px-3">
        {navGroups.map((group, gi) => (
          <div key={group.title}>
            {/* Section dividers between groups */}
            {gi > 0 && (
              <div className="my-4 mx-2 border-t border-agentfi-border/60" />
            )}
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-agentfi-text-muted">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = activePage === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectPage(item.id)}
                    className={cn(
                      'relative flex items-center gap-2.5 w-full pl-[18px] pr-3 py-[7px] text-[13px] font-medium transition-all duration-200 rounded-r-lg',
                      isActive
                        ? 'text-agentfi-text'
                        : 'text-agentfi-text-secondary hover:text-agentfi-text hover:bg-white/[0.02]'
                    )}
                  >
                    {/* Active left accent bar */}
                    <div
                      className={cn(
                        'absolute left-0 top-1/2 -translate-y-1/2 w-[3px] rounded-full transition-all duration-300',
                        isActive
                          ? 'h-5 bg-gradient-to-b from-amber-400 to-emerald-400'
                          : 'h-0 bg-transparent'
                      )}
                    />

                    <span className={cn(
                      'transition-colors duration-200',
                      isActive ? 'text-agentfi-text' : 'text-agentfi-text-muted'
                    )}>
                      {item.icon}
                    </span>
                    <span className={cn(
                      'transition-colors duration-200',
                      isActive && 'text-white'
                    )}>
                      {item.label}
                    </span>

                    {/* Active background */}
                    {isActive && (
                      <div className="absolute inset-0 rounded-r-lg bg-white/[0.04]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-4">
        {/* Discord CTA */}
        <button className="group flex items-center gap-3 w-full px-3 py-3 rounded-xl border border-agentfi-border hover:border-zinc-600 transition-all duration-300 bg-agentfi-card/30 hover:bg-agentfi-card/60">
          <div className="flex items-center justify-center size-8 rounded-lg bg-zinc-800/80 group-hover:bg-zinc-700/80 transition-colors duration-300">
            <MessageCircle className="size-3.5 text-agentfi-text-muted group-hover:text-white transition-colors duration-300" />
          </div>
          <div className="text-left flex-1 min-w-0">
            <p className="text-xs font-medium text-agentfi-text-secondary group-hover:text-white transition-colors duration-300">
              Join Discord
            </p>
            <p className="text-[10px] text-agentfi-text-muted leading-tight mt-0.5">
              Get help from the team
            </p>
          </div>
          <ExternalLink className="size-3 text-agentfi-text-muted/50 group-hover:text-agentfi-text-muted transition-colors duration-300" />
        </button>
      </div>
    </aside>
  );
}
