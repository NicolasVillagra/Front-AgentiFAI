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
        icon: <BookOpen className="h-3.5 w-3.5" />,
      },
      {
        id: 'quickstart',
        label: 'Quick Start',
        icon: <Zap className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    title: 'API',
    items: [
      {
        id: 'api-reference',
        label: 'API Reference',
        icon: <FileText className="h-3.5 w-3.5" />,
      },
      {
        id: 'authentication',
        label: 'Authentication',
        icon: <Shield className="h-3.5 w-3.5" />,
      },
      {
        id: 'tools-reference',
        label: 'Tools',
        icon: <Wrench className="h-3.5 w-3.5" />,
      },
      {
        id: 'configuration',
        label: 'Configuration',
        icon: <Settings className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    title: 'SDKs',
    items: [
      {
        id: 'sdks',
        label: 'JavaScript & Python',
        icon: <Code2 className="h-3.5 w-3.5" />,
      },
    ],
  },
];

// -----------------------------------------------------------
// Sidebar Component
// -----------------------------------------------------------
export function DocsSidebar({ activePage, onSelectPage }: DocsSidebarProps) {
  return (
    <aside className="flex flex-col h-full bg-agentfi-bg-secondary border-r border-agentfi-border">
      {/* Logo area */}
      <div className="px-4 py-4 border-b border-agentfi-border">
        <button
          onClick={() => onSelectPage('overview')}
          className="flex items-center gap-2"
        >
          <div className="h-6 w-6 rounded-md bg-white flex items-center justify-center">
            <span className="text-xs font-bold text-zinc-900">A</span>
          </div>
          <span className="text-sm font-semibold text-agentfi-text">
            AgentFi
          </span>
          <Badge
            variant="outline"
            className="text-[10px] px-1.5 py-0 h-4 border-agentfi-border text-agentfi-text-muted"
          >
            v1.0.0
          </Badge>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto custom-scrollbar py-4 px-3">
        {navGroups.map((group) => (
          <div key={group.title} className="mb-4">
            <p className="px-2 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-agentfi-text-muted">
              {group.title}
            </p>
            <div className="relative">
              {group.items.map((item) => {
                const isActive = activePage === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectPage(item.id)}
                    className={cn(
                      'relative flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm transition-colors',
                      isActive
                        ? 'text-agentfi-text'
                        : 'text-agentfi-text-secondary hover:text-agentfi-text hover:bg-agentfi-card'
                    )}
                  >
                    {/* Animated active indicator */}
                    {isActive && (
                      <motion.div
                        layoutId="docs-sidebar-active"
                        className="absolute inset-0 rounded-lg bg-agentfi-card border border-agentfi-border"
                        transition={{
                          type: 'spring',
                          stiffness: 350,
                          damping: 30,
                        }}
                      />
                    )}

                    <span className="relative z-10">{item.icon}</span>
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
        <Separator className="mb-4 bg-agentfi-border" />

        {/* Discord CTA */}
        <button className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg bg-agentfi-card border border-agentfi-border hover:border-zinc-500 transition-colors group">
          <MessageCircle className="h-4 w-4 text-agentfi-text-muted group-hover:text-agentfi-text transition-colors" />
          <div className="text-left">
            <p className="text-xs font-medium text-agentfi-text">Join Discord</p>
            <p className="text-[11px] text-agentfi-text-muted">
              Get help from the team
            </p>
          </div>
        </button>
      </div>
    </aside>
  );
}
