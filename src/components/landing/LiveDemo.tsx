'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ShieldCheck, Wrench, TestTube, Rocket, CheckCircle2 } from 'lucide-react';

const WALLET_ADDRESS = 'So1anaG3nAgent9XkFpRnDw8vQm3Jy7Kh';

interface DemoLine {
  text: string;
  color: string;
  delay: number;
}

function buildPhase1(): DemoLine[] {
  return [
    { text: '> Analyzing prompt...', color: 'text-agentfi-text-secondary', delay: 0 },
    { text: '> Understanding agent requirements...', color: 'text-agentfi-text-secondary', delay: 800 },
    { text: '> Building agent specification...', color: 'text-agentfi-cyan', delay: 1600 },
  ];
}

function buildPhase2(): DemoLine[] {
  return [
    { text: '[Guardian] Checking safety constraints...', color: 'text-amber-400', delay: 0 },
    { text: '[Guardian] Validating tool permissions...', color: 'text-agentfi-text-secondary', delay: 1000 },
    { text: '[Guardian] ✓ All constraints passed', color: 'text-emerald-400', delay: 2500 },
  ];
}

function buildPhase3(): DemoLine[] {
  return [
    { text: '[Designer] Generating tools...', color: 'text-agentfi-cyan', delay: 0 },
    { text: '  → fetch_price', color: 'text-purple-400', delay: 800 },
    { text: '  → check_trends', color: 'text-purple-400', delay: 1600 },
    { text: '  → send_notification', color: 'text-purple-400', delay: 2400 },
    { text: '[Designer] ✓ 3 tools generated', color: 'text-emerald-400', delay: 3200 },
  ];
}

function buildPhase4(): DemoLine[] {
  return [
    { text: '[Tester] Running tests...', color: 'text-amber-400', delay: 0 },
    { text: '[Tester] 1/3 ✓ fetch_price', color: 'text-agentfi-text-secondary', delay: 600 },
    { text: '[Tester] 2/3 ✓ check_trends', color: 'text-agentfi-text-secondary', delay: 1200 },
    { text: '[Tester] 3/3 ✓ send_notification', color: 'text-agentfi-text-secondary', delay: 1800 },
    { text: '[Tester] ✓ All tests passed', color: 'text-emerald-400', delay: 2400 },
  ];
}

function buildPhase5(): DemoLine[] {
  const lines: DemoLine[] = [
    { text: '[Deployer] Deploying to Solana...', color: 'text-agentfi-purple', delay: 0 },
  ];
  // Reveal wallet address character by character
  for (let i = 1; i <= WALLET_ADDRESS.length; i++) {
    lines.push({
      text: `[Deployer] Wallet: ${WALLET_ADDRESS.slice(0, i)}${i < WALLET_ADDRESS.length ? '_' : ''}`,
      color: 'text-agentfi-cyan',
      delay: 300 + i * 80,
    });
  }
  lines.push({
    text: '[Deployer] ✓ Agent deployed successfully!',
    color: 'text-emerald-400',
    delay: 300 + (WALLET_ADDRESS.length + 1) * 80 + 400,
  });
  return lines;
}

interface Phase {
  id: number;
  label: string;
  icon: React.ElementType;
  lines: DemoLine[];
  duration: number;
}

const phases: (() => Phase)[] = [
  () => ({
    id: 1,
    label: 'Analyzer',
    icon: Brain,
    lines: buildPhase1(),
    duration: 3000,
  }),
  () => ({
    id: 2,
    label: 'Guardian',
    icon: ShieldCheck,
    lines: buildPhase2(),
    duration: 4000,
  }),
  () => ({
    id: 3,
    label: 'Designer',
    icon: Wrench,
    lines: buildPhase3(),
    duration: 4500,
  }),
  () => ({
    id: 4,
    label: 'Tester',
    icon: TestTube,
    lines: buildPhase4(),
    duration: 3500,
  }),
  () => ({
    id: 5,
    label: 'Deployer',
    icon: Rocket,
    lines: buildPhase5(),
    duration: 5000,
  }),
];

export function LiveDemo() {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [visibleLines, setVisibleLines] = useState<number[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);

  const resetPhase = useCallback(() => {
    setVisibleLines([]);
    setIsSuccess(false);
  }, []);

  useEffect(() => {
    resetPhase();
    setPhaseIndex(0);

    let currentPhase = 0;
    let timeouts: ReturnType<typeof setTimeout>[] = [];

    const runPhase = (idx: number) => {
      if (idx >= phases.length) {
        // Show success state briefly, then loop
        setIsSuccess(true);
        const pauseTimeout = setTimeout(() => {
          currentPhase = 0;
          setPhaseIndex(0);
          resetPhase();
          runPhase(0);
        }, 3000);
        timeouts.push(pauseTimeout);
        return;
      }

      const phase = phases[idx]();
      setPhaseIndex(idx);
      resetPhase();

      // Schedule each line to appear
      phase.lines.forEach((line) => {
        const t = setTimeout(() => {
          setVisibleLines((prev) => [...prev, phase.lines.indexOf(line)]);
        }, line.delay);
        timeouts.push(t);
      });

      // Schedule next phase
      const nextTimeout = setTimeout(() => {
        currentPhase++;
        runPhase(currentPhase);
      }, phase.duration);
      timeouts.push(nextTimeout);
    };

    runPhase(0);

    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, [resetPhase]);

  const currentPhase = phases[phaseIndex]();
  const Icon = currentPhase.icon;

  return (
    <section className="py-24 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-5xl font-bold">
            Watch it happen in real time
          </h2>
        </motion.div>

        {/* Terminal container */}
        <motion.div
          className="glass-card p-0 overflow-hidden"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {/* Terminal header bar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-agentfi-border bg-agentfi-bg-secondary/50">
            <div className="flex items-center gap-2">
              {/* Pulsing green dot + LIVE */}
              <div className="relative flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Live
                </span>
              </div>
            </div>

            {/* Phase indicator */}
            <div className="flex items-center gap-2 text-agentfi-text-secondary">
              <Icon className="w-4 h-4" />
              <span className="text-xs font-medium">{currentPhase.label}</span>
            </div>

            {/* Step dots */}
            <div className="flex items-center gap-1.5">
              {phases.map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                    i < phaseIndex
                      ? 'bg-emerald-500'
                      : i === phaseIndex
                        ? 'bg-purple-500'
                        : 'bg-agentfi-border'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Terminal content */}
          <div className="p-4 max-h-96 overflow-y-auto custom-scrollbar font-mono text-sm space-y-1">
            {currentPhase.lines.map((line, i) => (
                <motion.div
                  key={`${phaseIndex}-${i}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: visibleLines.includes(i) ? 1 : 0, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`terminal-line ${visibleLines.includes(i) ? line.color : 'opacity-0'}`}
                >
                  {line.text}
                </motion.div>
              ))}

            {/* Success glow */}
            <AnimatePresence>
              {isSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex items-center gap-2 mt-4 pt-4 border-t border-emerald-500/20"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-emerald-400 font-semibold">
                    Agent deployed successfully!
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
