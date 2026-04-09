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
} from 'lucide-react';
import { Callout } from '../Callout';

// -----------------------------------------------------------
// Fade-in wrapper
// -----------------------------------------------------------
const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
};

function Section({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.section variants={fade} initial="initial" animate="animate" transition={{ duration: 0.3 }} className={className}>
      {children}
    </motion.section>
  );
}

// -----------------------------------------------------------
// Overview Page
// -----------------------------------------------------------
export function OverviewPage() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <Section>
        <div className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight text-agentfi-text">
            Overview
          </h1>
          <p className="text-lg text-agentfi-text-secondary leading-relaxed max-w-2xl">
            AgentFi is an open platform for creating, deploying, and managing
            autonomous AI agents on Solana. Describe what you want your agent to
            do in plain English, and the platform handles the rest.
          </p>
          <Callout variant="info" title="New to AgentFi?">
            Start with the <strong>Quick Start</strong> guide to build your first agent in under 5 minutes.
          </Callout>
        </div>
      </Section>

      {/* Architecture Diagram */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-6">
          Architecture
        </h2>
        <div className="glass-card p-6 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-[500px]">
            {/* Step 1 */}
            <div className="flex-1 text-center">
              <div className="glass-card p-4 mb-3 border-agentfi-border">
                <Terminal className="h-6 w-6 text-agentfi-text-muted mx-auto mb-2" />
                <p className="text-sm font-medium text-agentfi-text">Prompt</p>
                <p className="text-xs text-agentfi-text-muted mt-1">
                  Describe your agent in natural language
                </p>
              </div>
            </div>

            {/* Arrow */}
            <div className="flex items-center px-2 text-agentfi-text-muted">
              <div className="h-px w-6 bg-agentfi-border" />
              <div className="ml-1 text-xs font-mono">&rarr;</div>
            </div>

            {/* Step 2 */}
            <div className="flex-1 text-center">
              <div className="glass-card p-4 mb-3 border-agentfi-border">
                <Shield className="h-6 w-6 text-agentfi-text-muted mx-auto mb-2" />
                <p className="text-sm font-medium text-agentfi-text">Guardian</p>
                <p className="text-xs text-agentfi-text-muted mt-1">
                  Safety validation and risk assessment
                </p>
              </div>
            </div>

            {/* Arrow */}
            <div className="flex items-center px-2 text-agentfi-text-muted">
              <div className="h-px w-6 bg-agentfi-border" />
              <div className="ml-1 text-xs font-mono">&rarr;</div>
            </div>

            {/* Step 3 */}
            <div className="flex-1 text-center">
              <div className="glass-card p-4 mb-3 border-agentfi-border">
                <Bot className="h-6 w-6 text-agentfi-text-muted mx-auto mb-2" />
                <p className="text-sm font-medium text-agentfi-text">Agent</p>
                <p className="text-xs text-agentfi-text-muted mt-1">
                  AI agent with tools &amp; scheduling
                </p>
              </div>
            </div>

            {/* Arrow */}
            <div className="flex items-center px-2 text-agentfi-text-muted">
              <div className="h-px w-6 bg-agentfi-border" />
              <div className="ml-1 text-xs font-mono">&rarr;</div>
            </div>

            {/* Step 4 */}
            <div className="flex-1 text-center">
              <div className="glass-card p-4 mb-3 border-agentfi-border">
                <Rocket className="h-6 w-6 text-agentfi-text-muted mx-auto mb-2" />
                <p className="text-sm font-medium text-agentfi-text">Deploy</p>
                <p className="text-xs text-agentfi-text-muted mt-1">
                  Live on Solana with wallet &amp; NFT
                </p>
              </div>
            </div>
          </div>
        </div>
        <p className="text-sm text-agentfi-text-muted mt-3">
          The 4-step pipeline transforms a natural language prompt into a running
          autonomous agent on the Solana blockchain. Each step validates the
          agent before proceeding.
        </p>
      </Section>

      {/* Key Concepts */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-6">
          Key Concepts
        </h2>
        <div className="space-y-4">
          {[
            {
              icon: <Bot className="h-5 w-5 text-zinc-400" />,
              title: 'Agent',
              description:
                'An autonomous AI entity with a personality, set of tools, and a schedule. Each agent has a Solana wallet for on-chain operations and an NFT that represents ownership.',
            },
            {
              icon: <Zap className="h-5 w-5 text-zinc-400" />,
              title: 'Tools',
              description:
                'Pre-built capabilities that agents can invoke — from fetching token prices to executing swaps. Tools are automatically selected based on your prompt and validated during creation.',
            },
            {
              icon: <Activity className="h-5 w-5 text-zinc-400" />,
              title: 'Execution Logs',
              description:
                'Every agent run produces a detailed execution log showing which tools were called, what inputs were used, what outputs were returned, and the overall result.',
            },
            {
              icon: <Cpu className="h-5 w-5 text-zinc-400" />,
              title: 'Guardian System',
              description:
                'A safety layer that validates every agent before deployment. It checks for risk levels, ensures tools are appropriate, and prevents harmful configurations.',
            },
          ].map((concept) => (
            <div
              key={concept.title}
              className="glass-card p-5 flex items-start gap-4"
            >
              <div className="mt-0.5 h-10 w-10 rounded-lg bg-agentfi-border/40 flex items-center justify-center shrink-0">
                {concept.icon}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-agentfi-text mb-1">
                  {concept.title}
                </h3>
                <p className="text-sm text-agentfi-text-secondary leading-relaxed">
                  {concept.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Feature Cards */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-6">
          Platform Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              icon: <Terminal className="h-4 w-4" />,
              title: 'Natural Language Creation',
              desc: 'Describe your agent in plain English. No code required.',
            },
            {
              icon: <Shield className="h-4 w-4" />,
              title: 'Safety Guardian',
              desc: 'Every agent is validated before deployment to prevent harmful behavior.',
            },
            {
              icon: <Layers className="h-4 w-4" />,
              title: 'Tool Marketplace',
              desc: 'Browse and install pre-built tools for DeFi, analytics, and more.',
            },
            {
              icon: <Cpu className="h-4 w-4" />,
              title: 'Autonomous Execution',
              desc: 'Agents run on schedules with built-in retry logic and error handling.',
            },
            {
              icon: <Rocket className="h-4 w-4" />,
              title: 'Solana Native',
              desc: 'Every agent gets a Solana wallet and is represented as an NFT.',
            },
            {
              icon: <Activity className="h-4 w-4" />,
              title: 'Real-time Monitoring',
              desc: 'Live logs, stats, and chat interface for every running agent.',
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="glass-card p-4 hover:border-zinc-500 transition-colors"
            >
              <div className="flex items-center gap-2.5 mb-2">
                <div className="h-8 w-8 rounded-md bg-agentfi-border/40 flex items-center justify-center text-agentfi-text-muted">
                  {feature.icon}
                </div>
                <h3 className="text-sm font-medium text-agentfi-text">
                  {feature.title}
                </h3>
              </div>
              <p className="text-sm text-agentfi-text-secondary leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
