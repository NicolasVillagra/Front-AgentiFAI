'use client';

import { motion } from 'framer-motion';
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
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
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
        icon: <BookOpen className="size-3.5" />,
      },
      {
        id: 'quickstart',
        label: 'Quick Start',
        icon: <Zap className="size-3.5" />,
      },
    ],
  },
  {
    title: 'API',
    items: [
      {
        id: 'api-reference',
        label: 'API Reference',
        icon: <FileText className="size-3.5" />,
      },
      {
        id: 'authentication',
        label: 'Authentication',
        icon: <Shield className="size-3.5" />,
      },
      {
        id: 'tools-reference',
        label: 'Tools',
        icon: <Wrench className="size-3.5" />,
      },
      {
        id: 'configuration',
        label: 'Configuration',
        icon: <Settings className="size-3.5" />,
      },
    ],
  },
  {
    title: 'SDKs',
    items: [
      {
        id: 'sdks',
        label: 'JavaScript & Python',
        icon: <Code2 className="size-3.5" />,
      },
    ],
  },
];

// -----------------------------------------------------------
// Sidebar Component
// -----------------------------------------------------------
export function DocsSidebar({ activePage, onSelectPage }: DocsSidebarProps) {
  return (
    <aside className="flex flex-col h-screen bg-agentfi-bg-secondary/50 border-r border-agentfi-border sticky top-14">
      {/* Logo area */}
      <div className="px-4 py-4 border-b border-agentfi-border">
        <button
          onClick={() => onSelectPage('overview')}
          className="flex items-center gap-2.5"
        >
          <div className="flex items-center justify-center size-7 rounded-lg bg-white">
            <Bot className="size-4 text-zinc-900" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-agentfi-text">
              AgentFi Docs
            </span>
            <Badge
              variant="outline"
              className="text-[10px] px-1.5 py-0 h-4 border-agentfi-border text-agentfi-text-muted"
            >
              v1.0
            </Badge>
          </div>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto custom-scrollbar py-4 px-3">
        {navGroups.map((group, gi) => (
          <div key={group.title} className={cn(gi > 0 && 'mt-5')}>
            <p className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-agentfi-text-muted">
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
                      'relative flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-150',
                      isActive
                        ? 'text-agentfi-text'
                        : 'text-agentfi-text-secondary hover:text-agentfi-text hover:bg-white/[0.03]'
                    )}
                  >
                    {/* Animated active indicator */}
                    {isActive && (
                      <motion.div
                        layoutId="docs-sidebar-active"
                        className="absolute inset-0 rounded-lg bg-white/[0.06] border border-white/[0.08]"
                        transition={{
                          type: 'spring',
                          stiffness: 400,
                          damping: 30,
                        }}
                      />
                    )}

                    <span className={cn(
                      'relative z-10 transition-colors',
                      isActive ? 'text-agentfi-text' : 'text-agentfi-text-muted'
                    )}>
                      {item.icon}
                    </span>
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-4">
        <Separator className="mb-3 bg-agentfi-border" />

        {/* Discord CTA */}
        <button className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg border border-agentfi-border hover:border-zinc-500 transition-all duration-150 group">
          <div className="flex items-center justify-center size-7 rounded-md bg-agentfi-border/30 group-hover:bg-agentfi-border/50 transition-colors">
            <MessageCircle className="size-3.5 text-agentfi-text-muted group-hover:text-agentfi-text transition-colors" />
          </div>
          <div className="text-left">
            <p className="text-xs font-medium text-agentfi-text">Join Discord</p>
            <p className="text-[10px] text-agentfi-text-muted">
              Get help from the team
            </p>
          </div>
        </button>
      </div>
    </aside>
  );
}
