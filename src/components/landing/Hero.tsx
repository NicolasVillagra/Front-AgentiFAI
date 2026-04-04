'use client';

import { motion } from 'framer-motion';
import { useAgentStore } from '@/store/agentStore';

const particles = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  animationDuration: `${8 + Math.random() * 12}s`,
  animationDelay: `${Math.random() * 8}s`,
  size: `${1 + Math.random() * 3}px`,
}));

export function Hero() {
  const setCurrentView = useAgentStore((s) => s.setCurrentView);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden grid-pattern hero-gradient">
      {/* Floating particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: p.left,
            bottom: '-10px',
            width: p.size,
            height: p.size,
            animationDuration: p.animationDuration,
            animationDelay: p.animationDelay,
          }}
        />
      ))}

      {/* Centered content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
        {/* Animated badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="inline-flex items-center gap-2 badge-gradient rounded-full px-4 py-2 mb-8"
        >
          <span className="text-sm font-medium text-agentfi-text-secondary">
            ✦ Built on Solana
          </span>
        </motion.div>

        {/* Main title with stagger */}
        <div className="space-y-2">
          <motion.h1
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-white"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            Deploy AI Agents
          </motion.h1>
          <motion.h1
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight gradient-text"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
          >
            That Never Sleep
          </motion.h1>
        </div>

        {/* Subtitle */}
        <motion.p
          className="text-lg md:text-xl text-agentfi-text-secondary max-w-2xl mx-auto mt-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
        >
          Describe your agent in plain English. We build it, test it, give it a
          Solana identity and deploy it. Fully autonomous, 24/7.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.8 }}
        >
          <button
            onClick={() => setCurrentView('create')}
            className="bg-gradient-to-r from-purple-600 to-purple-500 glow-purple text-white rounded-xl px-6 py-3 font-semibold transition-all duration-200 hover:scale-105 cursor-pointer"
          >
            Create Your Agent
          </button>
          <button
            onClick={() => setCurrentView('marketplace')}
            className="border border-agentfi-border text-white rounded-xl px-6 py-3 font-semibold transition-all duration-200 hover:bg-agentfi-card cursor-pointer"
          >
            Explore Marketplace
          </button>
        </motion.div>
      </div>
    </section>
  );
}
