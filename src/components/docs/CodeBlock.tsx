'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { cn } from '@/lib/utils';

// -----------------------------------------------------------
// CodeBlock component
// -----------------------------------------------------------
interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  language = 'typescript',
  filename,
  showLineNumbers = true,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  return (
    <div className={cn(
      'rounded-xl border border-zinc-800 overflow-hidden bg-[#0a0a0c] shadow-lg shadow-black/20',
      className
    )}>
      {/* Title bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800/80 bg-gradient-to-r from-zinc-900/80 to-zinc-900/40">
        <div className="flex items-center gap-3">
          {/* Traffic lights */}
          <div className="flex items-center gap-2">
            <div className="size-[10px] rounded-full bg-zinc-700/60" />
            <div className="size-[10px] rounded-full bg-zinc-700/60" />
            <div className="size-[10px] rounded-full bg-zinc-700/60" />
          </div>
          {/* Separator */}
          <div className="w-px h-3.5 bg-zinc-800" />
          {/* Filename */}
          {filename && (
            <div className="flex items-center gap-1.5">
              <FileCode2 className="size-3 text-zinc-500" />
              <span className="text-[11px] text-zinc-500 font-mono tracking-wide">
                {filename}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Language badge */}
          <span className="px-2 py-0.5 rounded-md text-[10px] uppercase tracking-[0.08em] text-zinc-500 font-semibold bg-zinc-800/80 border border-zinc-800">
            {language}
          </span>
          {/* Copy button */}
          <button
            onClick={handleCopy}
            className={cn(
              'relative flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all duration-200',
              copied
                ? 'text-emerald-400 bg-emerald-400/10'
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/80'
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <motion.span
                  key="copied"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center gap-1.5"
                >
                  <Check className="size-3" />
                  Copied
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center gap-1.5"
                >
                  <Copy className="size-3" />
                  Copy
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Code content */}
      <div className="overflow-x-auto custom-scrollbar">
        <SyntaxHighlighter
          language={language}
          style={oneDark}
          showLineNumbers={showLineNumbers}
          customStyle={{
            margin: 0,
            padding: '1rem 1.25rem',
            background: 'transparent',
            fontSize: '0.8125rem',
            lineHeight: '1.75',
          }}
          lineNumberStyle={{
            minWidth: '2.75em',
            paddingRight: '1.75em',
            color: '#27272A',
            userSelect: 'none',
            fontSize: '0.75rem',
            letterSpacing: '-0.01em',
          }}
          className={cn('!bg-transparent')}
        >
          {code.trim()}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
