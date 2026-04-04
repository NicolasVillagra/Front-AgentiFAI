// ============================================================
// AgentFi — Utility Helpers
// ============================================================
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind CSS classes with clsx */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Truncate a Solana address for display
 * "7xKp...3mNq" format
 */
export function formatAddress(address: string): string {
  if (!address || address.length < 8) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

/**
 * Format lamports to SOL string
 */
export function formatSOL(lamports: number): string {
  const sol = lamports / 1_000_000_000;
  return `${sol.toFixed(4)} SOL`;
}

/**
 * Format SOL (already in SOL units) for display
 */
export function formatSOLValue(sol: number): string {
  return `${sol.toFixed(sol < 0.01 ? 6 : 4)} SOL`;
}

/**
 * Relative time ago string
 */
export function formatTimeAgo(date: string | Date): string {
  const now = Date.now();
  const then = new Date(date).getTime();
  const diff = Math.max(0, now - then);

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return `${seconds}s ago`;
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

/**
 * Countdown format
 */
export function formatCountdown(seconds: number): string {
  if (seconds <= 0) return 'now';
  if (seconds < 60) return `in ${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes < 60) return `in ${minutes}m ${remainingSeconds}s`;
  const hours = Math.floor(minutes / 60);
  return `in ${hours}h ${minutes % 60}m`;
}

/**
 * Convert cron expression to human-readable string
 */
export function cronToHuman(cron: string): string {
  const parts = cron.trim().split(/\s+/);
  if (parts.length < 6) return cron;

  const [seconds, minutes, hours, dayOfMonth, month, dayOfWeek] = parts;

  // Every N seconds
  if (seconds.startsWith('*/')) {
    const interval = parseInt(seconds.slice(2));
    if (minutes === '*' && hours === '*') {
      return `Every ${interval} second${interval === 1 ? '' : 's'}`;
    }
  }

  // Every minute
  if (seconds === '0' && minutes.startsWith('*/')) {
    const interval = parseInt(minutes.slice(2));
    if (hours === '*') {
      return `Every ${interval} minute${interval === 1 ? '' : 's'}`;
    }
  }

  // Specific time
  if (seconds === '0' && !minutes.includes('/') && !hours.includes('/')) {
    return `Daily at ${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`;
  }

  return cron;
}

/**
 * Get risk level color classes
 */
export function getRiskColor(risk: string): string {
  switch (risk) {
    case 'low':
      return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    case 'medium':
      return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
    case 'high':
      return 'text-red-400 bg-red-400/10 border-red-400/20';
    default:
      return 'text-zinc-400 bg-zinc-400/10 border-zinc-400/20';
  }
}

/**
 * Get status color for agent status
 */
export function getStatusColor(status: string): string {
  switch (status) {
    case 'running':
      return 'text-emerald-400';
    case 'paused':
      return 'text-amber-400';
    case 'creating':
    case 'deploying':
      return 'text-purple-400';
    case 'failed':
      return 'text-red-400';
    default:
      return 'text-zinc-400';
  }
}

/**
 * Get status dot animation class
 */
export function getStatusDotClass(status: string): string {
  switch (status) {
    case 'running':
    case 'creating':
    case 'deploying':
      return 'animate-pulse';
    case 'paused':
      return '';
    case 'failed':
      return '';
    default:
      return '';
  }
}

/**
 * Generate a random Solana-like address (for demo/mock purposes)
 */
export function generateMockAddress(): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 44; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Generate a random ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

/**
 * Generate a random name for an agent
 */
export function generateAgentName(): string {
  const adjectives = ['Swift', 'Nova', 'Cyber', 'Quantum', 'Stellar', 'Neo', 'Hyper', 'Pixel', 'Flux', 'Orbit'];
  const nouns = ['Bot', 'Agent', 'Guard', 'Scout', 'Pulse', 'Wave', 'Node', 'Link', 'Core', 'Mesh'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  return `${adj}${noun}`;
}

/**
 * Format duration in milliseconds to human readable
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60000).toFixed(1)}m`;
}

/**
 * Delay utility
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Truncate text with ellipsis
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '...';
}
