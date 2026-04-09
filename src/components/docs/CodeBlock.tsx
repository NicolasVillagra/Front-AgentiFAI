'use client';

import { useState, useCallback } from 'react';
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
}

export function CodeBlock({
  code,
  language = 'typescript',
  filename,
  showLineNumbers = true,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  return (
    <div className="my-5 rounded-xl border border-agentfi-border overflow-hidden bg-[#0c0c0e]">
      {/* Title bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-agentfi-border bg-agentfi-card/50">
        <div className="flex items-center gap-2.5">
          {/* Traffic lights */}
          <div className="flex items-center gap-1.5">
            <div className="size-2.5 rounded-full bg-zinc-700/80" />
            <div className="size-2.5 rounded-full bg-zinc-700/80" />
            <div className="size-2.5 rounded-full bg-zinc-700/80" />
          </div>
          {/* Filename */}
          {filename && (
            <div className="flex items-center gap-1.5 ml-1">
              <FileCode2 className="size-3 text-agentfi-text-muted" />
              <span className="text-xs text-agentfi-text-muted font-mono">
                {filename}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Language badge */}
          <span className="text-[10px] uppercase tracking-wider text-agentfi-text-muted font-semibold">
            {language}
          </span>
          {/* Copy button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs text-agentfi-text-muted hover:text-agentfi-text hover:bg-agentfi-border/50 transition-all duration-150"
          >
            {copied ? (
              <>
                <Check className="size-3 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3" />
                <span>Copy</span>
              </>
            )}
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
            lineHeight: '1.7',
          }}
          lineNumberStyle={{
            minWidth: '2.5em',
            paddingRight: '1.5em',
            color: '#3F3F46',
            userSelect: 'none',
            fontSize: '0.75rem',
          }}
          className={cn('!bg-transparent')}
        >
          {code.trim()}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
