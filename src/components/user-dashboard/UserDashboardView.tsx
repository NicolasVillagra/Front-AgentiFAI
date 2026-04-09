'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  KeyRound,
  CreditCard,
  Settings,
  Menu,
  BarChart3,
  UserCircle,
  ArrowRightLeft,
  Shield,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { AccountOverview } from './AccountOverview';
import { ApiKeysContent } from '@/components/api-keys/ApiKeysView';
import { BillingContent } from '@/components/billing/BillingView';
import { SettingsContent } from './SettingsContent';
import { AnalyticsContent } from '@/components/analytics/AnalyticsView';
import { ProfileContent } from '@/components/profile/ProfileContent';
import { TransactionsContent } from '@/components/transactions/TransactionsView';
import { EscrowContent } from '@/components/escrow/EscrowView';

// -----------------------------------------------------------
// Tab definitions
// -----------------------------------------------------------
type TabId = 'overview' | 'profile' | 'analytics' | 'transactions' | 'escrow' | 'api-keys' | 'billing' | 'settings';

interface TabDef {
  id: TabId;
  label: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}

const tabs: TabDef[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: <LayoutDashboard className="h-4 w-4" />,
    title: 'Account Overview',
    description: 'View your account summary and activity.',
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: <UserCircle className="h-4 w-4" />,
    title: 'Profile',
    description: 'Your wallet, stats, and recent activity.',
  },
    {
    id: 'analytics',
    label: 'Analytics',
    icon: <BarChart3 className="h-4 w-4" />,
    title: 'Analytics & Usage',
    description: 'Monitor agent execution metrics, usage, and costs.',
  },
  {
    id: 'transactions',
    label: 'Transactions',
    icon: <ArrowRightLeft className="h-4 w-4" />,
    title: 'Transactions',
    description: 'On-chain transaction history with blockchain verification.',
  },
  {
    id: 'escrow',
    label: 'Escrow',
    icon: <Shield className="h-4 w-4" />,
    title: 'Escrow',
    description: 'Manage smart escrow contracts and locked agent funds.',
  },
  {
    id: 'api-keys',
    label: 'API Keys',
    icon: <KeyRound className="h-4 w-4" />,
    title: 'API Keys',
    description: 'Manage your API keys and access tokens.',
  },
  {
    id: 'billing',
    label: 'Billing',
    icon: <CreditCard className="h-4 w-4" />,
    title: 'Billing & Usage',
    description: 'Track your spending, credits, and usage statistics.',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings className="h-4 w-4" />,
    title: 'Settings',
    description: 'Manage your account preferences and notifications.',
  },
];

const titleMap: Record<TabId, string> = {
  overview: 'Account Overview',
  profile: 'Profile',
  analytics: 'Analytics & Usage',
  transactions: 'Transactions',
  escrow: 'Escrow',
  'api-keys': 'API Keys',
  billing: 'Billing & Usage',
  settings: 'Settings',
};

const descriptionMap: Record<TabId, string> = {
  overview: 'View your account summary and activity.',
  profile: 'Your wallet, stats, and recent activity.',
  analytics: 'Monitor agent execution metrics, usage, and costs.',
  transactions: 'On-chain transaction history with blockchain verification.',
  escrow: 'Manage smart escrow contracts and locked agent funds.',
  'api-keys': 'Manage your API keys and access tokens.',
  billing: 'Track your spending, credits, and usage statistics.',
  settings: 'Manage your account preferences and notifications.',
};

// -----------------------------------------------------------
// Sidebar navigation item
// -----------------------------------------------------------
function SidebarItem({
  tab,
  active,
  onClick,
}: {
  tab: TabDef;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center gap-3 w-full rounded-lg px-3 py-2 text-sm font-medium transition-colors text-left ${
        active
          ? 'text-agentfi-text'
          : 'text-agentfi-text-secondary hover:text-agentfi-text hover:bg-agentfi-border/50'
      }`}
    >
      {active && (
        <motion.div
          layoutId="sidebar-active"
          className="absolute inset-0 rounded-lg bg-agentfi-border/50"
          transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
        />
      )}
      <span className="relative z-10 flex items-center gap-3">
        {tab.icon}
        {tab.label}
      </span>
    </button>
  );
}

// -----------------------------------------------------------
// Mobile sheet sidebar
// -----------------------------------------------------------
function MobileSidebar({
  active,
  onTabChange,
}: {
  active: TabId;
  onTabChange: (id: TabId) => void;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button className="md:hidden p-2 rounded-lg hover:bg-agentfi-border/50 text-agentfi-text-secondary hover:text-agentfi-text transition-colors">
          <Menu className="h-5 w-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 bg-agentfi-bg border-agentfi-border p-0">
        <SheetHeader className="px-6 pt-6 pb-2">
          <SheetTitle className="text-agentfi-text text-lg font-semibold">
            Settings
          </SheetTitle>
        </SheetHeader>
        <Separator className="bg-agentfi-border" />
        <nav className="flex flex-col gap-1 p-4">
          {tabs.map((tab) => (
            <SidebarItem
              key={tab.id}
              tab={tab}
              active={active === tab.id}
              onClick={() => onTabChange(tab.id)}
            />
          ))}
        </nav>
        <div className="absolute bottom-6 left-6 right-6">
          <Separator className="bg-agentfi-border mb-4" />
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-medium text-agentfi-text">
              AJ
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-agentfi-text truncate">
                Alex Johnson
              </p>
              <p className="text-xs text-agentfi-text-muted truncate">
                alex@agentfi.dev
              </p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// -----------------------------------------------------------
// Content renderer
// -----------------------------------------------------------
function TabContent({ activeTab }: { activeTab: TabId }) {
  switch (activeTab) {
    case 'overview':
      return <AccountOverview />;
    case 'profile':
      return <ProfileContent />;
    case 'analytics':
      return <AnalyticsContent />;
    case 'transactions':
      return <TransactionsContent />;
    case 'escrow':
      return <EscrowContent />;
    case 'api-keys':
      return <ApiKeysContent />;
    case 'billing':
      return <BillingContent />;
    case 'settings':
      return <SettingsContent />;
  }
}

// -----------------------------------------------------------
// Main component
// -----------------------------------------------------------
export function UserDashboardView() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-56 flex-col border-r border-agentfi-border bg-agentfi-bg-shrink-0">
        <nav className="flex flex-col gap-1 p-4 flex-1">
          {tabs.map((tab) => (
            <SidebarItem
              key={tab.id}
              tab={tab}
              active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            />
          ))}
        </nav>

        {/* User chip at bottom */}
        <div className="p-4 border-t border-agentfi-border">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-medium text-agentfi-text shrink-0">
              AJ
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-agentfi-text truncate">
                Alex Johnson
              </p>
              <p className="text-xs text-agentfi-text-muted truncate">
                alex@agentfi.dev
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile sidebar trigger */}
      <div className="md:hidden fixed top-20 left-4 z-40">
        <MobileSidebar active={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Main content area */}
      <main className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {/* Tab header */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mb-8"
            >
              <h1 className="text-2xl font-semibold text-agentfi-text">
                {titleMap[activeTab]}
              </h1>
              <p className="mt-1 text-sm text-agentfi-text-secondary">
                {descriptionMap[activeTab]}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Tab content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <TabContent activeTab={activeTab} />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default UserDashboardView;
