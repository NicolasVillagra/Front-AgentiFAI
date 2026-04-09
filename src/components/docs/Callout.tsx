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
  border: string;
  bg: string;
  icon: ReactNode;
  iconColor: string;
  titleColor: string;
}

const variantConfigs: Record<CalloutVariant, CalloutConfig> = {
  info: {
    border: 'border-l-zinc-400',
    bg: 'bg-zinc-400/5',
    icon: <Info className="h-4 w-4" />,
    iconColor: 'text-zinc-400',
    titleColor: 'text-zinc-300',
  },
  warning: {
    border: 'border-l-amber-500',
    bg: 'bg-amber-500/5',
    icon: <AlertTriangle className="h-4 w-4" />,
    iconColor: 'text-amber-500',
    titleColor: 'text-amber-400',
  },
  success: {
    border: 'border-l-emerald-500',
    bg: 'bg-emerald-500/5',
    icon: <CheckCircle2 className="h-4 w-4" />,
    iconColor: 'text-emerald-500',
    titleColor: 'text-emerald-400',
  },
  tip: {
    border: 'border-l-sky-400',
    bg: 'bg-sky-400/5',
    icon: <Lightbulb className="h-4 w-4" />,
    iconColor: 'text-sky-400',
    titleColor: 'text-sky-400',
  },
  danger: {
    border: 'border-l-red-500',
    bg: 'bg-red-500/5',
    icon: <XCircle className="h-4 w-4" />,
    iconColor: 'text-red-500',
    titleColor: 'text-red-400',
  },
};

// -----------------------------------------------------------
// Callout component
// -----------------------------------------------------------
interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
}

export function Callout({ variant = 'info', title, children }: CalloutProps) {
  const config = variantConfigs[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'rounded-lg border-l-4 p-4',
        config.border,
        config.bg,
        'border border-agentfi-border'
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn('mt-0.5 shrink-0', config.iconColor)}>
          {config.icon}
        </div>
        <div className="min-w-0 flex-1">
          {title && (
            <p
              className={cn(
                'text-sm font-medium mb-1',
                config.titleColor
              )}
            >
              {title}
            </p>
          )}
          <div className="text-sm text-agentfi-text-secondary leading-relaxed">
            {children}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
