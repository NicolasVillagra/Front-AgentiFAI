'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Copy, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { useAgentStore } from '@/store/agentStore';
import { formatAddress, generateMockAddress } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function WalletButton() {
  const {
    walletAddress,
    walletBalance,
    setWalletConnected,
    setWalletDisconnected,
  } = useAgentStore();

  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = () => {
    setIsConnecting(true);
    // Simulate a brief connection delay
    setTimeout(() => {
      const mockAddress = generateMockAddress();
      setWalletConnected(mockAddress, 2.5);
      setIsConnecting(false);
      toast.success('Wallet connected');
    }, 600);
  };

  const handleCopyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress);
      toast.success('Address copied');
    }
  };

  const handleDisconnect = () => {
    setWalletDisconnected();
    toast.success('Wallet disconnected');
  };

  // Disconnected state
  if (!walletAddress) {
    return (
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleConnect}
        disabled={isConnecting}
        className="bg-agentfi-purple text-white rounded-xl px-4 py-2 font-medium hover:bg-purple-500 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Wallet className="size-4" />
        {isConnecting ? 'Connecting...' : 'Connect Wallet'}
      </motion.button>
    );
  }

  // Connected state
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="bg-agentfi-purple/20 border border-agentfi-purple/30 text-white rounded-xl px-4 py-2 font-medium hover:bg-agentfi-purple/30 transition-colors flex items-center gap-2"
        >
          <div className="size-2 rounded-full bg-agentfi-green animate-pulse" />
          <span className="font-mono text-sm">{formatAddress(walletAddress)}</span>
          <span className="text-agentfi-text-secondary text-sm ml-1">
            {walletBalance.toFixed(1)} SOL
          </span>
        </motion.button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="bg-agentfi-card border-agentfi-border text-agentfi-text w-48"
      >
        <DropdownMenuItem onClick={handleCopyAddress} className="cursor-pointer">
          <Copy className="size-4 mr-2" />
          Copy Address
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-agentfi-border" />
        <DropdownMenuItem
          onClick={handleDisconnect}
          variant="destructive"
          className="cursor-pointer"
        >
          <LogOut className="size-4 mr-2" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
