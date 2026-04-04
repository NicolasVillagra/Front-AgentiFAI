'use client';

import { motion } from 'framer-motion';
import { Search, Wrench, Shield, Rocket, ChevronRight } from 'lucide-react';

const steps = [
  {
    number: 1,
    icon: Search,
    title: 'Describe your agent',
    description:
      'Write what you want in plain English. No code needed.',
  },
  {
    number: 2,
    icon: Wrench,
    title: 'We build & test it',
    description:
      'Our AI generates custom tools and tests them automatically.',
  },
  {
    number: 3,
    icon: Shield,
    title: 'Gets a Solana identity',
    description:
      'Every agent gets its own wallet and NFT identity on-chain.',
  },
  {
    number: 4,
    icon: Rocket,
    title: 'Runs 24/7 autonomously',
    description:
      'Your agent executes tasks around the clock without intervention.',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
};

export function HowItWorks() {
  return (
    <section className="py-24 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-5xl font-bold">
            From prompt to autonomous agent in seconds
          </h2>
          <p className="text-agentfi-text-secondary mt-4">
            Four simple steps to deploy your AI agent
          </p>
        </motion.div>

        {/* Steps grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                variants={cardVariants}
                className="relative"
              >
                {/* Connector line on desktop (not last item) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 w-8 z-10">
                    <ChevronRight className="w-5 h-5 text-agentfi-text-muted mx-auto" />
                  </div>
                )}

                <div className="glass-card p-6 text-center h-full">
                  {/* Step number */}
                  <div className="w-12 h-12 rounded-full bg-purple-600/20 text-purple-400 font-bold flex items-center justify-center mx-auto mb-4">
                    {step.number}
                  </div>

                  {/* Icon */}
                  <div className="mb-4 text-agentfi-text-secondary">
                    <Icon className="w-8 h-8 mx-auto" strokeWidth={1.5} />
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold mb-2">{step.title}</h3>

                  {/* Description */}
                  <p className="text-sm text-agentfi-text-secondary leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
