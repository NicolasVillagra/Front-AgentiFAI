'use client';

import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  ArrowUp,
  Bot,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Sun,
  Moon,
  Search,
  Github,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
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
// Page metadata
// -----------------------------------------------------------
const pageLabels: Record<DocPageId, string> = {
  overview: 'Overview',
  quickstart: 'Quick Start',
  'api-reference': 'API Reference',
  authentication: 'Authentication',
  'tools-reference': 'Tools Reference',
  configuration: 'Configuration',
  sdks: 'SDKs & Libraries',
};

const pageDescriptions: Record<DocPageId, string> = {
  overview: 'Learn about the AgentFi platform, architecture, and core concepts.',
  quickstart: 'Build your first autonomous AI agent on Solana in under 5 minutes.',
  'api-reference': 'Complete REST API reference for creating and managing agents.',
  authentication: 'API keys, Solana wallet authentication, and security best practices.',
  'tools-reference': 'Built-in tools and custom tool integration guide.',
  configuration: 'Agent options, risk levels, scheduling, and environment variables.',
  sdks: 'JavaScript, TypeScript, React hooks, and Python SDK guides.',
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
interface TocHeading {
  id: string;
  text: string;
  level: number;
}

function TableOfContents({ activePage }: { activePage: DocPageId }) {
  const headings: Record<DocPageId, TocHeading[]> = {
    overview: [
      { id: 'architecture', text: 'Architecture', level: 2 },
      { id: 'key-concepts', text: 'Key Concepts', level: 2 },
      { id: 'platform-features', text: 'Platform Features', level: 2 },
    ],
    quickstart: [
      { id: 'prerequisites', text: 'Prerequisites', level: 2 },
      { id: 'install-the-sdk', text: 'Install the SDK', level: 2 },
      { id: 'initialize-the-client', text: 'Initialize the Client', level: 2 },
      { id: 'create-your-agent', text: 'Create Your Agent', level: 2 },
      { id: 'monitor-and-chat', text: 'Monitor & Chat', level: 2 },
      { id: 'using-python', text: 'Using Python', level: 2 },
      { id: 'using-curl', text: 'Using cURL', level: 2 },
    ],
    'api-reference': [
      { id: 'endpoints', text: 'Endpoints', level: 2 },
    ],
    authentication: [
      { id: 'api-key-auth', text: 'API Key Auth', level: 2 },
      { id: 'wallet-auth', text: 'Wallet Auth', level: 2 },
      { id: 'sdk-configuration', text: 'SDK Configuration', level: 2 },
      { id: 'security', text: 'Security', level: 2 },
    ],
    'tools-reference': [
      { id: 'built-in-tools', text: 'Built-in Tools', level: 2 },
      { id: 'custom-tools', text: 'Custom Tools', level: 2 },
    ],
    configuration: [
      { id: 'agent-options', text: 'Agent Options', level: 2 },
      { id: 'risk-levels', text: 'Risk Levels', level: 2 },
      { id: 'scheduling', text: 'Scheduling', level: 2 },
      { id: 'env-variables', text: 'Env Variables', level: 2 },
    ],
    sdks: [
      { id: 'javascript-sdk', text: 'JavaScript SDK', level: 2 },
      { id: 'react-hooks', text: 'React Hooks', level: 2 },
      { id: 'python-sdk', text: 'Python SDK', level: 2 },
      { id: 'sdk-features', text: 'Features', level: 2 },
    ],
  };

  const items = headings[activePage] || [];
  const [activeHeading, setActiveHeading] = useState<string>('');

  // Track active heading based on scroll position
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHeading(entry.target.id);
          }
        }
      },
      { rootMargin: '-80px 0px -70% 0px', threshold: 0 }
    );

    const timeout = setTimeout(() => {
      items.forEach((item) => {
        const el = document.getElementById(item.id);
        if (el) observer.observe(el);
      });
    }, 300);

    return () => {
      clearTimeout(timeout);
      observer.disconnect();
    };
  }, [activePage, items]);

  if (items.length === 0) return null;

  return (
    <nav className="hidden xl:block w-52 shrink-0">
      <div className="sticky top-20">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-agentfi-text-muted mb-3 px-2">
          On this page
        </p>
        <ul className="space-y-0.5">
          {items.map((heading) => (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                className={cn(
                  'block text-[13px] py-1 px-2 rounded-md transition-all duration-150 leading-snug',
                  activeHeading === heading.id
                    ? 'text-agentfi-text font-medium bg-white/[0.05]'
                    : 'text-agentfi-text-muted hover:text-agentfi-text-secondary hover:bg-white/[0.03]'
                )}
              >
                {heading.text}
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
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-10 mt-16 border-t border-agentfi-border">
      {prev ? (
        <button
          onClick={() => onSelectPage(prev)}
          className="group flex items-center gap-3 p-4 rounded-xl text-left hover:bg-white/[0.03] transition-all duration-200"
        >
          <div className="flex items-center justify-center size-8 rounded-lg border border-agentfi-border group-hover:border-zinc-600 group-hover:bg-zinc-800/50 transition-all duration-200 shrink-0">
            <ArrowLeft className="size-3.5 text-agentfi-text-muted group-hover:text-agentfi-text transition-colors duration-200" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-agentfi-text-muted uppercase tracking-wider mb-0.5">Previous</p>
            <p className="text-sm font-medium text-agentfi-text-secondary group-hover:text-white transition-colors duration-200 truncate">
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
          className="group flex items-center gap-3 p-4 rounded-xl text-left sm:text-right sm:flex-row-reverse hover:bg-white/[0.03] transition-all duration-200"
        >
          <div className="flex items-center justify-center size-8 rounded-lg border border-agentfi-border group-hover:border-zinc-600 group-hover:bg-zinc-800/50 transition-all duration-200 shrink-0">
            <ArrowRight className="size-3.5 text-agentfi-text-muted group-hover:text-agentfi-text transition-colors duration-200" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-agentfi-text-muted uppercase tracking-wider mb-0.5">Next</p>
            <p className="text-sm font-medium text-agentfi-text-secondary group-hover:text-white transition-colors duration-200 truncate">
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
  animate: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.12 } },
};

// -----------------------------------------------------------
// DocsView — Main layout (Stripe / Mintlify inspired)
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

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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
        <div className="flex items-center justify-between h-14 px-4 lg:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex items-center justify-center h-8 w-8 rounded-lg hover:bg-white/[0.04] transition-colors"
            >
              <Menu className="h-4 w-4 text-agentfi-text-secondary" />
            </button>

            {/* Logo + breadcrumbs */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setCurrentView('landing'); }}
                className="hidden sm:flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <div className="flex items-center justify-center size-6.5 rounded-lg bg-white">
                  <Bot className="size-3.5 text-zinc-900" />
                </div>
                <span className="text-sm font-semibold text-agentfi-text">AgentFi</span>
              </button>
              <ChevronRight className="hidden sm:block size-3 text-agentfi-text-muted/40" />
              <DocsBreadcrumbs items={breadcrumbItems} />
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-1">
            {/* Search */}
            <DocsSearch onSelectPage={handleSelectPage} />

            {/* GitHub */}
            <button
              className="hidden sm:flex items-center justify-center h-8 w-8 rounded-lg text-agentfi-text-muted hover:text-agentfi-text-secondary hover:bg-white/[0.04] transition-colors"
              aria-label="GitHub"
            >
              <Github className="size-4" />
            </button>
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
          <SheetContent side="left" className="w-64 p-0 bg-agentfi-bg border-agentfi-border">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <DocsSidebar
              activePage={activePage}
              onSelectPage={handleSelectPage}
            />
          </SheetContent>
        </Sheet>

        {/* Content + TOC */}
        <main ref={mainRef} className="flex-1 min-w-0">
          <div className="flex max-w-5xl mx-auto">
            {/* Article */}
            <article className="flex-1 min-w-0 px-5 sm:px-8 lg:px-10 py-8 lg:py-10 max-w-3xl">
              {/* Page header */}
              <motion.div
                key={`header-${activePage}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="mb-10"
              >
                <h1 className="text-2xl sm:text-3xl lg:text-[2rem] font-bold tracking-tight text-agentfi-text leading-[1.2]">
                  {pageLabels[activePage]}
                </h1>
                <p className="text-[15px] text-agentfi-text-secondary leading-relaxed mt-3">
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
            <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                onClick={() => setCurrentView('landing')}
                className="group flex items-center gap-2 text-sm text-agentfi-text-muted hover:text-agentfi-text transition-all duration-200"
              >
                <ArrowLeft className="size-3.5" />
                <span>Back to AgentFi</span>
              </button>

              <div className="flex items-center gap-5 text-xs text-agentfi-text-muted">
                <span className="text-agentfi-text-muted/50">&copy; 2025 AgentFi</span>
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
