'use client';

import { useState, useMemo } from 'react';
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
  BarChart3,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAgentStore } from '@/store/agentStore';
import type { MarketplaceAgent } from '@/types';

// ============================================================
// Extended mock data for each agent (public page details)
// ============================================================

interface AgentPublicData {
  id: string;
  name: string;
  tagline: string;
  description: string;
  longDescription: string[];
  category: string;
  riskLevel: 'low' | 'medium' | 'high';
  pricePerUse: number;
  rating: number;
  reviewCount: number;
  totalUses: number;
  activeUsers: number;
  uptime: number;
  avgResponseTime: number;
  successRate: number;
  creator: {
    name: string;
    wallet: string;
    verified: boolean;
    agentsCreated: number;
    totalRating: number;
  };
  tags: string[];
  tools: string[];
  schedule: string;
  model: string;
  createdAt: string;
  updatedAt: string;
  reviews: ReviewData[];
}

interface ReviewData {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  date: string;
  title: string;
  content: string;
  verified: boolean;
  helpful: number;
  useCount: number;
}

const PUBLIC_AGENTS_DATA: Record<string, AgentPublicData> = {
  'mkt-1': {
    id: 'mkt-1',
    name: 'SOL Price Guardian',
    tagline: 'Real-time SOL price monitoring with intelligent threshold alerts',
    description:
      'SOL Price Guardian continuously monitors the SOL/USDC price across multiple DEX sources (Jupiter, Raydium, Orca) and alerts you instantly when custom price thresholds are crossed.',
    longDescription: [
      'Multi-DEX price aggregation from Jupiter, Raydium, and Orca for maximum accuracy.',
      'Custom price threshold alerts delivered via Telegram, Discord, and on-chain notifications.',
      'Historical price tracking with 24h/7d/30d trend analysis and volatility metrics.',
      'Smart detection of sudden price movements, flash crashes, and pump patterns.',
      'Automatic position sizing recommendations based on current market conditions.',
    ],
    category: 'Trading',
    riskLevel: 'low',
    pricePerUse: 0.01,
    rating: 4.8,
    reviewCount: 347,
    totalUses: 28470,
    activeUsers: 1240,
    uptime: 99.7,
    avgResponseTime: 1.2,
    successRate: 99.4,
    creator: { name: 'CryptoVault Labs', wallet: '7xKpXQnBqR3mN9vKcTfRjLp8Dw5sHg2Yk1Zm4Ae6Bf', verified: true, agentsCreated: 5, totalRating: 4.9 },
    tags: ['Trading', 'Solana', 'Price Monitoring', 'Alerts', 'DeFi'],
    tools: ['Jupiter Price API', 'Raydium Oracles', 'Telegram Bot', 'Discord Webhook'],
    schedule: 'Every 5 seconds',
    model: 'GPT-4o',
    createdAt: 'Dec 1, 2024',
    updatedAt: 'Jan 20, 2025',
    reviews: [
      { id: 'r1', author: 'SolanaMax', avatar: 'SM', rating: 5, date: '2 days ago', title: 'Essential for day trading', content: 'This agent saved me from a 15% flash crash last week. The alerts are incredibly fast — I got notified 3 seconds before the price dropped.', verified: true, helpful: 42, useCount: 340 },
      { id: 'r2', author: 'DeFiQueen', avatar: 'DQ', rating: 5, date: '1 week ago', title: 'Best price monitor on Solana', content: "I've tried every price monitoring tool out there and nothing comes close. The threshold system is intuitive and the Telegram alerts are instant.", verified: true, helpful: 38, useCount: 210 },
      { id: 'r3', author: 'CryptoNomad', avatar: 'CN', rating: 4, date: '2 weeks ago', title: 'Great tool, minor suggestions', content: 'Solid agent overall. The multi-DEX pricing is a game changer. Only minor feedback — I wish the threshold setup had more granular options.', verified: true, helpful: 24, useCount: 180 },
      { id: 'r4', author: 'SOLBuilder', avatar: 'SB', rating: 5, date: '3 weeks ago', title: 'Replaced 3 apps with this one agent', content: 'I was using DexScreener, CoinGecko, and a separate alert bot. This agent does all three and does it better.', verified: true, helpful: 56, useCount: 520 },
      { id: 'r5', author: 'YieldFarmer42', avatar: 'YF', rating: 5, date: '1 month ago', title: 'Incredible uptime and reliability', content: 'Been using this for 2 months straight. 99.7% uptime is no joke — it literally never goes down.', verified: false, helpful: 19, useCount: 95 },
      { id: 'r6', author: 'NFTWhale', avatar: 'NW', rating: 4, date: '1 month ago', title: 'Perfect for monitoring during sleep', content: 'Set it up with Telegram alerts before going to bed and woke up to a notification about a 8% pump.', verified: true, helpful: 31, useCount: 290 },
    ],
  },
  'mkt-2': {
    id: 'mkt-2',
    name: 'Token Researcher',
    tagline: 'Deep token analysis with contract verification and on-chain metrics',
    description:
      'Token Researcher performs comprehensive analysis of trending tokens — verifying contracts, checking team backgrounds, analyzing on-chain metrics, and generating risk reports.',
    longDescription: [
      'Full contract verification including ownership renouncement, mint authority, and freeze checks.',
      'Team background analysis with wallet history tracking and social media verification.',
      'On-chain metrics: holder distribution, liquidity depth, volume patterns, and whale movements.',
      'Automated risk scoring from 0-100 with detailed breakdown of each risk factor.',
      'Comparison reports against similar tokens in the same sector.',
    ],
    category: 'Research',
    riskLevel: 'medium',
    pricePerUse: 0.02,
    rating: 4.6,
    reviewCount: 218,
    totalUses: 19230,
    activeUsers: 870,
    uptime: 99.5,
    avgResponseTime: 3.8,
    successRate: 98.7,
    creator: { name: 'ChainScope', wallet: 'BcDe2345678901FgHiJkLmNoPqRsTuVwXy', verified: true, agentsCreated: 3, totalRating: 4.7 },
    tags: ['Research', 'DeFi', 'Analysis', 'Security', 'Due Diligence'],
    tools: ['Solscan API', 'Birdeye', 'Token Lists', 'Social Scraper'],
    schedule: 'Every hour',
    model: 'Claude 3.5',
    createdAt: 'Nov 15, 2024',
    updatedAt: 'Jan 19, 2025',
    reviews: [
      { id: 'r7', author: 'TokenHunter', avatar: 'TH', rating: 5, date: '3 days ago', title: 'Saved me from a rug pull', content: 'The risk scoring flagged a token that looked perfect on paper. Turns out the dev had a history of rugs. This agent literally saved me $2k.', verified: true, helpful: 67, useCount: 450 },
      { id: 'r8', author: 'AlphaSeeker', avatar: 'AS', rating: 4, date: '1 week ago', title: 'Detailed and thorough reports', content: 'The analysis depth is impressive. Love the holder distribution charts and whale tracking features. Could be faster though.', verified: true, helpful: 29, useCount: 180 },
      { id: 'r9', author: 'SafuChecker', avatar: 'SC', rating: 5, date: '2 weeks ago', title: 'My go-to research tool', content: 'Before buying any token, I run it through Token Researcher. The risk score gives me confidence in my investment decisions.', verified: true, helpful: 45, useCount: 620 },
      { id: 'r10', author: 'DegenTrader', avatar: 'DT', rating: 4, date: '3 weeks ago', title: 'Good but sometimes slow', content: 'Quality analysis every time, but during high-traffic periods it can take a while to generate reports. Worth the wait though.', verified: false, helpful: 18, useCount: 120 },
    ],
  },
  'mkt-3': {
    id: 'mkt-3',
    name: 'Wallet Watchdog',
    tagline: 'Real-time wallet security monitoring and threat detection',
    description:
      'Wallet Watchdog monitors your wallet 24/7 for suspicious activity, unauthorized transactions, and potential security threats across the Solana blockchain.',
    longDescription: [
      'Real-time transaction monitoring with instant alerts for unauthorized transfers and signing requests.',
      'Phishing detection that identifies malicious smart contracts before interaction.',
      'Spending pattern analysis to detect unusual deviations from your normal behavior.',
      'Cross-referencing with known malicious wallet databases and exploit databases.',
      'Automated emergency response suggestions when threats are detected.',
    ],
    category: 'Monitoring',
    riskLevel: 'low',
    pricePerUse: 0.005,
    rating: 4.9,
    reviewCount: 521,
    totalUses: 34010,
    activeUsers: 1580,
    uptime: 99.9,
    avgResponseTime: 0.8,
    successRate: 99.8,
    creator: { name: 'Shield Protocol', wallet: 'CdEf3456789012GhIjKlMnOpQrRsTuVwXy', verified: true, agentsCreated: 4, totalRating: 4.8 },
    tags: ['Monitoring', 'Security', 'Wallet', 'Alerts', 'Protection'],
    tools: ['PhishGuard DB', 'Solana RPC', 'Alert Engine', 'Pattern Analyzer'],
    schedule: 'Every 10 seconds',
    model: 'GPT-4o',
    createdAt: 'Oct 20, 2024',
    updatedAt: 'Jan 20, 2025',
    reviews: [
      { id: 'r11', author: 'SecureDeFi', avatar: 'SD', rating: 5, date: '1 day ago', title: 'Caught a drain attempt in real-time', content: 'Someone tried to drain my wallet through a malicious approval. Wallet Watchdog detected it and alerted me instantly. Absolute lifesaver.', verified: true, helpful: 89, useCount: 780 },
      { id: 'r12', author: 'ParanoiaMax', avatar: 'PM', rating: 5, date: '4 days ago', title: 'Sleep peacefully knowing this is running', content: 'As someone who has been hacked before, having this watch my wallet 24/7 gives me genuine peace of mind. 10/10 would recommend.', verified: true, helpful: 72, useCount: 340 },
      { id: 'r13', author: 'CryptoNewbie', avatar: 'CN', rating: 5, date: '1 week ago', title: 'Perfect for beginners', content: 'I am new to Solana and this agent has protected me from 3 phishing attempts already. The alerts are clear and actionable.', verified: true, helpful: 53, useCount: 150 },
      { id: 'r14', author: 'WhaleAlert', avatar: 'WA', rating: 4, date: '2 weeks ago', title: 'Essential security layer', content: 'Running this on all my wallets. The phishing detection is top-tier and the spending pattern analysis caught an unusual approval I forgot about.', verified: true, helpful: 41, useCount: 560 },
      { id: 'r15', author: 'SafetyFirst', avatar: 'SF', rating: 5, date: '1 month ago', title: 'Best security agent on Solana', content: 'Nothing else compares. The real-time detection speed, the quality of alerts, the actionable advice. This is what crypto security should look like.', verified: true, helpful: 95, useCount: 890 },
    ],
  },
  'mkt-4': {
    id: 'mkt-4',
    name: 'DeFi Yield Hunter',
    tagline: 'Automated yield farming discovery across Solana DeFi protocols',
    description:
      'DeFi Yield Hunter scans across all major Solana DEXes and lending protocols to find the highest yield farming opportunities, adjusted for risk and impermanent loss.',
    longDescription: [
      'Continuous scanning of Marinade, Jupiter, Raydium, Orca, and 20+ other protocols for yield opportunities.',
      'Risk-adjusted APY calculations that account for impermanent loss and smart contract risk.',
      'Auto-compounding strategy detection and execution recommendations.',
      'Gas-optimized route suggestions for entering and exiting positions.',
      'Historical yield tracking with backtesting against your actual portfolio.',
    ],
    category: 'Trading',
    riskLevel: 'high',
    pricePerUse: 0.03,
    rating: 4.3,
    reviewCount: 156,
    totalUses: 8920,
    activeUsers: 420,
    uptime: 98.5,
    avgResponseTime: 5.2,
    successRate: 97.1,
    creator: { name: 'YieldMax', wallet: 'DeFg4567890123HiJkLmNoPqRsStUvWxYz', verified: true, agentsCreated: 2, totalRating: 4.3 },
    tags: ['DeFi', 'Trading', 'Yield', 'Farming', 'Passive Income'],
    tools: ['Marinade API', 'Tulip Protocol', 'Saber', 'Francium'],
    schedule: 'Every 2 hours',
    model: 'GPT-4o',
    createdAt: 'Dec 10, 2024',
    updatedAt: 'Jan 18, 2025',
    reviews: [
      { id: 'r16', author: 'YieldMaster', avatar: 'YM', rating: 5, date: '5 days ago', title: 'Found a hidden gem with 45% APY', content: 'This agent found a yield opportunity on a protocol I had never heard of. Risk-adjusted return was excellent and it actually panned out.', verified: true, helpful: 37, useCount: 290 },
      { id: 'r17', author: 'DeFiDegen', avatar: 'DD', rating: 4, date: '1 week ago', title: 'Good for exploring, DYOR still needed', content: 'Great for discovering new opportunities but always do your own research. The risk scores are helpful but not perfect.', verified: false, helpful: 22, useCount: 180 },
      { id: 'r18', author: 'FarmAndChill', avatar: 'FC', rating: 4, date: '2 weeks ago', title: 'Saves hours of research', content: 'Used to spend 2-3 hours a day hunting yields. Now this agent does it automatically and sends me the best options. Highly recommended.', verified: true, helpful: 31, useCount: 340 },
    ],
  },
  'mkt-5': {
    id: 'mkt-5',
    name: 'NFT Floor Tracker',
    tagline: 'Track NFT floor prices across all major Solana marketplaces',
    description:
      'NFT Floor Tracker monitors floor prices of your favorite collections across Magic Eden, Tensor, and other Solana NFT marketplaces with instant alerts.',
    longDescription: [
      'Real-time floor price tracking across Magic Eden, Tensor, Hyperspace, and 10+ marketplaces.',
      'Customizable alert thresholds: percentage drops, absolute price targets, or rapid floor changes.',
      'Collection-level analytics including volume, unique holders, and listing-to-hold ratio.',
      'Historical floor price charts with technical indicators and support/resistance levels.',
      'Portfolio-wide NFT valuation with P&L tracking.',
    ],
    category: 'Monitoring',
    riskLevel: 'low',
    pricePerUse: 0.01,
    rating: 4.5,
    reviewCount: 289,
    totalUses: 15670,
    activeUsers: 680,
    uptime: 99.4,
    avgResponseTime: 1.5,
    successRate: 99.1,
    creator: { name: 'FloorPulse', wallet: 'EfGh5678901234IjKlMnOpQrStTuVwXyZa', verified: true, agentsCreated: 3, totalRating: 4.5 },
    tags: ['NFT', 'Monitoring', 'Floor Price', 'Magic Eden', 'Tensor'],
    tools: ['Magic Eden API', 'Tensor API', 'Hyperspace', 'CMC NFT'],
    schedule: 'Every 3 seconds',
    model: 'Claude 3.5',
    createdAt: 'Nov 1, 2024',
    updatedAt: 'Jan 20, 2025',
    reviews: [
      { id: 'r19', author: 'NFTDegen', avatar: 'ND', rating: 5, date: '2 days ago', title: 'Perfect for flipping NFTs', content: 'The instant floor alerts are a game changer. I caught a 20% floor drop on a blue-chip collection and flipped for a nice profit.', verified: true, helpful: 48, useCount: 420 },
      { id: 'r20', author: 'CollectorKing', avatar: 'CK', rating: 4, date: '1 week ago', title: 'Essential for any NFT collector', content: 'I track 15 collections with this agent. The multi-marketplace aggregation means I never miss a good entry price.', verified: true, helpful: 35, useCount: 260 },
      { id: 'r21', author: 'ArtLover', avatar: 'AL', rating: 5, date: '2 weeks ago', title: 'Beautiful charts and data', content: 'The historical charts are surprisingly good for a Solana tool. Love the technical indicators overlay on floor prices.', verified: true, helpful: 27, useCount: 190 },
      { id: 'r22', author: 'FlipMaster', avatar: 'FM', rating: 4, date: '3 weeks ago', title: 'Solid tracker with room to grow', content: 'Core functionality is excellent. Would love to see more collection-level analytics and maybe snipe list integration in the future.', verified: false, helpful: 16, useCount: 110 },
    ],
  },
  'mkt-6': {
    id: 'mkt-6',
    name: 'Airdrop Alert Bot',
    tagline: 'Never miss an airdrop — automatic monitoring and qualification checks',
    description:
      'Airdrop Alert Bot monitors for upcoming and active airdrops, checks if you qualify, and sends reminders before claim deadlines.',
    longDescription: [
      'Comprehensive airdrop database covering Solana and cross-chain protocols with Solana exposure.',
      'Automatic qualification checking against your wallet — tells you exactly what actions to take.',
      'Deadline reminders at 24h, 6h, and 1h before claim windows close.',
      'Airdrop value estimation based on tokenomics and comparable launches.',
      'Multi-wallet support for airdrop farming strategies.',
    ],
    category: 'Alerts',
    riskLevel: 'low',
    pricePerUse: 0.005,
    rating: 4.7,
    reviewCount: 612,
    totalUses: 45210,
    activeUsers: 2100,
    uptime: 99.8,
    avgResponseTime: 1.0,
    successRate: 99.6,
    creator: { name: 'DropHunter', wallet: 'FgHi6789012345JkLmNoPqRsTuUvWxYzAb', verified: true, agentsCreated: 6, totalRating: 4.7 },
    tags: ['Alerts', 'Airdrop', 'Rewards', 'Free Tokens', 'Farming'],
    tools: ['Airdrop DB', 'Solana RPC', 'Twitter Scraper', 'Discord Monitor'],
    schedule: 'Every hour',
    model: 'GPT-4o',
    createdAt: 'Sep 15, 2024',
    updatedAt: 'Jan 20, 2025',
    reviews: [
      { id: 'r23', author: 'AirdropFarmer', avatar: 'AF', rating: 5, date: '1 day ago', title: 'Made $3k from airdrops I would have missed', content: 'This bot found 4 airdrops I qualified for but had no idea about. Three of them were worth over $500 each. Incredible ROI.', verified: true, helpful: 82, useCount: 920 },
      { id: 'r24', author: 'DropChaser', avatar: 'DC', rating: 5, date: '3 days ago', title: 'The deadline reminders are clutch', content: 'Almost missed a $1.2k airdrop claim because I forgot. The 24h reminder saved me. Would have been devastated.', verified: true, helpful: 71, useCount: 540 },
      { id: 'r25', author: 'FreeTokenFan', avatar: 'FT', rating: 4, date: '1 week ago', title: 'Good coverage but misses some small ones', content: 'Catches all the major airdrops which is great. Occasionally misses smaller protocol drops but overall very useful.', verified: true, helpful: 28, useCount: 310 },
      { id: 'r26', author: 'WalletMax', avatar: 'WM', rating: 5, date: '2 weeks ago', title: 'Best airdrop tool on Solana', content: 'Tried several airdrop tracking tools and this is by far the best. The qualification checking feature alone makes it worth it.', verified: true, helpful: 56, useCount: 780 },
      { id: 'r27', author: 'SoloAirdrop', avatar: 'SA', rating: 4, date: '1 month ago', title: 'Multi-wallet support is amazing', content: 'Running 5 wallets through this for farming. The qualification reports per wallet are super helpful for planning.', verified: false, helpful: 23, useCount: 250 },
    ],
  },
  'mkt-7': {
    id: 'mkt-7',
    name: 'MEV Shield',
    tagline: 'Protect your transactions from MEV attacks and sandwich exploits',
    description:
      'MEV Shield monitors the mempool for sandwich attacks and other MEV exploitation patterns, providing real-time protection and transaction shielding for your trades.',
    longDescription: [
      'Real-time mempool monitoring for sandwich attack patterns targeting your pending transactions.',
      'Automatic transaction splitting to avoid being detected by MEV bots.',
      'Priority fee optimization to get your transactions included faster and reduce MEV exposure.',
      'Private transaction routing through protected relays.',
      'Post-trade MEV analysis reports showing what attacks were prevented.',
    ],
    category: 'Alerts',
    riskLevel: 'high',
    pricePerUse: 0.05,
    rating: 4.2,
    reviewCount: 94,
    totalUses: 7340,
    activeUsers: 310,
    uptime: 98.2,
    avgResponseTime: 0.5,
    successRate: 96.8,
    creator: { name: 'MEV Guard', wallet: 'GhIj7890123456KlMnOpQrRsTuVvWxYzAbD', verified: true, agentsCreated: 2, totalRating: 4.2 },
    tags: ['Security', 'Trading', 'MEV', 'Protection', 'Mempool'],
    tools: ['Helius RPC', 'Jito Bundles', 'MEV Explorer', 'Blockchair'],
    schedule: 'Every second',
    model: 'GPT-4o',
    createdAt: 'Dec 20, 2024',
    updatedAt: 'Jan 19, 2025',
    reviews: [
      { id: 'r28', author: 'MEVVictim', avatar: 'MV', rating: 5, date: '4 days ago', title: 'This should be mandatory for all traders', content: 'Was losing 2-3% per trade to MEV. After using MEV Shield, my slippage dropped to near zero. This has saved me thousands.', verified: true, helpful: 44, useCount: 290 },
      { id: 'r29', author: 'DexTrader', avatar: 'DT', rating: 4, date: '1 week ago', title: 'Works well for larger trades', content: 'Noticeable difference on trades over 1 SOL. For smaller trades the impact is minimal but the protection is still worth having.', verified: true, helpful: 19, useCount: 180 },
      { id: 'r30', author: 'ShieldUp', avatar: 'SU', rating: 4, date: '2 weeks ago', title: 'Good but premium pricing', content: 'Solid MEV protection but 0.05 SOL per use adds up. Would love a subscription model for active traders.', verified: false, helpful: 15, useCount: 120 },
    ],
  },
  'mkt-8': {
    id: 'mkt-8',
    name: 'Portfolio Analyzer',
    tagline: 'Comprehensive portfolio analysis with P&L tracking and risk metrics',
    description:
      'Portfolio Analyzer provides deep portfolio analysis including P&L tracking, risk-adjusted returns, asset allocation insights, and automated rebalancing suggestions.',
    longDescription: [
      'Real-time portfolio valuation across all Solana tokens, NFTs, and DeFi positions.',
      'Detailed P&L breakdown by asset, time period, and trade with tax-ready export.',
      'Risk metrics: Sharpe ratio, Sortino ratio, max drawdown, and VaR calculations.',
      'Asset allocation heatmaps with correlation analysis and diversification scoring.',
      'Smart rebalancing suggestions based on market conditions and your risk profile.',
    ],
    category: 'Research',
    riskLevel: 'low',
    pricePerUse: 0.015,
    rating: 4.8,
    reviewCount: 398,
    totalUses: 21890,
    activeUsers: 920,
    uptime: 99.6,
    avgResponseTime: 2.8,
    successRate: 99.2,
    creator: { name: 'PortfolioPro', wallet: 'HiJk8901234567LmNoPqRsStUvWwXyZaBcE', verified: true, agentsCreated: 4, totalRating: 4.8 },
    tags: ['Research', 'Portfolio', 'Analytics', 'P&L', 'Risk'],
    tools: ['Birdeye API', 'DeFi Llama', 'CoinGecko', 'Tax Export Engine'],
    schedule: 'Every 6 hours',
    model: 'Claude 3.5',
    createdAt: 'Oct 5, 2024',
    updatedAt: 'Jan 20, 2025',
    reviews: [
      { id: 'r31', author: 'ProTrader', avatar: 'PT', rating: 5, date: '3 days ago', title: 'Tax season just got easier', content: 'The tax export feature alone is worth the price. Clean reports with all the data my accountant needs. Huge time saver.', verified: true, helpful: 61, useCount: 580 },
      { id: 'r32', author: 'RebalanceKing', avatar: 'RK', rating: 5, date: '1 week ago', title: 'The rebalancing suggestions are smart', content: 'Not just generic advice — the suggestions actually consider my risk profile and current market conditions. Improved my Sharpe ratio by 0.3.', verified: true, helpful: 48, useCount: 390 },
      { id: 'r33', author: 'DataNerd', avatar: 'DN', rating: 5, date: '2 weeks ago', title: 'Beautiful visualizations', content: 'The allocation heatmaps and correlation charts are stunning. Best looking portfolio tool I have used on any blockchain.', verified: true, helpful: 39, useCount: 270 },
      { id: 'r34', author: 'RiskAware', avatar: 'RA', rating: 4, date: '3 weeks ago', title: 'Solid risk metrics', content: 'VaR and max drawdown calculations are accurate. Helped me realize I was overexposed to a single protocol. Rebalanced and feeling better.', verified: true, helpful: 33, useCount: 210 },
      { id: 'r35', author: 'Crypto CPA', avatar: 'CC', rating: 5, date: '1 month ago', title: 'I recommend this to all my clients', content: 'As a crypto accountant, I tell every Solana client to use this. The reporting quality is professional-grade and the automation saves hours.', verified: true, helpful: 77, useCount: 150 },
    ],
  },
};

// Default agent data generator for fallback
function generateDefaultData(agent: MarketplaceAgent): AgentPublicData {
  const tagline = `${agent.name} — ${agent.personality} AI agent for the Solana ecosystem`;
  return {
    id: agent.id,
    name: agent.name,
    tagline,
    description: agent.description,
    longDescription: [
      `Runs on a ${agent.schedule} schedule for optimal monitoring frequency.`,
      `Powered by advanced AI model with ${agent.personality.toLowerCase()} approach.`,
      `Rated ${agent.riskLevel} risk with ${agent.usageCount.toLocaleString()} total uses.`,
      `Built by verified creator on the Solana blockchain.`,
      'Community-driven development with regular updates and improvements.',
    ],
    category: agent.category.charAt(0).toUpperCase() + agent.category.slice(1),
    riskLevel: agent.riskLevel,
    pricePerUse: agent.pricePerUse,
    rating: agent.rating,
    reviewCount: Math.floor(agent.usageCount / 10),
    totalUses: agent.usageCount * 10,
    activeUsers: Math.floor(agent.usageCount / 3),
    uptime: 99.0 + Math.random() * 0.9,
    avgResponseTime: 1 + Math.random() * 3,
    successRate: 97 + Math.random() * 3,
    creator: { name: 'Verified Creator', wallet: agent.creatorWallet, verified: true, agentsCreated: 3, totalRating: 4.5 },
    tags: agent.tags.map(t => t.charAt(0).toUpperCase() + t.slice(1)),
    tools: ['Solana RPC', 'Custom Tools', 'Notification Engine'],
    schedule: agent.schedule,
    model: 'GPT-4o',
    createdAt: new Date(agent.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    updatedAt: new Date(agent.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    reviews: [
      { id: 'd1', author: 'SolanaUser', avatar: 'SU', rating: 5, date: '1 week ago', title: 'Great agent', content: 'Really useful for my workflow. Would recommend to other Solana users.', verified: true, helpful: 10, useCount: 100 },
      { id: 'd2', author: 'CryptoFan', avatar: 'CF', rating: 4, date: '2 weeks ago', title: 'Solid and reliable', content: 'Works as expected. The scheduling is reliable and the results are accurate.', verified: true, helpful: 8, useCount: 80 },
      { id: 'd3', author: 'BlockUser', avatar: 'BU', rating: 5, date: '1 month ago', title: 'Worth every cent', content: 'Low price for high value. Using this agent daily and it has not let me down.', verified: false, helpful: 5, useCount: 60 },
    ],
  };
}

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

function ReviewCard({ review }: { review: ReviewData }) {
  const [helpfulClicked, setHelpfulClicked] = useState(false);

  return (
    <motion.div
      variants={{ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } }}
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
              {review.verified && <BadgeCheck className="size-4 text-sky-400" />}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-agentfi-text-muted">{review.date}</span>
              <span className="text-xs text-agentfi-text-muted">&middot;</span>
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
  const { selectedPublicAgentId, setCurrentView } = useAgentStore();
  const [showAllReviews, setShowAllReviews] = useState(false);

  // Look up agent data
  const agentData = useMemo(() => {
    const cached = PUBLIC_AGENTS_DATA[selectedPublicAgentId ?? ''];
    if (cached) return cached;

    // Try to find from the marketplace mock data
    if (selectedPublicAgentId) {
      return generateDefaultData({
        id: selectedPublicAgentId,
        ownerWallet: '',
        name: 'Unknown Agent',
        description: '',
        personality: 'Helpful',
        schedule: '0 */5 * * * *',
        status: 'running',
        solanaPublicKey: '',
        nftMintAddress: null,
        riskLevel: 'low',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        usageCount: 0,
        rating: 4.0,
        pricePerUse: 0.01,
        creatorWallet: '',
        tags: [],
        category: 'trading',
      });
    }
    return null;
  }, [selectedPublicAgentId]);

  if (!agentData) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="glass-card p-8 text-center max-w-md">
          <Bot className="size-12 text-agentfi-text-muted mx-auto mb-4" />
          <p className="text-agentfi-text-secondary mb-4">No agent selected.</p>
          <button
            onClick={() => setCurrentView('marketplace')}
            className="px-4 py-2 rounded-xl bg-white text-zinc-900 text-sm font-medium hover:bg-zinc-200 transition-colors"
          >
            Browse Marketplace
          </button>
        </div>
      </div>
    );
  }

  const displayedReviews = showAllReviews ? agentData.reviews : agentData.reviews.slice(0, 4);

  const stats = [
    { label: 'Total Uses', value: agentData.totalUses.toLocaleString(), icon: Zap, color: 'text-purple-400' },
    { label: 'Active Users', value: agentData.activeUsers.toLocaleString(), icon: Users, color: 'text-sky-400' },
    { label: 'Uptime', value: `${agentData.uptime}%`, icon: Activity, color: 'text-emerald-400' },
    { label: 'Avg Response', value: `${agentData.avgResponseTime}s`, icon: Clock, color: 'text-amber-400' },
  ];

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
                    {agentData.category}
                  </Badge>
                  <RiskBadge level={agentData.riskLevel} />
                  <span className="inline-flex items-center gap-1 text-xs text-agentfi-text-muted">
                    <Bot className="size-3" />
                    {agentData.model}
                  </span>
                </div>

                {/* Name */}
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold gradient-text leading-tight">
                  {agentData.name}
                </h1>

                {/* Tagline */}
                <p className="text-lg sm:text-xl text-agentfi-text-secondary font-medium">
                  {agentData.tagline}
                </p>

                {/* Rating row */}
                <div className="flex items-center gap-3 flex-wrap">
                  <StarRating rating={agentData.rating} size="lg" />
                  <span className="text-lg font-semibold text-agentfi-text">{agentData.rating}</span>
                  <span className="text-sm text-agentfi-text-muted">({agentData.reviewCount} reviews)</span>
                  <Separator orientation="vertical" className="h-4 bg-agentfi-border hidden sm:block" />
                  <span className="text-sm text-agentfi-text-muted">{agentData.totalUses.toLocaleString()} uses</span>
                </div>

                {/* Description */}
                <p className="text-sm text-agentfi-text-secondary leading-relaxed max-w-2xl">
                  {agentData.description}
                </p>

                {/* Tags */}
                <div className="flex items-center gap-2 flex-wrap">
                  {agentData.tags.map((tag) => (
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
                    <span className="text-4xl font-bold text-agentfi-text">{agentData.pricePerUse}</span>
                    <span className="text-sm text-agentfi-text-muted">SOL</span>
                  </div>
                  <p className="text-xs text-agentfi-text-muted mt-1">
                    &asymp; ${(agentData.pricePerUse * 125).toFixed(2)} USD
                  </p>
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
                  onClick={() => setCurrentView('playground')}
                >
                  <Bot className="size-4 mr-2" />
                  Try in Playground
                </Button>

                <Separator className="bg-agentfi-border mb-5" />

                {/* Quick stats */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-agentfi-text-muted">Schedule</span>
                    <span className="text-agentfi-text-secondary font-medium">{agentData.schedule}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-agentfi-text-muted">AI Model</span>
                    <span className="text-agentfi-text-secondary font-medium">{agentData.model}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-agentfi-text-muted">Uptime</span>
                    <span className="text-emerald-400 font-medium">{agentData.uptime}%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-agentfi-text-muted">Success Rate</span>
                    <span className="text-emerald-400 font-medium">{agentData.successRate.toFixed(1)}%</span>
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
            {stats.map((stat, i) => (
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
              Powerful features designed for serious Solana {agentData.category.toLowerCase()} users
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agentData.longDescription.map((feature, i) => (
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
              {agentData.tools.map((tool) => (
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
                <StarRating rating={agentData.rating} size="lg" />
                <span className="text-lg font-bold text-agentfi-text">{agentData.rating}</span>
                <span className="text-sm text-agentfi-text-muted">
                  Based on {agentData.reviewCount} reviews
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <TrendingUp className="size-3.5" />
                {agentData.rating} average
              </span>
              <span className="text-agentfi-text-muted">|</span>
              <span className="text-agentfi-text-muted">{Math.round((agentData.rating / 5) * 100)}% recommend</span>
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
                  { stars: 5, pct: 72, count: Math.round(agentData.reviewCount * 0.72) },
                  { stars: 4, pct: 20, count: Math.round(agentData.reviewCount * 0.2) },
                  { stars: 3, pct: 5, count: Math.round(agentData.reviewCount * 0.05) },
                  { stars: 2, pct: 2, count: Math.round(agentData.reviewCount * 0.02) },
                  { stars: 1, pct: 1, count: Math.round(agentData.reviewCount * 0.01) },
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
                  <span className="text-lg font-bold text-agentfi-text">{agentData.reviewCount}</span>
                  <span className="text-[10px] text-agentfi-text-muted">Total Reviews</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-agentfi-bg border border-agentfi-border">
                  <ThumbsUp className="size-4 text-emerald-400 mb-1.5" />
                  <span className="text-lg font-bold text-agentfi-text">{Math.round((agentData.rating / 5) * 100)}%</span>
                  <span className="text-[10px] text-agentfi-text-muted">Recommend</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-agentfi-bg border border-agentfi-border">
                  <Users className="size-4 text-sky-400 mb-1.5" />
                  <span className="text-lg font-bold text-agentfi-text">{Math.floor(agentData.reviewCount * 0.54)}</span>
                  <span className="text-[10px] text-agentfi-text-muted">Verified Users</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-agentfi-bg border border-agentfi-border">
                  <BarChart3 className="size-4 text-purple-400 mb-1.5" />
                  <span className="text-lg font-bold text-agentfi-text">{agentData.rating}</span>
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
          {agentData.reviews.length > 4 && (
            <div className="flex justify-center mt-8">
              {!showAllReviews ? (
                <button
                  onClick={() => setShowAllReviews(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-agentfi-text-secondary hover:text-agentfi-text border border-agentfi-border hover:border-agentfi-purple/30 transition-all"
                >
                  Show all reviews ({agentData.reviews.length - 4} more)
                  <ChevronDown className="size-4" />
                </button>
              ) : (
                <button
                  onClick={() => setShowAllReviews(false)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-agentfi-text-secondary hover:text-agentfi-text border border-agentfi-border hover:border-agentfi-purple/30 transition-all"
                >
                  Show less
                </button>
              )}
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
                    {agentData.creator.name.split(' ').map(w => w[0]).join('')}
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-semibold text-agentfi-text">
                    {agentData.creator.name}
                  </h3>
                  {agentData.creator.verified && <BadgeCheck className="size-5 text-sky-400" />}
                  <Badge className="bg-sky-400/10 text-sky-400 border-sky-400/20 text-[10px] font-medium">
                    Verified Creator
                  </Badge>
                </div>
                <p className="text-sm text-agentfi-text-muted mt-1 font-mono">
                  {agentData.creator.wallet.slice(0, 6)}...{agentData.creator.wallet.slice(-4)}
                </p>
                <div className="flex items-center gap-4 mt-3 text-sm">
                  <span className="text-agentfi-text-secondary">
                    <span className="font-semibold text-agentfi-text">{agentData.creator.agentsCreated}</span> agents
                  </span>
                  <span className="text-agentfi-text-muted">&middot;</span>
                  <span className="text-agentfi-text-secondary">
                    <span className="font-semibold text-agentfi-text">{agentData.creator.totalRating}</span> avg rating
                  </span>
                  <span className="text-agentfi-text-muted">&middot;</span>
                  <span className="text-agentfi-text-secondary">
                    Since <span className="text-agentfi-text">{agentData.createdAt}</span>
                  </span>
                </div>
              </div>

              {/* View all agents */}
              <Button
                variant="outline"
                className="border-agentfi-border text-agentfi-text-secondary hover:text-agentfi-text hover:bg-agentfi-card h-9 text-xs font-medium rounded-lg shrink-0"
                onClick={() => setCurrentView('marketplace')}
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
              Ready to use {agentData.name}?
            </h2>
            <p className="text-sm text-agentfi-text-secondary max-w-md">
              Start using this agent in seconds. No setup required — just connect your wallet and go.
            </p>
            <div className="flex items-center gap-3">
              <Button className="bg-white text-zinc-900 hover:bg-zinc-200 h-12 px-8 text-sm font-semibold rounded-xl">
                <Zap className="size-4 mr-2" />
                Use Agent Now
              </Button>
              <Button
                variant="outline"
                className="border-agentfi-border text-agentfi-text-secondary hover:text-agentfi-text hover:bg-agentfi-card h-12 px-6 text-sm font-medium rounded-xl"
                onClick={() => setCurrentView('docs')}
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
