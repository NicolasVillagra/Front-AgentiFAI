'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAgentStore } from '@/store/agentStore';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/landing/Hero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Features } from '@/components/landing/Features';
import { LiveDemo } from '@/components/landing/LiveDemo';
import { PromptInput } from '@/components/create/PromptInput';
import { DashboardView } from '@/components/dashboard/DashboardView';
import MarketplaceView from '@/components/marketplace/MarketplaceView';
import MyAgentsView from '@/components/marketplace/MyAgentsView';
import { DocsView } from '@/components/docs/DocsView';
import { UserDashboardView } from '@/components/user-dashboard/UserDashboardView';
import EscrowView from '@/components/escrow/EscrowView';
import { ExecutionDetailView } from '@/components/execution-detail/ExecutionDetailView';
import { PlaygroundView } from '@/components/playground/PlaygroundView';
import TransactionsView from '@/components/transactions/TransactionsView';

// -----------------------------------------------------------
// Landing Page
// -----------------------------------------------------------
function LandingPage() {
  return (
    <div className="relative">
      <Hero />
      <HowItWorks />
      <Features />
      <LiveDemo />
    </div>
  );
}

// -----------------------------------------------------------
// Page transition variants
// -----------------------------------------------------------
const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.15 } },
};

// -----------------------------------------------------------
// Main App
// -----------------------------------------------------------
export default function Home() {
  const { currentView } = useAgentStore();

  // Scroll to top when view changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView]);

  const isDocs = currentView === 'docs';
  const isPlayground = currentView === 'playground';
  const hideChrome = isDocs || isPlayground;

  return (
    <div className="min-h-screen flex flex-col bg-agentfi-bg">
      {!hideChrome && <Navbar />}

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className={currentView === 'landing' ? 'grid-pattern' : ''}
          >
            {currentView === 'landing' && <LandingPage />}
            {currentView === 'create' && <CreatePage />}
            {currentView === 'dashboard' && <DashboardPage />}
            {currentView === 'marketplace' && <MarketplacePage />}
            {currentView === 'my-agents' && <MyAgentsPage />}
            {currentView === 'docs' && <DocsPage />}
            {currentView === 'settings' && <SettingsPage />}
            {currentView === 'escrow' && <EscrowPage />}
            {currentView === 'execution-detail' && <ExecutionDetailPage />}
            {currentView === 'playground' && <PlaygroundPage />}
            {currentView === 'transactions' && <TransactionsPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      {!hideChrome && <Footer />}
    </div>
  );
}

// -----------------------------------------------------------
// Create Agent Page
// -----------------------------------------------------------
function CreatePage() {
  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-6xl mx-auto">
        <PromptInput />
      </div>
    </div>
  );
}

// -----------------------------------------------------------
// View Wrappers
// -----------------------------------------------------------
function DashboardPage() {
  const { selectedAgentId, setCurrentView } = useAgentStore();

  if (!selectedAgentId) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="glass-card p-8 text-center max-w-md">
          <p className="text-agentfi-text-secondary mb-4">No agent selected.</p>
          <button
            onClick={() => setCurrentView('my-agents')}
            className="px-4 py-2 rounded-xl bg-white text-zinc-900 text-sm font-medium hover:bg-zinc-200 transition-colors"
          >
            Go to My Agents
          </button>
        </div>
      </div>
    );
  }

  return <DashboardView agentId={selectedAgentId} />;
}

function MarketplacePage() {
  return (
    <div className="min-h-screen pt-24">
      <MarketplaceView />
    </div>
  );
}

function MyAgentsPage() {
  return (
    <div className="min-h-screen pt-24">
      <MyAgentsView />
    </div>
  );
}

function DocsPage() {
  return <DocsView />;
}

function SettingsPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] pt-24">
      <UserDashboardView />
    </div>
  );
}

function EscrowPage() {
  return <EscrowView />;
}

function ExecutionDetailPage() {
  return <ExecutionDetailView />;
}

function PlaygroundPage() {
  return <PlaygroundView />;
}

function TransactionsPage() {
  return (
    <div className="min-h-screen pt-24">
      <TransactionsView />
    </div>
  );
}
