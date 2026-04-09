'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Star,
  Zap,
  Shield,
  Users,
  Clock,
  CheckCircle2,
  TrendingUp,
  Bot,
  ExternalLink,
  Activity,
  Cpu,
  MessageSquare,
  ThumbsUp,
  ChevronDown,
  Sparkles,
  BadgeCheck,
  Globe,
  BarChart3,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAgentStore } from '@/store/agentStore';

// ============================================================
// Mock Data
// ============================================================

const MOCK_AGENT = {
  id: 'mkt-1',
  name: 'SOL Price Guardian',
  tagline: 'Real-time SOL price monitoring with intelligent threshold alerts',
  description:
    'SOL Price Guardian continuously monitors the SOL/USDC price across multiple DEX sources (Jupiter, Raydium, Orca) and alerts you instantly when custom price thresholds are crossed. Built for traders who need precision and speed.',
  longDescription: [
    'Multi-DEX price aggregation from Jupiter, Raydium, and Orca for maximum accuracy.',
    'Custom price threshold alerts delivered via Telegram, Discord, and on-chain notifications.',
    'Historical price tracking with 24h/7d/30d trend analysis and volatility metrics.',
    'Smart detection of sudden price movements, flash crashes, and pump patterns.',
    'Automatic position sizing recommendations based on current market conditions.',
  ],
  category: 'Trading',
  riskLevel: 'low' as const,
  pricePerUse: 0.01,
  priceLabel: '$0.01',
  rating: 4.8,
  reviewCount: 347,
  totalUses: 28_470,
  activeUsers: 1_240,
  uptime: 99.7,
  avgResponseTime: 1.2,
  successRate: 99.4,
  creator: {
    name: 'CryptoVault Labs',
    wallet: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf',
    verified: true,
    agentsCreated: 5,
    totalRating: 4.9,
  },
  tags: ['Trading', 'Solana', 'Price Monitoring', 'Alerts', 'DeFi'],
  tools: ['Jupiter Price API', 'Raydium Oracles', 'Telegram Bot', 'Discord Webhook'],
  schedule: 'Every 5 seconds',
  model: 'GPT-4o',
  createdAt: 'Dec 1, 2024',
  updatedAt: 'Jan 20, 2025',
};

const MOCK_REVIEWS = [
  {
    id: 'rev-1',
    author: 'SolanaMax',
    avatar: 'SM',
    rating: 5,
    date: '2 days ago',
    title: 'Essential for day trading',
    content:
      'This agent saved me from a 15% flash crash last week. The alerts are incredibly fast — I got notified 3 seconds before the price dropped. The multi-DEX aggregation gives me confidence that the price data is accurate.',
    verified: true,
    helpful: 42,
    useCount: 340,
  },
  {
    id: 'rev-2',
    author: 'DeFiQueen',
    avatar: 'DQ',
    rating: 5,
    date: '1 week ago',
    title: 'Best price monitor on Solana',
    content:
      'I\'ve tried every price monitoring tool out there and nothing comes close. The threshold system is intuitive, the Telegram alerts are instant, and the historical charts are surprisingly good for the price.',
    verified: true,
    helpful: 38,
    useCount: 210,
  },
  {
    id: 'rev-3',
    author: 'CryptoNomad',
    avatar: 'CN',
    rating: 4,
    date: '2 weeks ago',
    title: 'Great tool, minor suggestions',
    content:
      'Solid agent overall. The multi-DEX pricing is a game changer. Only minor feedback — I wish the threshold setup had more granular options for percentage-based alerts. Otherwise, perfect for my swing trading setup.',
    verified: true,
    helpful: 24,
    useCount: 180,
  },
  {
    id: 'rev-4',
    author: 'SOLBuilder',
    avatar: 'SB',
    rating: 5,
    date: '3 weeks ago',
    title: 'Replaced 3 apps with this one agent',
    content:
      'I was using DexScreener, CoinGecko, and a separate alert bot. This agent does all three and does it better. The volatility detection alone is worth the price. Running 24/7 without a single issue.',
    verified: true,
    helpful: 56,
    useCount: 520,
  },
  {
    id: 'rev-5',
    author: 'YieldFarmer42',
    avatar: 'YF',
    rating: 5,
    date: '1 month ago',
    title: 'Incredible uptime and reliability',
    content:
      'Been using this for 2 months straight. 99.7% uptime is no joke — it literally never goes down. The alerts are always on time and the position sizing feature has improved my trading discipline significantly.',
    verified: false,
    helpful: 19,
    useCount: 95,
  },
  {
    id: 'rev-6',
    author: 'NFTWhale',
    avatar: 'NW',
    rating: 4,
    date: '1 month ago',
    title: 'Perfect for monitoring during sleep',
    content:
      'Set it up with Telegram alerts before going to bed and woke up to a notification about a 8% pump. Was able to catch the move early. The peace of mind alone is worth every cent.',
    verified: true,
    helpful: 31,
    useCount: 290,
  },
];

const STATS = [
  { label: 'Total Uses', value: '28,470', icon: Zap, color: 'text-purple-400' },
  { label: 'Active Users', value: '1,240', icon: Users, color: 'text-sky-400' },
  { label: 'Uptime', value: '99.7%', icon: Activity, color: 'text-emerald-400' },
  { label: 'Avg Response', value: '1.2s', icon: Clock, color: 'text-amber-400' },
];

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

// ============================================================
// Sub-components
// ============================================================

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'lg' }) {
  const sizeClass = size === 'lg' ? 'size-5' : 'size-3.5';
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${sizeClass} ${
            star <= Math.round(rating)
              ? 'text-amber-400 fill-amber-400'
              : 'text-zinc-700'
          }`}
        />
      ))}
    </div>
  );
}

function RiskBadge({ level }: { level: string }) {
  const config: Record<string, { color: string; bg: string; border: string }> = {
    low: { color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' },
    medium: { color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20' },
    high: { color: 'text-red-400', bg: 'bg-red-400/10', border: 'border-red-400/20' },
  };
  const c = config[level] || config.low;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${c.color} ${c.bg} border ${c.border}`}>
      <Shield className="size-3" />
      {level.charAt(0).toUpperCase() + level.slice(1)} Risk
    </span>
  );
}

function ReviewCard({ review }: { review: typeof MOCK_REVIEWS[0] }) {
  const [helpfulClicked, setHelpfulClicked] = useState(false);

  return (
    <motion.div
      variants={fadeInUp}
      transition={{ duration: 0.4 }}
      className="glass-card p-5 sm:p-6 flex flex-col gap-4"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-10 rounded-full bg-gradient-to-br from-agentfi-purple to-agentfi-pink text-xs font-bold text-white shrink-0">
            {review.avatar}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-agentfi-text">{review.author}</span>
              {review.verified && (
                <BadgeCheck className="size-4 text-sky-400" />
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-agentfi-text-muted">{review.date}</span>
              <span className="text-xs text-agentfi-text-muted">·</span>
              <span className="text-xs text-agentfi-text-muted">{review.useCount} uses</span>
            </div>
          </div>
        </div>
        <StarRating rating={review.rating} />
      </div>

      {/* Content */}
      <div>
        <h4 className="text-sm font-medium text-agentfi-text mb-1.5">{review.title}</h4>
        <p className="text-sm text-agentfi-text-secondary leading-relaxed">{review.content}</p>
      </div>

      {/* Helpful */}
      <button
        onClick={() => setHelpfulClicked(!helpfulClicked)}
        className={`flex items-center gap-1.5 text-xs font-medium transition-colors self-start ${
          helpfulClicked
            ? 'text-agentfi-purple'
            : 'text-agentfi-text-muted hover:text-agentfi-text-secondary'
        }`}
      >
        <ThumbsUp className={`size-3.5 ${helpfulClicked ? 'fill-agentfi-purple' : ''}`} />
        Helpful ({review.helpful + (helpfulClicked ? 1 : 0)})
      </button>
    </motion.div>
  );
}

function FeatureItem({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 mt-0.5">
        <CheckCircle2 className="size-4 text-emerald-400" />
      </div>
      <span className="text-sm text-agentfi-text-secondary leading-relaxed">{text}</span>
    </div>
  );
}

function ToolPill({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-agentfi-bg border border-agentfi-border px-3 py-1.5 text-xs font-medium text-agentfi-text-secondary">
      <Cpu className="size-3" />
      {name}
    </span>
  );
}

// ============================================================
// Main Component
// ============================================================

export default function AgentPublicView() {
  const { setCurrentView } = useAgentStore();
  const [showAllReviews, setShowAllReviews] = useState(false);

  const displayedReviews = showAllReviews ? MOCK_REVIEWS : MOCK_REVIEWS.slice(0, 4);

  return (
    <div className="min-h-screen">
      {/* ===== HERO SECTION ===== */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-agentfi-purple/8 via-agentfi-bg to-agentfi-bg pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-agentfi-purple/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 pt-28 pb-16 sm:pt-32 sm:pb-20">
          {/* Back button */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-8"
          >
            <button
              onClick={() => setCurrentView('marketplace')}
              className="inline-flex items-center gap-2 text-sm text-agentfi-text-secondary hover:text-white transition-colors group"
            >
              <ArrowLeft className="size-4 group-hover:-translate-x-0.5 transition-transform" />
              Back to Marketplace
            </button>
          </motion.div>

          {/* Agent header grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {/* Left: Agent info (2 cols) */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col gap-4"
              >
                {/* Top badges */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="bg-agentfi-purple/15 text-agentfi-purple border-agentfi-purple/25 text-[11px] font-medium px-2.5 py-0.5">
                    {MOCK_AGENT.category}
                  </Badge>
                  <RiskBadge level={MOCK_AGENT.riskLevel} />
                  <span className="inline-flex items-center gap-1 text-xs text-agentfi-text-muted">
                    <Bot className="size-3" />
                    {MOCK_AGENT.model}
                  </span>
                </div>

                {/* Name */}
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold gradient-text leading-tight">
                  {MOCK_AGENT.name}
                </h1>

                {/* Tagline */}
                <p className="text-lg sm:text-xl text-agentfi-text-secondary font-medium">
                  {MOCK_AGENT.tagline}
                </p>

                {/* Rating row */}
                <div className="flex items-center gap-3 flex-wrap">
                  <StarRating rating={MOCK_AGENT.rating} size="lg" />
                  <span className="text-lg font-semibold text-agentfi-text">{MOCK_AGENT.rating}</span>
                  <span className="text-sm text-agentfi-text-muted">({MOCK_AGENT.reviewCount} reviews)</span>
                  <Separator orientation="vertical" className="h-4 bg-agentfi-border hidden sm:block" />
                  <span className="text-sm text-agentfi-text-muted">{MOCK_AGENT.totalUses.toLocaleString()} uses</span>
                </div>

                {/* Description */}
                <p className="text-sm text-agentfi-text-secondary leading-relaxed max-w-2xl">
                  {MOCK_AGENT.description}
                </p>

                {/* Tags */}
                <div className="flex items-center gap-2 flex-wrap">
                  {MOCK_AGENT.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-1 rounded-full bg-agentfi-bg border border-agentfi-border text-agentfi-text-muted font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Right: CTA card (1 col) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="lg:col-span-1"
            >
              <div className="glass-card p-6 sticky top-24">
                {/* Price */}
                <div className="text-center mb-6">
                  <span className="text-xs text-agentfi-text-muted block mb-1">Price per use</span>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-agentfi-text">{MOCK_AGENT.priceLabel}</span>
                    <span className="text-sm text-agentfi-text-muted">SOL</span>
                  </div>
                  <p className="text-xs text-agentfi-text-muted mt-1">≈ $1.25 USD</p>
                </div>

                {/* Use Agent button */}
                <Button className="w-full bg-white text-zinc-900 hover:bg-zinc-200 h-12 text-sm font-semibold rounded-xl mb-3">
                  <Zap className="size-4 mr-2" />
                  Use Agent
                </Button>

                {/* Secondary button */}
                <Button
                  variant="outline"
                  className="w-full border-agentfi-border text-agentfi-text-secondary hover:text-agentfi-text hover:bg-agentfi-card h-10 text-sm font-medium rounded-xl mb-6"
                >
                  <Bot className="size-4 mr-2" />
                  Try in Playground
                </Button>

                <Separator className="bg-agentfi-border mb-5" />

                {/* Quick stats */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-agentfi-text-muted">Schedule</span>
                    <span className="text-agentfi-text-secondary font-medium">{MOCK_AGENT.schedule}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-agentfi-text-muted">AI Model</span>
                    <span className="text-agentfi-text-secondary font-medium">{MOCK_AGENT.model}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-agentfi-text-muted">Uptime</span>
                    <span className="text-emerald-400 font-medium">{MOCK_AGENT.uptime}%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-agentfi-text-muted">Success Rate</span>
                    <span className="text-emerald-400 font-medium">{MOCK_AGENT.successRate}%</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section className="border-y border-agentfi-border bg-agentfi-bg-shrink-0">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 + i * 0.08 }}
                className="flex flex-col items-center text-center gap-1.5"
              >
                <div className={`flex items-center justify-center size-10 rounded-xl bg-agentfi-bg border border-agentfi-border ${stat.color}`}>
                  <stat.icon className="size-5" />
                </div>
                <span className="text-2xl font-bold text-agentfi-text tracking-tight">{stat.value}</span>
                <span className="text-xs text-agentfi-text-muted">{stat.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section className="py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="mb-10"
          >
            <h2 className="text-2xl font-bold text-agentfi-text mb-2">What This Agent Does</h2>
            <p className="text-sm text-agentfi-text-secondary">
              Powerful features designed for serious Solana traders
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MOCK_AGENT.longDescription.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="glass-card p-5"
              >
                <FeatureItem text={feature} />
              </motion.div>
            ))}
          </div>

          {/* Tools */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="mt-8"
          >
            <h3 className="text-sm font-semibold text-agentfi-text mb-3 flex items-center gap-2">
              <Cpu className="size-4 text-agentfi-text-muted" />
              Integrated Tools
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              {MOCK_AGENT.tools.map((tool) => (
                <ToolPill key={tool} name={tool} />
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== REVIEWS SECTION ===== */}
      <section className="border-t border-agentfi-border py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10"
          >
            <div>
              <h2 className="text-2xl font-bold text-agentfi-text mb-2">Reviews</h2>
              <div className="flex items-center gap-3">
                <StarRating rating={MOCK_AGENT.rating} size="lg" />
                <span className="text-lg font-bold text-agentfi-text">{MOCK_AGENT.rating}</span>
                <span className="text-sm text-agentfi-text-muted">
                  Based on {MOCK_AGENT.reviewCount} reviews
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <TrendingUp className="size-3.5" />
                4.8 average
              </span>
              <span className="text-agentfi-text-muted">|</span>
              <span className="text-agentfi-text-muted">92% recommend</span>
            </div>
          </motion.div>

          {/* Rating breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="glass-card p-5 sm:p-6 mb-8"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Bar breakdown */}
              <div className="space-y-2.5">
                {[
                  { stars: 5, pct: 72, count: 250 },
                  { stars: 4, pct: 20, count: 69 },
                  { stars: 3, pct: 5, count: 17 },
                  { stars: 2, pct: 2, count: 7 },
                  { stars: 1, pct: 1, count: 4 },
                ].map((row) => (
                  <div key={row.stars} className="flex items-center gap-3">
                    <span className="text-xs text-agentfi-text-muted w-3 text-right">{row.stars}</span>
                    <Star className="size-3 text-amber-400 fill-amber-400" />
                    <div className="flex-1 h-2 rounded-full bg-agentfi-bg overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${row.pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                        className="h-full rounded-full bg-amber-400"
                      />
                    </div>
                    <span className="text-xs text-agentfi-text-muted w-8 text-right">{row.pct}%</span>
                  </div>
                ))}
              </div>

              {/* Summary cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-agentfi-bg border border-agentfi-border">
                  <MessageSquare className="size-4 text-agentfi-text-muted mb-1.5" />
                  <span className="text-lg font-bold text-agentfi-text">{MOCK_AGENT.reviewCount}</span>
                  <span className="text-[10px] text-agentfi-text-muted">Total Reviews</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-agentfi-bg border border-agentfi-border">
                  <ThumbsUp className="size-4 text-emerald-400 mb-1.5" />
                  <span className="text-lg font-bold text-agentfi-text">92%</span>
                  <span className="text-[10px] text-agentfi-text-muted">Recommend</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-agentfi-bg border border-agentfi-border">
                  <Users className="size-4 text-sky-400 mb-1.5" />
                  <span className="text-lg font-bold text-agentfi-text">186</span>
                  <span className="text-[10px] text-agentfi-text-muted">Verified Users</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-agentfi-bg border border-agentfi-border">
                  <BarChart3 className="size-4 text-purple-400 mb-1.5" />
                  <span className="text-lg font-bold text-agentfi-text">4.8</span>
                  <span className="text-[10px] text-agentfi-text-muted">Avg Rating</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Review cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayedReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>

          {/* Show more / less */}
          {!showAllReviews ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex justify-center mt-8"
            >
              <button
                onClick={() => setShowAllReviews(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-agentfi-text-secondary hover:text-agentfi-text border border-agentfi-border hover:border-agentfi-purple/30 transition-all"
              >
                Show all reviews ({MOCK_REVIEWS.length - 4} more)
                <ChevronDown className="size-4" />
              </button>
            </motion.div>
          ) : (
            <div className="flex justify-center mt-8">
              <button
                onClick={() => setShowAllReviews(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-agentfi-text-secondary hover:text-agentfi-text border border-agentfi-border hover:border-agentfi-purple/30 transition-all"
              >
                Show less
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ===== CREATOR SECTION ===== */}
      <section className="border-t border-agentfi-border py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="glass-card p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center size-16 rounded-2xl bg-gradient-to-br from-agentfi-purple to-agentfi-pink">
                  <span className="text-lg font-bold text-white">
                    {MOCK_AGENT.creator.name.split(' ').map(w => w[0]).join('')}
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-semibold text-agentfi-text">
                    {MOCK_AGENT.creator.name}
                  </h3>
                  {MOCK_AGENT.creator.verified && (
                    <BadgeCheck className="size-5 text-sky-400" />
                  )}
                  <Badge className="bg-sky-400/10 text-sky-400 border-sky-400/20 text-[10px] font-medium">
                    Verified Creator
                  </Badge>
                </div>
                <p className="text-sm text-agentfi-text-muted mt-1 font-mono">
                  {MOCK_AGENT.creator.wallet.slice(0, 6)}...{MOCK_AGENT.creator.wallet.slice(-4)}
                </p>
                <div className="flex items-center gap-4 mt-3 text-sm">
                  <span className="text-agentfi-text-secondary">
                    <span className="font-semibold text-agentfi-text">{MOCK_AGENT.creator.agentsCreated}</span> agents
                  </span>
                  <span className="text-agentfi-text-muted">·</span>
                  <span className="text-agentfi-text-secondary">
                    <span className="font-semibold text-agentfi-text">{MOCK_AGENT.creator.totalRating}</span> avg rating
                  </span>
                  <span className="text-agentfi-text-muted">·</span>
                  <span className="text-agentfi-text-secondary">
                    Since <span className="text-agentfi-text">{MOCK_AGENT.createdAt}</span>
                  </span>
                </div>
              </div>

              {/* View all agents */}
              <Button
                variant="outline"
                className="border-agentfi-border text-agentfi-text-secondary hover:text-agentfi-text hover:bg-agentfi-card h-9 text-xs font-medium rounded-lg shrink-0"
              >
                View All Agents
                <ArrowRight className="size-3.5 ml-1.5" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== BOTTOM CTA ===== */}
      <section className="border-t border-agentfi-border">
        <div className="max-w-6xl mx-auto px-4 py-16 sm:py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-5"
          >
            <Sparkles className="size-8 text-agentfi-purple" />
            <h2 className="text-2xl sm:text-3xl font-bold gradient-text">
              Ready to use {MOCK_AGENT.name}?
            </h2>
            <p className="text-sm text-agentfi-text-secondary max-w-md">
              Start monitoring SOL prices in seconds. No setup required — just connect your wallet and go.
            </p>
            <div className="flex items-center gap-3">
              <Button className="bg-white text-zinc-900 hover:bg-zinc-200 h-12 px-8 text-sm font-semibold rounded-xl">
                <Zap className="size-4 mr-2" />
                Use Agent Now
              </Button>
              <Button
                variant="outline"
                className="border-agentfi-border text-agentfi-text-secondary hover:text-agentfi-text hover:bg-agentfi-card h-12 px-6 text-sm font-medium rounded-xl"
              >
                <ExternalLink className="size-4 mr-2" />
                View Docs
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
