'use client';

import { motion } from 'framer-motion';
import {
  Clock,
  Sparkles,
  Wallet,
  Activity,
  Store,
  ShieldCheck,
} from 'lucide-react';

const features = [
  {
    icon: Clock,
    title: 'Autonomous Execution',
    description:
      'Cron-based scheduling runs your agent without you lifting a finger.',
    iconBg: 'bg-purple-600/20',
    iconColor: 'text-purple-400',
  },
  {
    icon: Sparkles,
    title: 'Dynamic Tools',
    description:
      'AI generates custom tools tailored to your agent\'s specific task.',
    iconBg: 'bg-cyan-600/20',
    iconColor: 'text-cyan-400',
  },
  {
    icon: Wallet,
    title: 'Solana Identity',
    description:
      'Every agent has its own wallet and NFT identity on Solana.',
    iconBg: 'bg-emerald-600/20',
    iconColor: 'text-emerald-400',
  },
  {
    icon: Activity,
    title: 'Real-time Dashboard',
    description:
      'Watch your agent work live with real-time logs and activity feed.',
    iconBg: 'bg-amber-600/20',
    iconColor: 'text-amber-400',
  },
  {
    icon: Store,
    title: 'Marketplace Ready',
    description:
      'Publish your agents and let others use them. Earn SOL for every use.',
    iconBg: 'bg-purple-600/20',
    iconColor: 'text-purple-400',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Sandbox',
    description:
      'Tools run in isolated environments with limited permissions.',
    iconBg: 'bg-red-600/20',
    iconColor: 'text-red-400',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

export function Features() {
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
            Everything you need to deploy autonomous agents
          </h2>
          <p className="text-agentfi-text-secondary mt-4">
            Powerful features for the next generation of AI
          </p>
        </motion.div>

        {/* Features grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                variants={cardVariants}
                whileHover={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="glass-card p-6 cursor-default"
              >
                {/* Icon */}
                <div
                  className={`w-10 h-10 rounded-lg ${feature.iconBg} flex items-center justify-center`}
                >
                  <Icon className={`w-5 h-5 ${feature.iconColor}`} strokeWidth={2} />
                </div>

                {/* Title */}
                <h3 className="text-lg font-semibold mt-4">{feature.title}</h3>

                {/* Description */}
                <p className="text-agentfi-text-secondary text-sm mt-2 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
