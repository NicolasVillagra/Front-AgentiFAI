'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Zap,
  FileText,
  Shield,
  Wrench,
  Settings,
  Code2,
  ChevronRight,
  MessageCircle,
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
  badge?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
  defaultOpen?: boolean;
}

interface DocsSidebarProps {
  activePage: DocPageId;
  onSelectPage: (pageId: DocPageId) => void;
  className?: string;
}

// -----------------------------------------------------------
// Navigation groups — collapsible
// -----------------------------------------------------------
const navGroups: NavGroup[] = [
  {
    title: 'Getting Started',
    defaultOpen: true,
    items: [
      {
        id: 'overview',
        label: 'Overview',
        icon: <BookOpen className="size-[14px]" />,
      },
      {
        id: 'quickstart',
        label: 'Quick Start',
        icon: <Zap className="size-[14px]" />,
        badge: '5 min',
      },
    ],
  },
  {
    title: 'API',
    defaultOpen: true,
    items: [
      {
        id: 'api-reference',
        label: 'API Reference',
        icon: <FileText className="size-[14px]" />,
      },
      {
        id: 'authentication',
        label: 'Authentication',
        icon: <Shield className="size-[14px]" />,
      },
      {
        id: 'tools-reference',
        label: 'Tools',
        icon: <Wrench className="size-[14px]" />,
      },
      {
        id: 'configuration',
        label: 'Configuration',
        icon: <Settings className="size-[14px]" />,
      },
    ],
  },
  {
    title: 'SDKs & Libraries',
    defaultOpen: true,
    items: [
      {
        id: 'sdks',
        label: 'JavaScript & Python',
        icon: <Code2 className="size-[14px]" />,
      },
    ],
  },
];

// -----------------------------------------------------------
// CollapsibleGroup
// -----------------------------------------------------------
function CollapsibleGroup({
  group,
  activePage,
  onSelectPage,
  defaultOpen,
}: {
  group: NavGroup;
  activePage: DocPageId;
  onSelectPage: (id: DocPageId) => void;
  defaultOpen?: boolean;
}) {
  const hasActive = group.items.some((item) => item.id === activePage);
  const [open, setOpen] = useState(defaultOpen ?? hasActive);

  const toggle = useCallback(() => setOpen((p) => !p), []);

  return (
    <div className="mb-1">
      {/* Group header — clickable to collapse/expand */}
      <button
        onClick={toggle}
        className="flex items-center justify-between w-full px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-agentfi-text-muted hover:text-agentfi-text-secondary transition-colors duration-200"
      >
        <span>{group.title}</span>
        <motion.div
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ duration: 0.15 }}
        >
          <ChevronRight className="size-3" />
        </motion.div>
      </button>

      {/* Items */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-px pb-2">
              {group.items.map((item) => {
                const isActive = activePage === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectPage(item.id)}
                    className={cn(
                      'relative flex items-center gap-2.5 w-full pl-7 pr-3 py-[7px] text-[13px] rounded-r-lg transition-all duration-150 group',
                      isActive
                        ? 'text-white font-medium'
                        : 'text-agentfi-text-secondary hover:text-agentfi-text hover:bg-white/[0.03]'
                    )}
                  >
                    {/* Active left accent */}
                    <div
                      className={cn(
                        'absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full transition-all duration-300',
                        isActive
                          ? 'h-4 bg-white'
                          : 'h-0 bg-transparent'
                      )}
                    />

                    <span className={cn(
                      'transition-colors duration-150',
                      isActive ? 'text-white' : 'text-agentfi-text-muted group-hover:text-agentfi-text-secondary'
                    )}>
                      {item.icon}
                    </span>

                    <span className="flex-1 text-left truncate">{item.label}</span>

                    {/* Badge */}
                    {item.badge && (
                      <span className="shrink-0 text-[10px] font-medium px-1.5 py-px rounded bg-white/[0.06] text-agentfi-text-muted">
                        {item.badge}
                      </span>
                    )}

                    {/* Active background */}
                    {isActive && (
                      <div className="absolute inset-y-0.5 left-0 right-0 rounded-r-lg bg-white/[0.06]" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// -----------------------------------------------------------
// DocsSidebar Component
// -----------------------------------------------------------
export function DocsSidebar({ activePage, onSelectPage, className }: DocsSidebarProps) {
  return (
    <aside className={cn(
      'flex flex-col h-[calc(100vh-3.5rem)] bg-agentfi-bg-secondary/30 border-r border-agentfi-border sticky top-14',
      className
    )}>
      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto custom-scrollbar py-4 px-2">
        {navGroups.map((group) => (
          <CollapsibleGroup
            key={group.title}
            group={group}
            activePage={activePage}
            onSelectPage={onSelectPage}
            defaultOpen={group.defaultOpen}
          />
        ))}
      </nav>

      {/* Footer */}
      <div className="px-2 pb-3 space-y-2">
        {/* Version badge */}
        <div className="px-3 py-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-agentfi-text-muted">
            <span className="size-1.5 rounded-full bg-emerald-400/70" />
            Version 1.0.0
          </span>
        </div>

        {/* Discord CTA */}
        <button className="group flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-white/[0.03] transition-all duration-200">
          <MessageCircle className="size-3.5 text-agentfi-text-muted group-hover:text-agentfi-text-secondary transition-colors duration-200" />
          <span className="text-[12px] text-agentfi-text-muted group-hover:text-agentfi-text-secondary transition-colors duration-200 flex-1 text-left">
            Join Discord
          </span>
          <ExternalLink className="size-3 text-agentfi-text-muted/40 group-hover:text-agentfi-text-muted transition-colors duration-200" />
        </button>
      </div>
    </aside>
  );
}
