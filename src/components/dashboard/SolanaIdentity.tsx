'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Bot,
  Send,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { Agent } from '@/types';
import { formatAddress, formatSOLValue } from '@/lib/utils';

interface SolanaIdentityProps {
  agent: Agent;
}

export default function SolanaIdentity({ agent }: SolanaIdentityProps) {
  const [balance, setBalance] = useState(2.5);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const [copiedNft, setCopiedNft] = useState<string | null>(null);
  const [fundOpen, setFundOpen] = useState(false);
  const [fundAmount, setFundAmount] = useState('');
  const [funding, setFunding] = useState(false);
  const [fundSuccess, setFundSuccess] = useState(false);

  const handleCopy = async (text: string, type: 'address' | 'nft') => {
    await navigator.clipboard.writeText(text);
    if (type === 'address') {
      setCopiedAddress(text);
      setTimeout(() => setCopiedAddress(null), 2000);
    } else {
      setCopiedNft(text);
      setTimeout(() => setCopiedNft(null), 2000);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setBalance(2.5 + Math.random() * 0.001 - 0.0005);
      setRefreshing(false);
    }, 1200);
  };

  const handleFund = () => {
    if (!fundAmount || parseFloat(fundAmount) <= 0) return;
    setFunding(true);
    setTimeout(() => {
      setBalance((prev) => prev + parseFloat(fundAmount));
      setFunding(false);
      setFundSuccess(true);
      setTimeout(() => {
        setFundSuccess(false);
        setFundAmount('');
        setFundOpen(false);
      }, 1500);
    }, 1500);
  };

  const explorerUrl = (address: string) =>
    `https://explorer.solana.com/address/${address}?cluster=devnet`;

  return (
    <motion.div
      className="glass-card p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' }}
    >
      {/* Title */}
      <div className="flex items-center gap-2 mb-6">
        <Wallet className="size-5 text-agentfi-purple" />
        <h2 className="text-lg font-semibold text-agentfi-text">
          Solana Identity
        </h2>
      </div>

      {/* Placeholder NFT Image */}
      <div className="flex justify-center mb-5">
        <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-purple-600/40 via-cyan-600/30 to-purple-800/40 flex items-center justify-center border border-agentfi-border">
          <Bot className="size-10 text-agentfi-purple/80" />
        </div>
      </div>

      {/* Wallet Address */}
      <div className="space-y-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-agentfi-text-muted uppercase tracking-wider">
            Wallet Address
          </span>
          <div className="flex items-center gap-2">
            <code className="text-sm text-agentfi-text font-mono bg-agentfi-bg px-3 py-1.5 rounded-lg flex-1 truncate">
              {agent.solanaPublicKey}
            </code>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-agentfi-text-muted hover:text-agentfi-text"
              onClick={() => handleCopy(agent.solanaPublicKey, 'address')}
            >
              {copiedAddress === agent.solanaPublicKey ? (
                <Check className="size-3.5 text-emerald-400" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </Button>
            <a
              href={explorerUrl(agent.solanaPublicKey)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-agentfi-text-muted hover:text-agentfi-cyan"
              >
                <ExternalLink className="size-3.5" />
              </Button>
            </a>
          </div>
        </div>

        {/* Balance */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-agentfi-text-muted uppercase tracking-wider">
              Balance
            </span>
            <span className="text-sm font-semibold text-agentfi-text">
              {formatSOLValue(balance)}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-agentfi-text-muted hover:text-agentfi-text"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              className={`size-3.5 ${refreshing ? 'animate-spin' : ''}`}
            />
          </Button>
        </div>

        {/* Identity NFT */}
        <div className="flex flex-col gap-1">
          <span className="text-xs text-agentfi-text-muted uppercase tracking-wider">
            Identity NFT
          </span>
          {agent.nftMintAddress ? (
            <div className="flex items-center gap-2">
              <code className="text-sm text-agentfi-text font-mono bg-agentfi-bg px-3 py-1.5 rounded-lg flex-1 truncate">
                {agent.nftMintAddress}
              </code>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-agentfi-text-muted hover:text-agentfi-text"
                onClick={() => handleCopy(agent.nftMintAddress!, 'nft')}
              >
                {copiedNft === agent.nftMintAddress ? (
                  <Check className="size-3.5 text-emerald-400" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </Button>
              <a
                href={explorerUrl(agent.nftMintAddress)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-agentfi-text-muted hover:text-agentfi-cyan"
                >
                  <ExternalLink className="size-3.5" />
                </Button>
              </a>
            </div>
          ) : (
            <span className="text-sm text-agentfi-text-muted italic">
              Not minted
            </span>
          )}
        </div>
      </div>

      {/* Fund Agent Button */}
      <Dialog open={fundOpen} onOpenChange={setFundOpen}>
        <DialogTrigger asChild>
          <Button
            className="w-full mt-5 gap-2 bg-agentfi-purple hover:bg-agentfi-purple/90 text-white"
          >
            <Send className="size-4" />
            Fund Agent
          </Button>
        </DialogTrigger>
        <DialogContent className="glass-card border-agentfi-border">
          <DialogHeader>
            <DialogTitle className="text-agentfi-text">Fund Agent</DialogTitle>
            <DialogDescription className="text-agentfi-text-secondary">
              Send SOL to this agent&apos;s wallet to fund its operations.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-agentfi-text-muted">
                SOL Amount
              </label>
              <Input
                type="number"
                step="0.0001"
                min="0"
                placeholder="0.1000"
                value={fundAmount}
                onChange={(e) => setFundAmount(e.target.value)}
                className="bg-agentfi-bg border-agentfi-border text-agentfi-text"
              />
            </div>
            {fundSuccess && (
              <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-emerald-400"
              >
                SOL sent successfully!
              </motion.p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setFundOpen(false)}
              className="text-agentfi-text-secondary"
            >
              Cancel
            </Button>
            <Button
              onClick={handleFund}
              disabled={funding || !fundAmount || parseFloat(fundAmount) <= 0}
              className="bg-agentfi-purple hover:bg-agentfi-purple/90 text-white"
            >
              {funding ? (
                <>
                  <RefreshCw className="size-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="size-4" />
                  Send SOL
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
