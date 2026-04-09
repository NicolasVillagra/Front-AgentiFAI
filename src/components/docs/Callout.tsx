'use client';

import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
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
}

const variantConfigs: Record<CalloutVariant, CalloutConfig> = {
  info: {
    icon: <Info className="size-4" />,
    iconClass: 'text-zinc-400',
    titleClass: 'text-zinc-300',
    containerClass: 'border-zinc-600/50 bg-zinc-800/40',
  },
  warning: {
    icon: <AlertTriangle className="size-4" />,
    iconClass: 'text-amber-400',
    titleClass: 'text-amber-400',
    containerClass: 'border-amber-500/20 bg-amber-500/[0.04]',
  },
  success: {
    icon: <CheckCircle2 className="size-4" />,
    iconClass: 'text-emerald-400',
    titleClass: 'text-emerald-400',
    containerClass: 'border-emerald-500/20 bg-emerald-500/[0.04]',
  },
  tip: {
    icon: <Lightbulb className="size-4" />,
    iconClass: 'text-violet-400',
    titleClass: 'text-violet-400',
    containerClass: 'border-violet-500/20 bg-violet-500/[0.04]',
  },
  danger: {
    icon: <XCircle className="size-4" />,
    iconClass: 'text-red-400',
    titleClass: 'text-red-400',
    containerClass: 'border-red-500/20 bg-red-500/[0.04]',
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
        'my-6 rounded-xl border px-4 py-3.5',
        config.containerClass,
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn('mt-0.5 shrink-0', config.iconClass)}>
          {config.icon}
        </div>
        <div className="min-w-0 flex-1">
          {title && (
            <p className={cn('text-sm font-semibold mb-1', config.titleClass)}>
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
