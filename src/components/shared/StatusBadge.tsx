'use client';

import type { AgentStatus } from '@/types';

interface StatusBadgeProps {
  status: AgentStatus;
}

const statusConfig: Record<
  AgentStatus,
  { dotColor: string; bgColor: string; textColor: string; pulse: boolean }
> = {
  running: {
    dotColor: 'bg-emerald-400',
    bgColor: 'bg-emerald-400/10',
    textColor: 'text-emerald-400',
    pulse: true,
  },
  paused: {
    dotColor: 'bg-amber-400',
    bgColor: 'bg-amber-400/10',
    textColor: 'text-amber-400',
    pulse: false,
  },
  creating: {
    dotColor: 'bg-purple-400',
    bgColor: 'bg-purple-400/10',
    textColor: 'text-purple-400',
    pulse: true,
  },
  deploying: {
    dotColor: 'bg-purple-400',
    bgColor: 'bg-purple-400/10',
    textColor: 'text-purple-400',
    pulse: true,
  },
  failed: {
    dotColor: 'bg-red-400',
    bgColor: 'bg-red-400/10',
    textColor: 'text-red-400',
    pulse: false,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full ${config.bgColor} px-3 py-1`}
    >
      <span className="relative flex size-2">
        {config.pulse && (
          <span
            className={`absolute inset-0 ${config.dotColor} rounded-full animate-ping opacity-75`}
          />
        )}
        <span className={`relative inline-flex size-2 ${config.dotColor} rounded-full`} />
      </span>
      <span className={`text-xs font-medium ${config.textColor} capitalize`}>
        {status}
      </span>
    </span>
  );
}
