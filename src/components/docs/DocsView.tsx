'use client';

import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ArrowUp, Bot, ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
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
import { cn } from '@/lib/utils';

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

const pageDescriptions: Record<DocPageId, string> = {
  overview: 'Learn about the AgentFi platform and architecture.',
  quickstart: 'Build your first agent in under 5 minutes.',
  'api-reference': 'Complete REST API reference for all endpoints.',
  authentication: 'API keys, wallet auth, and security best practices.',
  'tools-reference': 'Built-in tools and custom tool integration.',
  configuration: 'Agent options, risk levels, and scheduling.',
  sdks: 'JavaScript, TypeScript, and Python SDK guides.',
};

const pageOrder: DocPageId[] = [
  'overview',
  'quickstart',
  'api-reference',
  'authentication',
  'tools-reference',
  'configuration',
  'sdks',
];

// -----------------------------------------------------------
// Right sidebar — On This Page TOC
// -----------------------------------------------------------
function TableOfContents({ activePage }: { activePage: DocPageId }) {
  // Headings extracted from page content (defined per page)
  const sections: Record<DocPageId, string[]> = {
    overview: ['Architecture', 'Key Concepts', 'Platform Features'],
    quickstart: ['Prerequisites', 'Install the SDK', 'Initialize the Client', 'Create Your Agent', 'Monitor & Chat', 'Using Python', 'Using cURL'],
    'api-reference': ['Endpoints'],
    authentication: ['API Key Auth', 'Wallet Auth', 'Security'],
    'tools-reference': ['Built-in Tools', 'Custom Tools'],
    configuration: ['Agent Options', 'Risk Levels', 'Scheduling', 'Env Variables'],
    sdks: ['JavaScript SDK', 'React Hooks', 'Python SDK'],
  };

  const headings = sections[activePage] || [];

  if (headings.length === 0) return null;

  return (
    <nav className="hidden xl:block w-48 shrink-0">
      <div className="sticky top-20">
        <p className="text-[11px] font-medium uppercase tracking-wider text-agentfi-text-muted mb-3">
          On this page
        </p>
        <ul className="space-y-1.5 border-l border-agentfi-border pl-3">
          {headings.map((heading) => (
            <li key={heading}>
              <a
                href={`#${heading.toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and')}`}
                className="text-xs text-agentfi-text-muted hover:text-agentfi-text transition-colors leading-relaxed block"
              >
                {heading}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

// -----------------------------------------------------------
// Prev / Next navigation
// -----------------------------------------------------------
function PrevNextNav({ activePage, onSelectPage }: { activePage: DocPageId; onSelectPage: (id: DocPageId) => void }) {
  const currentIndex = pageOrder.indexOf(activePage);
  const prev = currentIndex > 0 ? pageOrder[currentIndex - 1] : null;
  const next = currentIndex < pageOrder.length - 1 ? pageOrder[currentIndex + 1] : null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-8 mt-12 border-t border-agentfi-border">
      {prev ? (
        <button
          onClick={() => onSelectPage(prev)}
          className="group flex items-start gap-3 p-4 rounded-xl border border-agentfi-border hover:border-zinc-500 transition-colors text-left"
        >
          <ArrowLeft className="size-4 text-agentfi-text-muted group-hover:text-agentfi-text transition-colors mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] text-agentfi-text-muted mb-0.5">Previous</p>
            <p className="text-sm font-medium text-agentfi-text group-hover:text-white transition-colors truncate">
              {pageLabels[prev]}
            </p>
          </div>
        </button>
      ) : (
        <div />
      )}
      {next && (
        <button
          onClick={() => onSelectPage(next)}
          className="group flex items-start gap-3 p-4 rounded-xl border border-agentfi-border hover:border-zinc-500 transition-colors text-left sm:text-right sm:flex-row-reverse"
        >
          <ArrowRight className="size-4 text-agentfi-text-muted group-hover:text-agentfi-text transition-colors mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] text-agentfi-text-muted mb-0.5">Next</p>
            <p className="text-sm font-medium text-agentfi-text group-hover:text-white transition-colors truncate">
              {pageLabels[next]}
            </p>
          </div>
        </button>
      )}
    </div>
  );
}

// -----------------------------------------------------------
// Page content renderer
// -----------------------------------------------------------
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
// Content transition variants
// -----------------------------------------------------------
const contentVariants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.15 } },
};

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

  const breadcrumbItems = useMemo(() => [
    { label: 'Docs', onClick: () => handleSelectPage('overview') },
    { label: pageLabels[activePage] },
  ], [activePage]);

  return (
    <div className="min-h-screen flex flex-col bg-agentfi-bg">
      {/* ── Fixed top bar ── */}
      <header className="sticky top-0 z-40 border-b border-agentfi-border bg-agentfi-bg/80 backdrop-blur-xl">
        <div className="flex items-center justify-between h-14 px-4 lg:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex items-center justify-center h-8 w-8 rounded-lg hover:bg-agentfi-card transition-colors"
            >
              <Menu className="h-4 w-4 text-agentfi-text-secondary" />
            </button>

            {/* Logo + breadcrumbs */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setCurrentView('landing'); }}
                className="hidden sm:flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <div className="flex items-center justify-center size-6 rounded-md bg-white">
                  <Bot className="size-3.5 text-zinc-900" />
                </div>
                <span className="text-sm font-semibold text-agentfi-text">AgentFi</span>
              </button>
              <ChevronRight className="hidden sm:block size-3 text-agentfi-text-muted" />
              <DocsBreadcrumbs items={breadcrumbItems} />
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <DocsSearch onSelectPage={handleSelectPage} />
          </div>
        </div>
      </header>

      {/* ── Main content area ── */}
      <div className="flex flex-1">
        {/* Desktop sidebar */}
        <div className="hidden lg:block w-60 shrink-0">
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

        {/* Content + TOC */}
        <main className="flex-1 min-w-0">
          <div className="flex max-w-6xl mx-auto">
            {/* Article */}
            <article className="flex-1 min-w-0 px-5 sm:px-8 py-8 lg:py-10">
              {/* Page header */}
              <motion.div
                key={`header-${activePage}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="mb-10"
              >
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-agentfi-text">
                  {pageLabels[activePage]}
                </h1>
                <p className="text-base text-agentfi-text-secondary leading-relaxed mt-3 max-w-2xl">
                  {pageDescriptions[activePage]}
                </p>
              </motion.div>

              {/* Page body */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePage}
                  variants={contentVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <PageContent pageId={activePage} />
                </motion.div>
              </AnimatePresence>

              {/* Prev / Next */}
              <PrevNextNav activePage={activePage} onSelectPage={handleSelectPage} />
            </article>

            {/* Right sidebar TOC */}
            <TableOfContents activePage={activePage} />
          </div>

          {/* Footer */}
          <footer className="border-t border-agentfi-border mt-16">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                onClick={() => setCurrentView('landing')}
                className="flex items-center gap-2 text-sm text-agentfi-text-muted hover:text-agentfi-text transition-colors"
              >
                <ArrowLeft className="size-3.5" />
                Back to AgentFi
              </button>

              <div className="flex items-center gap-4 text-xs text-agentfi-text-muted">
                <span>&copy; 2025 AgentFi</span>
                <span className="text-agentfi-border">·</span>
                <button onClick={scrollToTop} className="hover:text-agentfi-text transition-colors">
                  Back to top
                </button>
                <span className="text-agentfi-border">·</span>
                <span>Support</span>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
