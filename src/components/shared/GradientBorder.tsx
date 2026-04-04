'use client';

import { cn } from '@/lib/utils';

interface GradientBorderProps {
  children: React.ReactNode;
  className?: string;
  active?: boolean;
}

export function GradientBorder({
  children,
  className,
  active = false,
}: GradientBorderProps) {
  if (active) {
    return (
      <div className={cn('border border-zinc-600 rounded-2xl', className)}>
        <div className="relative z-10 rounded-2xl">{children}</div>
      </div>
    );
  }

  return (
    <div className={cn('border border-agentfi-border rounded-2xl', className)}>
      {children}
    </div>
  );
}
