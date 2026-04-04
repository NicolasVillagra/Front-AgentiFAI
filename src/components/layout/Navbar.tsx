'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot, Menu, Zap } from 'lucide-react';
import { useAgentStore } from '@/store/agentStore';
import { WalletButton } from '@/components/shared/WalletButton';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

export function Navbar() {
  const { currentView, setCurrentView } = useAgentStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Marketplace', view: 'marketplace' as const },
    { label: 'My Agents', view: 'my-agents' as const },
  ];

  const handleNavClick = (view: 'marketplace' | 'my-agents') => {
    setCurrentView(view);
    setMobileOpen(false);
  };

  const handleCreateClick = () => {
    setCurrentView('create');
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-agentfi-bg/80 backdrop-blur-xl border-b border-agentfi-border'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => setCurrentView('landing')}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <Bot className="size-6 text-agentfi-purple" />
          <span className="gradient-text text-xl font-bold">AgentFi</span>
        </button>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <button
              key={link.view}
              onClick={() => handleNavClick(link.view)}
              className={`text-sm font-medium transition-colors ${
                currentView === link.view
                  ? 'text-white'
                  : 'text-agentfi-text-secondary hover:text-white'
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Create Agent Button (desktop) */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleCreateClick}
            className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-white text-sm bg-gradient-to-r from-agentfi-purple to-agentfi-cyan glow-purple hover:opacity-90 transition-opacity"
          >
            <Zap className="size-4" />
            Create Agent
          </motion.button>

          {/* Wallet */}
          <WalletButton />

          {/* Mobile Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button className="md:hidden text-agentfi-text-secondary hover:text-white transition-colors p-2">
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="bg-agentfi-bg-secondary border-agentfi-border w-72"
            >
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2 text-agentfi-text">
                  <Bot className="size-5 text-agentfi-purple" />
                  <span className="gradient-text">AgentFi</span>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-2 px-4 mt-4">
                {navLinks.map((link) => (
                  <button
                    key={link.view}
                    onClick={() => handleNavClick(link.view)}
                    className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      currentView === link.view
                        ? 'bg-agentfi-purple/10 text-agentfi-purple'
                        : 'text-agentfi-text-secondary hover:text-white hover:bg-agentfi-card'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
                <div className="border-t border-agentfi-border my-2" />
                <button
                  onClick={handleCreateClick}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-white text-sm bg-gradient-to-r from-agentfi-purple to-agentfi-cyan glow-purple"
                >
                  <Zap className="size-4" />
                  Create Agent
                </button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
