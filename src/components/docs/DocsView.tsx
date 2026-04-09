'use client';

import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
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
// Reading progress hook
// -----------------------------------------------------------
function useReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setProgress(Math.min((scrollTop / docHeight) * 100, 100));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return progress;
}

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
    <nav className="hidden xl:block w-52 shrink-0">
      <div className="sticky top-20">
        <p className="text-[11px] font-medium uppercase tracking-wider text-agentfi-text-muted mb-4">
          On this page
        </p>
        <ul className="space-y-1">
          {headings.map((heading) => (
            <li key={heading}>
              <a
                href={`#${heading.toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and')}`}
                className="group flex items-center gap-2 text-xs text-agentfi-text-muted hover:text-agentfi-text transition-all duration-200 leading-relaxed block py-1"
              >
                <span className="size-1 rounded-full bg-agentfi-text-muted/30 group-hover:bg-amber-400/60 transition-colors duration-200" />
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
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-10 mt-16">
      {prev ? (
        <button
          onClick={() => onSelectPage(prev)}
          className="group relative flex items-start gap-4 p-5 rounded-xl border border-agentfi-border hover:border-zinc-500/80 transition-all duration-300 text-left bg-agentfi-card/30 hover:bg-agentfi-card/60 overflow-hidden"
        >
          {/* Subtle gradient shimmer on hover */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-amber-500/[0.03] via-transparent to-transparent" />
          <div className="relative z-10 flex items-start gap-4 w-full">
            <div className="flex items-center justify-center size-8 rounded-lg border border-agentfi-border group-hover:border-zinc-500 group-hover:bg-zinc-800 transition-all duration-300 shrink-0 mt-0.5">
              <ArrowLeft className="size-3.5 text-agentfi-text-muted group-hover:text-agentfi-text transition-colors duration-300" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-agentfi-text-muted group-hover:text-agentfi-text-secondary transition-colors duration-300 mb-1 uppercase tracking-wider">Previous</p>
              <p className="text-sm font-medium text-agentfi-text-secondary group-hover:text-white transition-colors duration-300 truncate">
                {pageLabels[prev]}
              </p>
            </div>
          </div>
        </button>
      ) : (
        <div />
      )}
      {next && (
        <button
          onClick={() => onSelectPage(next)}
          className="group relative flex items-start gap-4 p-5 rounded-xl border border-agentfi-border hover:border-zinc-500/80 transition-all duration-300 text-left sm:text-right sm:flex-row-reverse bg-agentfi-card/30 hover:bg-agentfi-card/60 overflow-hidden"
        >
          {/* Subtle gradient shimmer on hover */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-l from-emerald-500/[0.03] via-transparent to-transparent" />
          <div className="relative z-10 flex items-start gap-4 w-full sm:flex-row-reverse">
            <div className="flex items-center justify-center size-8 rounded-lg border border-agentfi-border group-hover:border-zinc-500 group-hover:bg-zinc-800 transition-all duration-300 shrink-0 mt-0.5">
              <ArrowRight className="size-3.5 text-agentfi-text-muted group-hover:text-agentfi-text transition-colors duration-300" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-agentfi-text-muted group-hover:text-agentfi-text-secondary transition-colors duration-300 mb-1 uppercase tracking-wider">Next</p>
              <p className="text-sm font-medium text-agentfi-text-secondary group-hover:text-white transition-colors duration-300 truncate">
                {pageLabels[next]}
              </p>
            </div>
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
  const progress = useReadingProgress();
  const mainRef = useRef<HTMLDivElement>(null);

  const handleSelectPage = useCallback((pageId: DocPageId) => {
    setActivePage(pageId);
    setSidebarOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const breadcrumbItems = useMemo(() => [
    { label: 'Docs', onClick: () => handleSelectPage('overview') },
    { label: pageLabels[activePage] },
  ], [activePage, handleSelectPage]);

  return (
    <div className="min-h-screen flex flex-col bg-agentfi-bg">
      {/* ── Reading progress bar ── */}
      <div className="fixed top-0 left-0 right-0 z-50 h-[2px]">
        <motion.div
          className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-amber-400"
          style={{ width: `${progress}%` }}
          transition={{ duration: 0.1, ease: 'linear' }}
        />
      </div>

      {/* ── Fixed top bar ── */}
      <header className="sticky top-0 z-40 border-b border-agentfi-border bg-agentfi-bg/80 backdrop-blur-xl">
        {/* Gradient accent line */}
        <div className="h-[2px] bg-gradient-to-r from-amber-400/60 via-emerald-400/40 to-transparent" />
        <div className="flex items-center justify-between h-14 px-4 lg:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex items-center justify-center h-9 w-9 rounded-lg hover:bg-agentfi-card transition-colors"
            >
              <Menu className="h-4 w-4 text-agentfi-text-secondary" />
            </button>

            {/* Logo + breadcrumbs */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setCurrentView('landing'); }}
                className="hidden sm:flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <div className="flex items-center justify-center size-7 rounded-lg bg-white">
                  <Bot className="size-4 text-zinc-900" />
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
        <main ref={mainRef} className="flex-1 min-w-0">
          <div className="flex max-w-6xl mx-auto">
            {/* Article */}
            <article className="flex-1 min-w-0 px-5 sm:px-8 py-8 lg:py-10">
              {/* Page header */}
              <motion.div
                key={`header-${activePage}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="mb-10"
              >
                {/* Decorative accent */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-[3px] w-8 rounded-full bg-gradient-to-r from-amber-400 to-emerald-400" />
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-bold tracking-tight text-agentfi-text leading-[1.15]">
                  {pageLabels[activePage]}
                </h1>
                <p className="text-base text-agentfi-text-secondary leading-relaxed mt-4 max-w-2xl">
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
          <footer className="border-t border-agentfi-border mt-20">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                onClick={() => setCurrentView('landing')}
                className="group flex items-center gap-2.5 text-sm text-agentfi-text-muted hover:text-agentfi-text transition-all duration-200"
              >
                <div className="flex items-center justify-center size-7 rounded-lg border border-agentfi-border group-hover:border-zinc-500 transition-colors duration-200">
                  <ArrowLeft className="size-3.5" />
                </div>
                <span>Back to AgentFi</span>
              </button>

              <div className="flex items-center gap-5 text-xs text-agentfi-text-muted">
                <span className="text-agentfi-text-muted/60">&copy; 2025 AgentFi</span>
                <span className="text-agentfi-border">·</span>
                <button
                  onClick={scrollToTop}
                  className="group flex items-center gap-1.5 hover:text-agentfi-text transition-colors duration-200"
                >
                  <ArrowUp className="size-3 group-hover:-translate-y-0.5 transition-transform duration-200" />
                  Back to top
                </button>
                <span className="text-agentfi-border">·</span>
                <span className="hover:text-agentfi-text transition-colors duration-200 cursor-pointer">Support</span>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
