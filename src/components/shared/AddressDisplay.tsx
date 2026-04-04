'use client';

import { useState } from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { formatAddress } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface AddressDisplayProps {
  address: string;
  showExplorer?: boolean;
  className?: string;
}

export function AddressDisplay({
  address,
  showExplorer = false,
  className,
}: AddressDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      toast.success('Address copied');
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error('Failed to copy address');
    }
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-mono text-sm',
        className
      )}
    >
      <span className="text-agentfi-text">{formatAddress(address)}</span>
      <button
        onClick={handleCopy}
        className="text-agentfi-text-secondary hover:text-agentfi-text transition-colors p-0.5"
        aria-label="Copy address"
      >
        {copied ? (
          <Check className="size-3.5 text-agentfi-green" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </button>
      {showExplorer && (
        <a
          href={`https://explorer.solana.com/address/${address}?cluster=devnet`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-agentfi-text-secondary hover:text-agentfi-cyan transition-colors p-0.5"
          aria-label="View on Solana Explorer"
        >
          <ExternalLink className="size-3.5" />
        </a>
      )}
    </span>
  );
}
