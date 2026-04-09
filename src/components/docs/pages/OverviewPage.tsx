'use client';

import { motion } from 'framer-motion';
import {
  Bot,
  Shield,
  Cpu,
  Rocket,
  Zap,
  Terminal,
  Activity,
  Layers,
  ArrowRight,
  Code2,
} from 'lucide-react';
import { Callout } from '../Callout';

// -----------------------------------------------------------
// Shared helpers
// -----------------------------------------------------------
const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};

function Section({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.section
      variants={fade}
      initial="initial"
      animate="animate"
      transition={{ duration: 0.35, delay }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-xl font-semibold text-agentfi-text tracking-tight scroll-mt-20">
      {children}
    </h2>
  );
}

function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-sm text-agentfi-text-secondary leading-relaxed space-y-4">
      {children}
    </div>
  );
}

// -----------------------------------------------------------
// Overview Page
// -----------------------------------------------------------
export function OverviewPage() {
  return (
    <div className="space-y-14">
      {/* Architecture */}
      <Section>
        <div className="mb-6">
          <Heading id="architecture">Architecture</Heading>
          <p className="text-sm text-agentfi-text-secondary mt-2">
            The 4-step pipeline transforms a natural language prompt into a running
            autonomous agent on the Solana blockchain.
          </p>
        </div>

        {/* Visual Pipeline */}
        <div className="relative">
          {/* Connecting line */}
          <div className="hidden sm:block absolute top-10 left-[12%] right-[12%] h-px bg-gradient-to-r from-agentfi-border via-zinc-600 to-agentfi-border" />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              {
                icon: Terminal,
                title: 'Prompt',
                desc: 'Describe your agent in natural language',
                color: 'text-zinc-400',
                bg: 'bg-zinc-800/80',
              },
              {
                icon: Shield,
                title: 'Guardian',
                desc: 'Safety validation and risk assessment',
                color: 'text-amber-400',
                bg: 'bg-amber-400/5',
              },
              {
                icon: Bot,
                title: 'Agent',
                desc: 'AI agent with tools & scheduling',
                color: 'text-emerald-400',
                bg: 'bg-emerald-400/5',
              },
              {
                icon: Rocket,
                title: 'Deploy',
                desc: 'Live on Solana with wallet & NFT',
                color: 'text-violet-400',
                bg: 'bg-violet-400/5',
              },
            ].map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.08 }}
                className="relative"
              >
                <div className="glass-card p-5 hover:border-zinc-500 transition-colors group">
                  {/* Step number */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-mono text-agentfi-text-muted">0{i + 1}</span>
                  </div>
                  <div className={`flex items-center justify-center size-10 rounded-xl ${step.bg} mb-3`}>
                    <step.icon className={`size-5 ${step.color}`} />
                  </div>
                  <p className="text-sm font-semibold text-agentfi-text mb-1">{step.title}</p>
                  <p className="text-xs text-agentfi-text-muted leading-relaxed">{step.desc}</p>
                </div>

                {/* Arrow between cards on mobile */}
                {i < 3 && (
                  <div className="sm:hidden flex justify-center my-1">
                    <ArrowRight className="size-3 text-agentfi-text-muted" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Key Concepts */}
      <Section delay={0.1}>
        <div className="mb-6">
          <Heading id="key-concepts">Key Concepts</Heading>
          <p className="text-sm text-agentfi-text-secondary mt-2">
            Understand the core building blocks of the AgentFi platform.
          </p>
        </div>

        <div className="space-y-3">
          {[
            {
              icon: <Bot className="size-5" />,
              title: 'Agent',
              color: 'text-emerald-400',
              bg: 'bg-emerald-400/5 border-emerald-500/10',
              description:
                'An autonomous AI entity with a personality, set of tools, and a schedule. Each agent has a Solana wallet for on-chain operations and an NFT that represents ownership.',
            },
            {
              icon: <Zap className="size-5" />,
              title: 'Tools',
              color: 'text-amber-400',
              bg: 'bg-amber-400/5 border-amber-500/10',
              description:
                'Pre-built capabilities that agents can invoke — from fetching token prices to executing swaps. Tools are automatically selected based on your prompt and validated during creation.',
            },
            {
              icon: <Activity className="size-5" />,
              title: 'Execution Logs',
              color: 'text-zinc-400',
              bg: 'bg-zinc-800/50 border-zinc-600/30',
              description:
                'Every agent run produces a detailed execution log showing which tools were called, what inputs were used, what outputs were returned, and the overall result.',
            },
            {
              icon: <Cpu className="size-5" />,
              title: 'Guardian System',
              color: 'text-violet-400',
              bg: 'bg-violet-400/5 border-violet-500/10',
              description:
                'A safety layer that validates every agent before deployment. It checks for risk levels, ensures tools are appropriate, and prevents harmful configurations.',
            },
          ].map((concept, i) => (
            <motion.div
              key={concept.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.1 + i * 0.05 }}
              className={`flex items-start gap-4 p-4 rounded-xl border ${concept.bg}`}
            >
              <div className={`mt-0.5 shrink-0 ${concept.color}`}>
                {concept.icon}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-agentfi-text mb-1">
                  {concept.title}
                </h3>
                <p className="text-sm text-agentfi-text-secondary leading-relaxed">
                  {concept.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Platform Features */}
      <Section delay={0.15}>
        <div className="mb-6">
          <Heading id="platform-features">Platform Features</Heading>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            {
              icon: <Terminal className="size-4" />,
              title: 'Natural Language Creation',
              desc: 'Describe your agent in plain English. No code required.',
            },
            {
              icon: <Shield className="size-4" />,
              title: 'Safety Guardian',
              desc: 'Every agent is validated before deployment to prevent harmful behavior.',
            },
            {
              icon: <Layers className="size-4" />,
              title: 'Tool Marketplace',
              desc: 'Browse and install pre-built tools for DeFi, analytics, and more.',
            },
            {
              icon: <Cpu className="size-4" />,
              title: 'Autonomous Execution',
              desc: 'Agents run on schedules with built-in retry logic and error handling.',
            },
            {
              icon: <Rocket className="size-4" />,
              title: 'Solana Native',
              desc: 'Every agent gets a Solana wallet and is represented as an NFT.',
            },
            {
              icon: <Activity className="size-4" />,
              title: 'Real-time Monitoring',
              desc: 'Live logs, stats, and chat interface for every running agent.',
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="glass-card p-4 hover:border-zinc-500 transition-colors group"
            >
              <div className="flex items-center gap-2.5 mb-2.5">
                <div className="flex items-center justify-center size-8 rounded-lg bg-agentfi-border/30 text-agentfi-text-muted group-hover:text-agentfi-text-secondary transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-sm font-medium text-agentfi-text">
                  {feature.title}
                </h3>
              </div>
              <p className="text-xs text-agentfi-text-secondary leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* Quick start CTA */}
      <Section delay={0.2}>
        <div className="rounded-xl border border-agentfi-border bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 p-6 sm:p-8 text-center">
          <div className="flex items-center justify-center size-12 rounded-2xl bg-white/5 mx-auto mb-4">
            <Code2 className="size-6 text-agentfi-text-secondary" />
          </div>
          <h3 className="text-lg font-semibold text-agentfi-text mb-2">
            Ready to build?
          </h3>
          <p className="text-sm text-agentfi-text-secondary max-w-md mx-auto mb-5">
            Follow the Quick Start guide to create your first autonomous AI agent in under 5 minutes.
          </p>
          <Callout variant="info">
            <strong>New to AgentFi?</strong> Start with the <strong>Quick Start</strong> guide to build your first agent.
          </Callout>
        </div>
      </Section>
    </div>
  );
}
