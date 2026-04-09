# AgentFi — Deploy AI Agents That Never Sleep

> Create autonomous AI agents with Solana identity. Deploy, monitor, and monetize your AI agents on-chain.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-latest-black?logo=radix-ui&logoColor=white)
![Solana](https://img.shields.io/badge/Solana-9945FF?logo=solana&logoColor=white)

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Pages & Views](#pages--views)
  - [Landing Page](#1-landing-page)
  - [Create Agent](#2-create-agent)
  - [Agent Dashboard](#3-agent-dashboard)
  - [Marketplace](#4-marketplace)
  - [Agent Public Page](#5-agent-public-page)
  - [My Agents](#6-my-agents)
  - [User Settings](#7-user-settings)
  - [Execution Detail](#8-execution-detail)
  - [Playground](#9-playground)
  - [Documentation](#10-documentation)
- [Shared Components](#shared-components)
- [API Routes](#api-routes)
- [Real-time (WebSocket)](#real-time-websocket)
- [Database Models](#database-models)
- [Getting Started](#getting-started)

---

## Overview

AgentFi is a full-stack web application that enables users to create, deploy, monitor, and monetize autonomous AI agents on the Solana blockchain. Users describe an agent in plain English, the system builds and tests it, assigns it a Solana wallet and NFT identity, and deploys it to run autonomously 24/7.

The frontend is a **single-page application** built with Next.js 16 App Router, using client-side view switching via Zustand. All navigation happens without page reloads, with smooth Framer Motion transitions between views.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 4 + shadcn/ui |
| **Animations** | Framer Motion |
| **State Management** | Zustand (client state) + TanStack Query (server state) |
| **Charts** | Recharts |
| **Database** | SQLite via Prisma ORM |
| **Blockchain** | Solana Wallet Adapter |
| **Auth** | NextAuth.js v4 |
| **AI** | z-ai-web-dev-sdk |
| **Real-time** | Native WebSocket (Bun mini-service) |
| **Runtime** | Bun |
| **Toasts** | Sonner |

---

## Architecture

```
Browser (SPA)
  |
  +-- Zustand Store (currentView, selections, filters, wallet)
  +-- TanStack Query (server state caching)
  |
  +-- Next.js App Router (/src/app/page.tsx)
  |     |-- Renders one of 11 views based on currentView
  |     |-- AnimatePresence for smooth transitions
  |
  +-- REST API (/src/app/api/*)
  |     |-- 13 endpoints for agents, marketplace, chat
  |
  +-- WebSocket Service (mini-services/agent-ws, port 3003)
        |-- Real-time creation progress
        |-- Live dashboard logs
        |-- Agent chat streaming
```

The app uses a **single `page.tsx`** entry point that conditionally renders the active view based on the `currentView` state in Zustand. This is a client-side SPA pattern — no file-system routing for views.

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                  # Main SPA entry — renders all views
│   ├── layout.tsx                # Root layout (providers, fonts, theme)
│   ├── globals.css               # Design system (custom properties, utilities)
│   └── api/                      # REST API routes (13 endpoints)
│       ├── agents/               # Agent CRUD + logs + stats + chat
│       ├── marketplace/          # Browse + use agents
│       └── analyze-prompt/       # AI prompt analysis
│
├── components/
│   ├── ui/                       # 42 shadcn/ui primitives
│   ├── layout/                   # Navbar, Footer
│   ├── landing/                  # Hero, HowItWorks, Features, LiveDemo
│   ├── create/                   # PromptInput, CreationProgress, TerminalCanvas, AgentPreview
│   ├── dashboard/                # DashboardView, AgentHeader, AgentControls, AgentConfig, etc.
│   ├── marketplace/              # MarketplaceView, AgentGrid, AgentCard, AgentFilters, MyAgentsView
│   ├── agent-public/             # AgentPublicView (dynamic SaaS product page)
│   ├── user-dashboard/           # UserDashboardView, AccountOverview, SettingsContent
│   ├── execution-detail/         # ExecutionDetailView
│   ├── playground/               # PlaygroundView (OpenAI-style chat)
│   ├── docs/                     # DocsView, DocsSidebar, DocsSearch, CodeBlock, CodeTabs + 7 pages
│   ├── analytics/                # AnalyticsView (charts + execution history)
│   ├── transactions/             # TransactionsView (blockchain tx list)
│   ├── escrow/                   # EscrowView (smart escrow management)
│   ├── billing/                  # BillingView (credits, spending, charts)
│   ├── api-keys/                 # ApiKeysView (key management + code examples)
│   ├── profile/                  # ProfileContent (user profile)
│   └── shared/                   # WalletButton, StatusBadge, AddressDisplay, GradientBorder
│
├── store/
│   └── agentStore.ts             # Zustand global store
│
├── hooks/                        # Custom React hooks
│   ├── useAgentCreation.ts       # Creation flow with step simulation
│   ├── useAgentDashboard.ts      # Dashboard data with WebSocket logs
│   ├── useAgentChat.ts           # Chat message management
│   ├── useMarketplace.ts         # Marketplace with 8 mock agents
│   └── useMyAgents.ts            # User's agents listing
│
├── lib/
│   ├── api.ts                    # Centralized HTTP API client
│   ├── websocket.ts              # WebSocket manager (auto-reconnect)
│   ├── db.ts                     # Prisma client singleton
│   └── utils.ts                  # Utilities (cn, formatAddress, getRiskColor, etc.)
│
├── types/
│   └── index.ts                  # All TypeScript types
│
└── providers/
    ├── Providers.tsx             # Root provider (Query + Toaster)
    └── QueryProvider.tsx         # TanStack Query configuration

mini-services/
└── agent-ws/                     # WebSocket server on port 3003
    └── index.ts                  # WS endpoints for creation, dashboard, chat

prisma/
└── schema.prisma                 # 4 database models (Agent, AgentTool, ExecutionLog, ChatMessage)
```

---

## Pages & Views

The app has **11 views**, accessible via client-side navigation:

| # | View | AppView Key | Navbar | Description |
|---|---|---|---|---|
| 1 | Landing | `landing` | Yes | Product homepage with hero, features, demo |
| 2 | Create Agent | `create` | Yes | AI-powered agent creation flow |
| 3 | Agent Dashboard | `dashboard` | Yes | Single-agent management & monitoring |
| 4 | Marketplace | `marketplace` | Yes | Browse and discover community agents |
| 5 | Agent Public Page | `agent-public` | Yes | SaaS-style product page per agent |
| 6 | My Agents | `my-agents` | Yes | User's created agents list |
| 7 | User Settings | `settings` | Yes | Account settings with 8 sub-tabs |
| 8 | Execution Detail | `execution-detail` | Yes | Debug view for a single execution |
| 9 | Playground | `playground` | No | Fullscreen chat playground |
| 10 | Documentation | `docs` | No | Mintlify-style developer docs |

---

### 1. Landing Page

**Route:** `landing` (default)
**Components:** `Hero`, `HowItWorks`, `Features`, `LiveDemo`

The main product page — the first thing users see. Designed to convert visitors into creators.

**Sections:**

- **Hero** — Full-viewport hero with animated headline "Deploy AI Agents That Never Sleep", subtitle explaining the value proposition, two CTAs ("Create Your Agent" / "Explore Marketplace"), and a "Built on Solana" badge. Staggered Framer Motion entrance animations.

- **How It Works** — 4-step process explaining the platform flow:
  1. Describe your agent (plain English)
  2. We build & test it (AI generates tools)
  3. Gets a Solana identity (wallet + NFT)
  4. Runs 24/7 autonomously (cron scheduling)

- **Features** — 6-card grid showcasing platform capabilities:
  - Autonomous Execution (cron scheduling)
  - Dynamic Tools (AI-generated custom tools)
  - Solana Identity (on-chain wallet + NFT)
  - Real-time Dashboard (live logs)
  - Marketplace Ready (publish & earn SOL)
  - Secure Sandbox (isolated tool execution)

- **Live Demo** — Animated terminal simulation showing the agent creation pipeline in action (Guardian → Designer → Tester → Deployer), cycling through phases continuously.

---

### 2. Create Agent

**Route:** `create`
**Components:** `PromptInput`, `CreationProgress`, `TerminalCanvas`, `AgentPreview`

The agent creation flow — the core experience of the platform. Multi-state progressive UI.

**States:**

1. **Idle** — Textarea for entering a prompt (up to 500 chars), wallet-gated "Deploy Agent" button, 3 clickable quick-start templates (Price Monitor, Trading Bot, Security Scanner) that pre-fill the prompt.

2. **Analyzing** — AI analyzes the prompt for clarity. Shows a "thinking" animation with a pulsing Brain icon, animated dots, and spinner.

3. **Clarifying** — If the AI determines the prompt needs more detail, it shows 1-3 clarifying questions with suggestion pills. Users can answer or skip. Answers are appended to the original prompt.

4. **Creating** — Split layout with:
   - **Left (3/5):** macOS-style terminal showing ~80 lines of realistic CLI output across 4 phases (Safety Check → Architecture Design → Tool Generation & Testing → On-Chain Deployment). Syntax-highlighted with amber/cyan/emerald colors.
   - **Right (2/5):** Live agent preview with phase tracker timeline, tools list with "Ready" badges, and agent info.

5. **Complete** — Celebration card showing:
   - Large bot avatar with spring animation
   - Agent name with sparkles icon
   - "Running on Solana" live indicator
   - Agent Capabilities (tools grid with icons and descriptions)
   - Configuration summary (risk level, schedule, tools count)
   - "Open Dashboard" and "Create Another" action buttons

---

### 3. Agent Dashboard

**Route:** `dashboard` (requires selected agent)
**Components:** `DashboardView`, `AgentHeader`, `AgentControls`, `AgentConfig`, `AgentStats`, `AgentChat`, `LiveLog`, `SolanaIdentity`

The management console for a single deployed agent. Everything you need to monitor and control your agent.

**Panels:**

- **Agent Header** — Agent name with live status dot, schedule display (human-readable cron), last execution timer, risk level badge, and controls (pause/resume, delete with confirmation dialog).

- **Agent Stats** — 4-card grid: Total Executions, Success Rate, Tokens Used, Total SOL Spent. Each with trend indicators.

- **Live Log** — Terminal-style log viewer with:
  - Auto-scrolling execution entries with timestamps
  - Color-coded status (success=emerald, failed=red, info=amber)
  - Countdown to next execution
  - Export as JSON button

- **Agent Chat** — Chat interface for interacting with the agent:
  - Message bubbles (user/agent)
  - Typing indicator animation
  - Tool usage badges on agent messages
  - Quick prompt suggestions

- **Agent Config** — Configuration management:
  - System prompt (view/edit mode toggle)
  - Tools list with toggle switches and delete buttons
  - Quick stats (risk level, schedule, active tools)

- **Solana Identity** — On-chain identity card:
  - Wallet address with copy-to-clipboard
  - SOL balance display
  - NFT mint address
  - "Fund Agent" dialog

---

### 4. Marketplace

**Route:** `marketplace`
**Components:** `MarketplaceView`, `AgentFilters`, `AgentGrid`, `AgentCard`

Browse and discover community-built AI agents. 8 mock agents across multiple categories.

**Features:**

- **Search Bar** — Real-time text search across agent names, descriptions, and tags.

- **Category Filters** — Horizontal tab buttons: All, Trading, Research, Monitoring, Alerts.

- **Sort Options** — Dropdown: Most Used, Highest Rated, Newest, Lowest Price.

- **Verified Toggle** — Filter for verified creators only.

- **Agent Cards** — Glassmorphic cards showing:
  - Agent name + risk level badge
  - Description (2-line clamp)
  - Tags (up to 4)
  - Stats: uses count, star rating, price per use
  - Creator wallet address (truncated)
  - "Use Agent" button (triggers mock payment toast)
  - "Details" button (navigates to Agent Public Page)
  - Click anywhere on card → navigates to Agent Public Page

**Mock Agents:**

| Agent | Category | Price | Rating | Uses |
|---|---|---|---|---|
| SOL Price Guardian | Trading | 0.01 SOL | 4.8 | 2,847 |
| Token Researcher | Research | 0.02 SOL | 4.6 | 1,923 |
| Wallet Watchdog | Monitoring | 0.005 SOL | 4.9 | 3,401 |
| DeFi Yield Hunter | Trading | 0.03 SOL | 4.3 | 892 |
| NFT Floor Tracker | Monitoring | 0.01 SOL | 4.5 | 1,567 |
| Airdrop Alert Bot | Alerts | 0.005 SOL | 4.7 | 4,521 |
| MEV Shield | Alerts | 0.05 SOL | 4.2 | 734 |
| Portfolio Analyzer | Research | 0.015 SOL | 4.8 | 2,189 |

---

### 5. Agent Public Page

**Route:** `agent-public` (dynamic — navigated from Marketplace)
**Component:** `AgentPublicView`

A SaaS-style product page for each marketplace agent. Accessed by clicking any agent card or "Details" button in the Marketplace. Fully dynamic — renders unique content for each of the 8 agents.

**Sections:**

- **Hero** — Gradient background with:
  - "Back to Marketplace" button
  - Category badge + risk badge + model indicator
  - Agent name (large gradient text)
  - Tagline (1-line description)
  - Star rating with review count + total uses
  - Full description
  - Tags (clickable pills)

- **CTA Card** (sticky sidebar) —
  - Price per use (SOL + USD equivalent)
  - "Use Agent" primary button
  - "Try in Playground" secondary button
  - Quick stats: Schedule, AI Model, Uptime %, Success Rate %

- **Stats Bar** — 4 metrics: Total Uses, Active Users, Uptime, Avg Response Time. Animated counters with colored icons.

- **Features** — "What This Agent Does" section with 5 feature cards in a 2-column grid, each with a checkmark icon.

- **Tools** — Pill badges showing integrated tools (e.g., Jupiter Price API, Raydium Oracles, Telegram Bot).

- **Reviews** —
  - Rating breakdown bar chart (5-star to 1-star with animated bars)
  - Summary cards: Total Reviews, Recommend %, Verified Users, Avg Rating
  - Review cards in 2-column grid: avatar, author name (verified badge), date, use count, star rating, title, content, "Helpful" button with toggle
  - "Show all reviews" / "Show less" toggle

- **Creator Section** — Card showing:
  - Creator avatar (initials gradient)
  - Name + verified badge
  - Wallet address (truncated)
  - Stats: agents created, avg rating, member since
  - "View All Agents" button

- **Bottom CTA** — Centered call-to-action with gradient text heading, "Use Agent Now" and "View Docs" buttons.

Each of the 8 marketplace agents has **unique data** for all these sections — unique reviews, features, tools, creator info, and stats.

---

### 6. My Agents

**Route:** `my-agents`
**Component:** `MyAgentsView`

Personal agent management page. Requires wallet connection.

**Features:**

- **Wallet Gate** — If no wallet connected, shows a "Connect your wallet" prompt with connect button.

- **Agent List** — Grid of user's created agents, each showing:
  - Agent name + status badge (with animated dot)
  - Description
  - Creation date
  - Schedule
  - "View Dashboard" button → navigates to agent dashboard
  - "Delete" button with confirmation

---

### 7. User Settings

**Route:** `settings`
**Component:** `UserDashboardView` (Stripe-style settings shell)

A comprehensive settings page with **8 sidebar tabs** and a responsive layout (desktop sidebar / mobile Sheet menu).

| Tab | Component | Description |
|---|---|---|
| **Overview** | `AccountOverview` | Welcome card with user info, quick stats (agents, executions, credits, API calls), recent activity feed, quick action buttons |
| **Profile** | `ProfileContent` | Wallet info, agent stats, recent activity, earned SOL summary |
| **Analytics** | `AnalyticsContent` | Execution metrics charts (3 chart tabs: executions, tokens, costs), execution history table with clickable rows |
| **Transactions** | `TransactionsContent` | 15 mock blockchain transactions, filter by status/type, search, stats cards, dual view modes (cards/table), explorer links with copy buttons |
| **Escrow** | `EscrowContent` | 7 mock escrows, release/cancel dialogs, filter tabs, how-it-works section, trust banner |
| **API Keys** | `ApiKeysContent` | 4 mock keys, create/reveal/revoke dialogs, copy buttons, quick start code examples (cURL + Node.js) |
| **Billing** | `BillingContent` | Credits balance, top-up dialog, monthly spend chart (7-day area), daily limit progress, usage breakdown (LLM tokens split), transaction history |
| **Settings** | `SettingsContent` | Profile form (name/email), notification toggles (email, alerts, billing, marketing), danger zone (delete account) |

---

### 8. Execution Detail

**Route:** `execution-detail` (navigated from Analytics)
**Component:** `ExecutionDetailView`

A debug-oriented view for inspecting a single agent execution run.

**Features:**

- **Timeline** — Step-by-step execution timeline showing each phase with timestamps and status indicators.

- **Terminal Logs** — Full execution log in terminal style, showing tool calls, inputs, outputs, and errors.

- **Metadata** — Execution ID, agent ID, started/finished times, token usage, result summary.

- **Actions** — Copy logs, export as JSON, navigate back.

---

### 9. Playground

**Route:** `playground` (fullscreen — no Navbar/Footer)
**Component:** `PlaygroundView`

An OpenAI Playground-style interface for testing agents without leaving the browser. Full-screen experience.

**Features:**

- **Agent Selector** — Dropdown to pick an agent (or use marketplace agents).

- **Chat Interface** — Split-pane layout:
  - Left: conversation messages with streaming simulation
  - Right: configuration panel (model, temperature, max tokens)

- **Streaming** — Simulated token-by-token streaming with typing animation.

- **Controls** — Send button, clear conversation, copy response, model parameters.

---

### 10. Documentation

**Route:** `docs` (fullscreen — no Navbar/Footer)
**Components:** `DocsView`, `DocsSidebar`, 7 documentation pages

A Mintlify/Stripe/OpenAI-inspired developer documentation system.

**Layout:**

- **Sticky Header** — Logo, breadcrumbs, Cmd+K search trigger, GitHub icon.

- **Left Sidebar** — Collapsible section groups with animated chevrons, auto-expands active group, version indicator ("Version 1.0.0").

- **Content Area** — Max-width (3xl) for readability, prev/next navigation, reading progress bar.

- **Right TOC** — Auto-tracked active heading via IntersectionObserver.

- **Search** — Command+K modal with fuzzy search across all pages, keyboard navigation.

**Pages:**

| Page | Content |
|---|---|
| **Overview** | What is AgentFi, architecture diagram (Prompt → Guardian → Agent → Deploy), key concepts, feature cards |
| **Quick Start** | Prerequisites, 4-step guide with multi-language CodeTabs (cURL/Node.js/Python), success callout |
| **API Reference** | 8 expandable endpoint cards with method badges, parameter tables, multi-language code examples, JSON responses |
| **Authentication** | API key auth with CodeTabs, Solana wallet auth flow, SDK config, security best practices |
| **Tools Reference** | 5 built-in tools with parameters, request/response examples, custom tools registration |
| **Configuration** | Full agent options JSON, 3 risk level cards, cron schedule patterns, environment variables |
| **SDKs** | TypeScript SDK, React hooks, Python SDK, 10-feature checklist |

**Special Components:**

- **CodeTabs** — Multi-language code examples with macOS-style tab bar, animated gradient active indicator, crossfade transitions.
- **CodeBlock** — macOS-style window header with traffic light dots, syntax highlighting (One Dark theme), copy-to-clipboard with check feedback.
- **Callout** — 5 variants (info/warning/success/tip/danger) with colored left borders and gradient backgrounds.

---

## Shared Components

| Component | Description |
|---|---|
| **Navbar** | Fixed top nav with scroll-aware backdrop blur, logo, navigation links (Marketplace, My Agents, Docs, Dashboard, Playground), mobile hamburger Sheet menu |
| **Footer** | 3-column responsive layout with links, social icons, copyright |
| **WalletButton** | Mock wallet connection with DropdownMenu (address, copy, disconnect), Solana adapter styling |
| **StatusBadge** | Colored dots with pulse animations for agent status (running/paused/failed) |
| **AddressDisplay** | Truncated wallet address with copy-to-clipboard and Solscan explorer link |
| **GradientBorder** | Animated gradient wrapper for content emphasis |

---

## API Routes

| Endpoint | Method | Description |
|---|---|---|
| `/api/agents` | GET | List all agents |
| `/api/agents/create` | POST | Create a new agent |
| `/api/agents/[id]` | GET | Get agent details |
| `/api/agents/[id]` | DELETE | Delete an agent |
| `/api/agents/[id]/pause` | POST | Pause an agent |
| `/api/agents/[id]/resume` | POST | Resume an agent |
| `/api/agents/[id]/logs` | GET | Get execution logs |
| `/api/agents/[id]/stats` | GET | Get agent statistics |
| `/api/agents/[id]/chat` | POST | Send chat message |
| `/api/agents/[id]/chat/history` | GET | Get chat history |
| `/api/marketplace` | GET | Browse marketplace (filters: search, category, sort, verified) |
| `/api/marketplace/use` | POST | Use a marketplace agent |
| `/api/analyze-prompt` | POST | AI-powered prompt analysis for clarification |

---

## Real-time (WebSocket)

WebSocket mini-service running on **port 3003** via Bun native WebSocket server.

| Endpoint | Purpose |
|---|---|
| `/ws/create-agent` | Real-time creation step updates (step_update, creation_complete, tool_generated) |
| `/ws/dashboard/:agentId` | Live dashboard log streaming (log_update, status_change, heartbeat) |
| `/ws/chat/:agentId` | Agent chat streaming (agent_response, typing) |
| `/health` | HTTP health check |

Client uses `WebSocketManager` class with auto-reconnect (exponential backoff, max 5 retries).

---

## Database Models

SQLite database via Prisma ORM with 4 models:

```
Agent (1) ──→ AgentTool (*)
  │
  ├──→ ExecutionLog (*)
  └──→ ChatMessage (*)
```

| Model | Key Fields |
|---|---|
| **Agent** | id, ownerWallet, name, description, personality, schedule, status, solanaPublicKey, nftMintAddress, riskLevel |
| **AgentTool** | id, agentId, name, description, tested |
| **ExecutionLog** | id, agentId, startedAt, finishedAt, status, resultSummary, error, tokensUsed |
| **ChatMessage** | id, agentId, role, content, toolsUsed, createdAt |

---

## Getting Started

```bash
# Install dependencies
bun install

# Set up database
bun run db:push

# Start dev server
bun run dev

# Start WebSocket service
cd mini-services/agent-ws && bun run dev

# Run linting
bun run lint
```

The app runs on **port 3000** by default. The WebSocket service runs on **port 3003**.

---

## Design System

- **Theme:** Dark mode (zinc-based monochrome palette inspired by Linear/Raycast/Vercel)
- **Colors:** Custom `agentfi-*` CSS variables (text, bg, border, card, muted, secondary)
- **Cards:** `glass-card` utility (dark background with subtle borders)
- **Accent text:** `gradient-text` utility (purple → pink gradient)
- **Primary CTA:** White background with zinc-900 text
- **Animations:** Framer Motion throughout (entrance, layout, hover, transitions)
- **Typography:** Geist Sans (body) + Geist Mono (code)
a