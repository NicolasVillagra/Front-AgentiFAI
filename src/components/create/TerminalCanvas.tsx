'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

// -----------------------------------------------------------
// Terminal line types
// -----------------------------------------------------------
type LineType = 'command' | 'output' | 'success' | 'info' | 'error' | 'separator' | 'blank' | 'header' | 'final';

export interface TerminalLine {
  id: string;
  type: LineType;
  content: string;
  delay: number; // ms from start to show this line
  highlight?: { text: string; className: string }[];
}

// -----------------------------------------------------------
// Color mapping for line types
// -----------------------------------------------------------
const LINE_COLORS: Record<LineType, string> = {
  command: 'text-zinc-300',
  output: 'text-zinc-500',
  success: 'text-emerald-400',
  info: 'text-zinc-400',
  error: 'text-red-400',
  separator: 'text-zinc-700',
  blank: '',
  header: 'text-zinc-600',
  final: 'text-zinc-200',
};

// -----------------------------------------------------------
// Props
// -----------------------------------------------------------
interface TerminalCanvasProps {
  lines: TerminalLine[];
  isRunning: boolean;
  onDone?: () => void;
  className?: string;
}

// -----------------------------------------------------------
// Single line renderer with optional highlighted spans
// -----------------------------------------------------------
function TerminalLineView({ line, index }: { line: TerminalLine; index: number }) {
  if (line.type === 'blank') {
    return <div className="h-4" />;
  }

  if (line.type === 'separator') {
    return (
      <div className={cn('text-xs', LINE_COLORS[line.type])}>
        {line.content}
      </div>
    );
  }

  if (line.type === 'final') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={cn('text-sm font-semibold', LINE_COLORS[line.type])}
      >
        {line.content}
      </motion.div>
    );
  }

  // For lines with highlights, render segments
  if (line.highlight && line.highlight.length > 0) {
    return (
      <motion.div
        initial={{ opacity: 0, x: -4 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.15 }}
        className={cn('text-[13px] leading-6', LINE_COLORS[line.type])}
      >
        {renderHighlightedContent(line.content, line.highlight)}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -4 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.15 }}
      className={cn('text-[13px] leading-6', LINE_COLORS[line.type])}
    >
      {line.content}
    </motion.div>
  );
}

// -----------------------------------------------------------
// Render content with highlighted spans
// -----------------------------------------------------------
function renderHighlightedContent(
  content: string,
  highlights: { text: string; className: string }[]
): React.ReactNode[] {
  if (!highlights.length) return [content];

  const parts: React.ReactNode[] = [];
  let remaining = content;

  for (const hl of highlights) {
    const idx = remaining.indexOf(hl.text);
    if (idx >= 0) {
      // Text before the highlight
      if (idx > 0) {
        parts.push(<span key={`pre-${parts.length}`}>{remaining.slice(0, idx)}</span>);
      }
      // Highlighted text
      parts.push(
        <span key={`hl-${parts.length}`} className={hl.className}>
          {hl.text}
        </span>
      );
      remaining = remaining.slice(idx + hl.text.length);
    }
  }

  if (remaining) {
    parts.push(<span key={`end-${parts.length}`}>{remaining}</span>);
  }

  return parts;
}

// -----------------------------------------------------------
// Blinking cursor
// -----------------------------------------------------------
function Cursor() {
  return (
    <span className="inline-block w-2 h-5 bg-zinc-400 ml-0.5 animate-pulse" />
  );
}

// -----------------------------------------------------------
// Main TerminalCanvas component
// -----------------------------------------------------------
export function TerminalCanvas({ lines, isRunning, onDone, className }: TerminalCanvasProps) {
  const [visibleCount, setVisibleCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);
  const linesRef = useRef(lines);

  linesRef.current = lines;

  // Progressive line reveal
  useEffect(() => {
    if (!isRunning) {
      setVisibleCount(0);
      doneRef.current = false;
      return;
    }

    let cancelled = false;
    let currentLine = 0;

    const revealNext = () => {
      if (cancelled) return;

      const allLines = linesRef.current;
      if (currentLine >= allLines.length) {
        // All lines revealed
        if (!doneRef.current && onDone) {
          doneRef.current = true;
          setTimeout(() => {
            if (!cancelled && onDone) onDone();
          }, 300);
        }
        return;
      }

      const line = allLines[currentLine];
      setVisibleCount(currentLine + 1);
      currentLine++;

      // Auto-scroll
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }

      // Calculate delay to next line
      const nextDelay = currentLine < allLines.length
        ? allLines[currentLine].delay - line.delay
        : 300;

      setTimeout(revealNext, Math.max(nextDelay, 30));
    };

    // Small initial delay for effect
    setTimeout(revealNext, 200);

    return () => {
      cancelled = true;
    };
  }, [isRunning, onDone]);

  const visibleLines = lines.slice(0, visibleCount);
  const isComplete = visibleCount === lines.length && lines.length > 0;

  return (
    <div
      className={cn(
        'rounded-xl border border-zinc-800 overflow-hidden',
        'bg-[#0C0C0E]',
        className
      )}
    >
      {/* macOS title bar */}
      <div className="flex items-center gap-2 px-4 py-3 bg-[#0C0C0E] border-b border-zinc-800/80">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-zinc-700 hover:bg-red-500/80 transition-colors" />
          <div className="w-3 h-3 rounded-full bg-zinc-700 hover:bg-yellow-500/80 transition-colors" />
          <div className="w-3 h-3 rounded-full bg-zinc-700 hover:bg-green-500/80 transition-colors" />
        </div>
        <div className="flex-1 flex justify-center">
          <span className="text-[11px] text-zinc-600 font-mono">
            agentfi — deploy
          </span>
        </div>
        <div className="w-12" /> {/* Spacer for balance */}
      </div>

      {/* Terminal content */}
      <div
        ref={scrollRef}
        className="px-4 py-3 overflow-y-auto custom-scrollbar"
        style={{ maxHeight: '520px', minHeight: '400px' }}
      >
        {/* Line numbers + content */}
        <div className="font-mono">
          {visibleLines.map((line, index) => (
            <div key={line.id} className="flex">
              {/* Line number */}
              <span className="w-10 flex-shrink-0 text-right pr-4 text-[11px] leading-6 text-zinc-700 select-none">
                {index + 1}
              </span>
              {/* Content */}
              <div className="flex-1 min-w-0">
                <TerminalLineView line={line} index={index} />
              </div>
            </div>
          ))}

          {/* Blinking cursor at the end */}
          {isRunning && !isComplete && (
            <div className="flex">
              <span className="w-10 flex-shrink-0 pr-4 text-[11px] leading-6 text-zinc-700 select-none text-right">
                {visibleCount + 1}
              </span>
              <div className="flex-1 min-w-0 text-[13px] leading-6 text-zinc-400">
                <Cursor />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom status bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#0C0C0E] border-t border-zinc-800/80">
        <div className="flex items-center gap-2">
          {isComplete ? (
            <>
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-[11px] text-zinc-500">Build complete</span>
            </>
          ) : isRunning ? (
            <>
              <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-[11px] text-zinc-500">Compiling...</span>
            </>
          ) : (
            <>
              <div className="w-2 h-2 rounded-full bg-zinc-600" />
              <span className="text-[11px] text-zinc-600">Ready</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-3 text-[11px] text-zinc-600">
          <span>agentfi v0.1.0</span>
          <span>solana</span>
        </div>
      </div>
    </div>
  );
}
