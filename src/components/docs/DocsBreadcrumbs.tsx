'use client';

import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

// -----------------------------------------------------------
// Breadcrumb item
// -----------------------------------------------------------
interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface DocsBreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function DocsBreadcrumbs({ items }: DocsBreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <div key={index} className="flex items-center gap-1.5">
            {index === 0 ? (
              <button
                onClick={item.onClick}
                className={cn(
                  'flex items-center justify-center size-6 rounded-md transition-all duration-200',
                  'text-agentfi-text-muted hover:text-agentfi-text hover:bg-white/[0.04]'
                )}
                aria-label="Home"
              >
                <Home className="size-3" />
              </button>
            ) : (
              <>
                <ChevronRight className="size-3 text-agentfi-text-muted/40 shrink-0" />
                {isLast ? (
                  <span className="text-agentfi-text font-medium text-[13px] px-1.5 py-0.5 rounded-md bg-white/[0.04]">
                    {item.label}
                  </span>
                ) : (
                  <button
                    onClick={item.onClick}
                    className="text-agentfi-text-muted hover:text-agentfi-text transition-all duration-200 text-[13px] px-1.5 py-0.5 rounded-md hover:bg-white/[0.04]"
                  >
                    {item.label}
                  </button>
                )}
              </>
            )}
          </div>
        );
      })}
    </nav>
  );
}
