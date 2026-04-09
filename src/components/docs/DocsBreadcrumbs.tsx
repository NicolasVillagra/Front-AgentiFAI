'use client';

import { ChevronRight, Home } from 'lucide-react';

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
          <div key={index} className="flex items-center gap-1">
            {index === 0 ? (
              <button
                onClick={item.onClick}
                className="flex items-center text-agentfi-text-muted hover:text-agentfi-text transition-colors"
                aria-label="Home"
              >
                <Home className="size-3.5" />
              </button>
            ) : (
              <>
                <ChevronRight className="size-3 text-agentfi-text-muted/60" />
                {isLast ? (
                  <span className="text-agentfi-text font-medium">
                    {item.label}
                  </span>
                ) : (
                  <button
                    onClick={item.onClick}
                    className="text-agentfi-text-muted hover:text-agentfi-text transition-colors"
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
