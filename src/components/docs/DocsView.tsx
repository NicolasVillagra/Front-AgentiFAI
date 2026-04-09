'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ArrowUp } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import {
  DocsSidebar,
  type DocPageId,
} from './DocsSidebar';
import { DocsSearch } from './DocsSearch';
import { DocsBreadcrumbs } from './DocsBreadcrumbs';
import { OverviewPage } from './pages/OverviewPage';
import { QuickStartPage } from './pages/QuickStartPage';
import { ApiReferencePage } from './pages/ApiReferencePage';
import { AuthenticationPage } from './pages/AuthenticationPage';
import { ToolsReferencePage } from './pages/ToolsReferencePage';
import { ConfigurationPage } from './pages/ConfigurationPage';
import { SdksPage } from './pages/SdksPage';
import { useAgentStore } from '@/store/agentStore';

// -----------------------------------------------------------
// Page map
// -----------------------------------------------------------
const pageLabels: Record<DocPageId, string> = {
  overview: 'Overview',
  quickstart: 'Quick Start',
  'api-reference': 'API Reference',
  authentication: 'Authentication',
  'tools-reference': 'Tools Reference',
  configuration: 'Configuration',
  sdks: 'SDKs',
};

function PageContent({ pageId }: { pageId: DocPageId }) {
  switch (pageId) {
    case 'overview':
      return <OverviewPage />;
    case 'quickstart':
      return <QuickStartPage />;
    case 'api-reference':
      return <ApiReferencePage />;
    case 'authentication':
      return <AuthenticationPage />;
    case 'tools-reference':
      return <ToolsReferencePage />;
    case 'configuration':
      return <ConfigurationPage />;
    case 'sdks':
      return <SdksPage />;
  }
}

// -----------------------------------------------------------
// DocsView — Main layout
// -----------------------------------------------------------
export function DocsView() {
  const [activePage, setActivePage] = useState<DocPageId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { setCurrentView } = useAgentStore();

  const handleSelectPage = (pageId: DocPageId) => {
    setActivePage(pageId);
    setSidebarOpen(false);
    window.scrollTo({ top: 0 });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const breadcrumbItems = [
    { label: 'Docs', onClick: () => handleSelectPage('overview') },
    { label: pageLabels[activePage] },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-agentfi-bg">
      {/* Fixed top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between h-14 px-4 border-b border-agentfi-border bg-agentfi-bg/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {/* Mobile hamburger */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden flex items-center justify-center h-8 w-8 rounded-lg hover:bg-agentfi-card transition-colors"
          >
            <Menu className="h-4 w-4 text-agentfi-text-secondary" />
          </button>

          <DocsBreadcrumbs items={breadcrumbItems} />
        </div>

        <DocsSearch onSelectPage={handleSelectPage} />
      </header>

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop sidebar */}
        <div className="hidden lg:block w-64 shrink-0">
          <DocsSidebar
            activePage={activePage}
            onSelectPage={handleSelectPage}
          />
        </div>

        {/* Mobile sidebar (Sheet) */}
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" className="w-64 p-0 bg-agentfi-bg-secondary border-agentfi-border">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <DocsSidebar
              activePage={activePage}
              onSelectPage={handleSelectPage}
            />
          </SheetContent>
        </Sheet>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-6 py-8 pb-24">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <PageContent pageId={activePage} />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer */}
          <footer className="border-t border-agentfi-border px-6 py-4">
            <div className="max-w-3xl mx-auto flex items-center justify-between">
              <button
                onClick={() => setCurrentView('landing')}
                className="text-sm text-agentfi-text-muted hover:text-agentfi-text transition-colors"
              >
                &larr; Back to AgentFi
              </button>

              <button
                onClick={scrollToTop}
                className="flex items-center gap-1.5 text-sm text-agentfi-text-muted hover:text-agentfi-text transition-colors"
              >
                Back to top
                <ArrowUp className="h-3.5 w-3.5" />
              </button>

              <a
                href="#"
                className="text-sm text-agentfi-text-muted hover:text-agentfi-text transition-colors"
              >
                Support &rarr;
              </a>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
