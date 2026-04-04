'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import type { Agent } from '@/types';
import { cronToHuman, formatTimeAgo, formatCountdown, getStatusColor, getStatusDotClass } from '@/lib/utils';
import AgentControls from './AgentControls';

interface AgentHeaderProps {
  agent: Agent;
  onPause: () => void;
  onResume: () => void;
  onDelete: () => void;
}

export default function AgentHeader({
  agent,
  onPause,
  onResume,
  onDelete,
}: AgentHeaderProps) {
  const [now, setNow] = useState(Date.now());
  const [countdown, setCountdown] = useState(30);

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
      setCountdown((prev) => (prev <= 0 ? 30 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const isRunning = agent.status === 'running';

  // Simulate last run time (15 seconds ago initially, resets with countdown)
  const lastRunDate = new Date(now - 15000);

  return (
    <motion.div
      className="glass-card p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        {/* Left side: Agent info */}
        <div className="flex flex-col gap-2">
          {/* Name + Status */}
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-agentfi-text">
              {agent.name}
            </h1>
            <Badge
              className={`${getStatusColor(agent.status)} ${
                getStatusDotClass(agent.status)
              } border bg-opacity-10 px-2.5 py-0.5 text-xs font-medium capitalize`}
              style={{ backgroundColor: 'transparent' }}
            >
              <span
                className={`inline-block size-2 rounded-full mr-1.5 ${
                  agent.status === 'running'
                    ? 'bg-emerald-400'
                    : agent.status === 'paused'
                    ? 'bg-amber-400'
                    : agent.status === 'failed'
                    ? 'bg-red-400'
                    : 'bg-purple-400'
                } ${getStatusDotClass(agent.status)}`}
              />
              {agent.status}
            </Badge>
          </div>

          {/* Schedule */}
          <p className="text-sm text-agentfi-text-secondary">
            {cronToHuman(agent.schedule)}
          </p>

          {/* Last run / Next run */}
          <div className="flex flex-col sm:flex-row gap-1 sm:gap-4 text-sm">
            <span className="text-agentfi-text-muted">
              Last run:{' '}
              <span className="text-agentfi-text-secondary">
                {formatTimeAgo(lastRunDate)}
              </span>
            </span>
            {isRunning && (
              <span className="text-agentfi-text-muted">
                Next run:{' '}
                <span className="text-agentfi-text-secondary">
                  {formatCountdown(countdown)}
                </span>
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-agentfi-text-muted max-w-lg mt-1">
            {agent.description}
          </p>
        </div>

        {/* Right side: Controls */}
        <div className="flex-shrink-0">
          <AgentControls
            status={agent.status}
            onPause={onPause}
            onResume={onResume}
            onDelete={onDelete}
          />
        </div>
      </div>
    </motion.div>
  );
}
