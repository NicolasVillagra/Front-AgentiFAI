'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { CodeBlock } from './CodeBlock';

// -----------------------------------------------------------
// Types
// -----------------------------------------------------------
interface CodeTab {
  label: string;
  language: string;
  code: string;
  filename?: string;
}

interface CodeTabsProps {
  tabs: CodeTab[];
  className?: string;
  defaultTab?: number;
}

// -----------------------------------------------------------
// CodeTabs — Multi-language code examples with tab switching
// Stripe / Mintlify / OpenAI style
// -----------------------------------------------------------
export function CodeTabs({ tabs, className, defaultTab = 0 }: CodeTabsProps) {
  const [activeIndex, setActiveIndex] = useState(defaultTab);

  const handleTabClick = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  if (!tabs || tabs.length === 0) return null;

  const activeTab = tabs[activeIndex];

  return (
    <div className={cn('my-6', className)}>
      {/* Tab bar */}
      <div className="flex items-center border border-zinc-800 border-b-0 rounded-t-xl bg-gradient-to-r from-zinc-900/80 to-zinc-900/40 overflow-hidden">
        <div className="flex items-center flex-1 min-w-0">
          {/* Traffic lights */}
          <div className="flex items-center gap-2 pl-4 shrink-0">
            <div className="size-[10px] rounded-full bg-zinc-700/60" />
            <div className="size-[10px] rounded-full bg-zinc-700/60" />
            <div className="size-[10px] rounded-full bg-zinc-700/60" />
          </div>

          <div className="w-px h-3.5 bg-zinc-800 mx-3 shrink-0" />

          {/* Tab buttons */}
          <div className="flex items-center overflow-x-auto custom-scrollbar">
            {tabs.map((tab, index) => (
              <button
                key={tab.label}
                onClick={() => handleTabClick(index)}
                className={cn(
                  'relative shrink-0 px-3.5 py-2.5 text-[12px] font-medium transition-colors duration-200 whitespace-nowrap',
                  activeIndex === index
                    ? 'text-agentfi-text'
                    : 'text-zinc-500 hover:text-zinc-300'
                )}
              >
                {tab.label}
                {/* Active indicator — animated gradient line */}
                {activeIndex === index && (
                  <motion.div
                    layoutId={`tab-indicator-${generateLayoutId(tabs)}`}
                    className="absolute bottom-0 left-1.5 right-1.5 h-[2px] bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Code content */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="rounded-t-none"
        >
          <CodeBlock
            code={activeTab.code}
            language={activeTab.language}
            filename={activeTab.filename}
            showLineNumbers={true}
            className="!rounded-t-none !mt-0"
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// -----------------------------------------------------------
// Helpers
// -----------------------------------------------------------
function generateLayoutId(tabs: CodeTab[]): string {
  return tabs.map(t => t.label.toLowerCase().replace(/\s/g, '-')).join('-');
}

// Re-export CodeBlock for convenience
export { CodeBlock } from './CodeBlock';
