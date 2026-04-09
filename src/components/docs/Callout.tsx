'use client';

import { type ReactNode } from 'react';
import {
  Info,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// -----------------------------------------------------------
// Callout variants
// -----------------------------------------------------------
type CalloutVariant = 'info' | 'warning' | 'success' | 'tip' | 'danger';

interface CalloutConfig {
  icon: ReactNode;
  iconClass: string;
  titleClass: string;
  containerClass: string;
  borderClass: string;
  iconBgClass: string;
}

const variantConfigs: Record<CalloutVariant, CalloutConfig> = {
  info: {
    icon: <Info className="size-4" />,
    iconClass: 'text-zinc-400',
    titleClass: 'text-zinc-300',
    containerClass: 'bg-gradient-to-br from-zinc-800/60 to-zinc-900/40 border-zinc-700/40',
    borderClass: 'border-l-zinc-500/70',
    iconBgClass: 'bg-zinc-800/80',
  },
  warning: {
    icon: <AlertTriangle className="size-4" />,
    iconClass: 'text-amber-400',
    titleClass: 'text-amber-300',
    containerClass: 'bg-gradient-to-br from-amber-950/30 to-zinc-900/40 border-amber-500/15',
    borderClass: 'border-l-amber-400/70',
    iconBgClass: 'bg-amber-400/10',
  },
  success: {
    icon: <CheckCircle2 className="size-4" />,
    iconClass: 'text-emerald-400',
    titleClass: 'text-emerald-300',
    containerClass: 'bg-gradient-to-br from-emerald-950/30 to-zinc-900/40 border-emerald-500/15',
    borderClass: 'border-l-emerald-400/70',
    iconBgClass: 'bg-emerald-400/10',
  },
  tip: {
    icon: <Lightbulb className="size-4" />,
    iconClass: 'text-violet-400',
    titleClass: 'text-violet-300',
    containerClass: 'bg-gradient-to-br from-violet-950/30 to-zinc-900/40 border-violet-500/15',
    borderClass: 'border-l-violet-400/70',
    iconBgClass: 'bg-violet-400/10',
  },
  danger: {
    icon: <XCircle className="size-4" />,
    iconClass: 'text-red-400',
    titleClass: 'text-red-300',
    containerClass: 'bg-gradient-to-br from-red-950/30 to-zinc-900/40 border-red-500/15',
    borderClass: 'border-l-red-400/70',
    iconBgClass: 'bg-red-400/10',
  },
};

// -----------------------------------------------------------
// Callout component
// -----------------------------------------------------------
interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Callout({ variant = 'info', title, children, className }: CalloutProps) {
  const config = variantConfigs[variant];

  return (
    <div
      className={cn(
        'my-6 rounded-xl border border-l-[3px] px-4 py-4',
        config.containerClass,
        config.borderClass,
        className
      )}
    >
      <div className="flex items-start gap-3.5">
        <div className={cn(
          'mt-0.5 shrink-0 flex items-center justify-center size-7 rounded-lg',
          config.iconBgClass,
          config.iconClass
        )}>
          {config.icon}
        </div>
        <div className="min-w-0 flex-1 pt-0.5">
          {title && (
            <p className={cn('text-[13px] font-semibold mb-1.5', config.titleClass)}>
              {title}
            </p>
          )}
          <div className="text-[13px] text-agentfi-text-secondary leading-relaxed">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
