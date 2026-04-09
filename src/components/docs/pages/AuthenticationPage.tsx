'use client';

import { motion } from 'framer-motion';
import { Callout } from '../Callout';
import { CodeBlock } from '../CodeBlock';

// -----------------------------------------------------------
const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
};

function Section({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.section variants={fade} initial="initial" animate="animate" transition={{ duration: 0.3 }} className={className}>
      {children}
    </motion.section>
  );
}

// -----------------------------------------------------------
// Authentication Page
// -----------------------------------------------------------
export function AuthenticationPage() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <Section>
        <div className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight text-agentfi-text">
            Authentication
          </h1>
          <p className="text-lg text-agentfi-text-secondary leading-relaxed max-w-2xl">
            AgentFi supports two authentication methods: API keys for server-side
            integrations and Solana wallet signatures for decentralized
            applications.
          </p>
        </div>
      </Section>

      {/* API Key Auth */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          API Key Authentication
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          API keys are the simplest way to authenticate. Include your key in the
          <code className="text-xs bg-agentfi-border/40 px-1 py-0.5 rounded font-mono mx-1">Authorization</code> header
          as a Bearer token.
        </p>
        <CodeBlock
          code={`# Using your API key in a request
curl -X GET "https://api.agentfi.dev/v1/agents" \\
  -H "Authorization: Bearer af_live_sk_abc123def456..." \\
  -H "Content-Type: application/json"

# Response
{
  "agents": [...],
  "total": 5
}`}
          language="bash"
          filename="Terminal"
        />

        <h3 className="text-base font-medium text-agentfi-text mt-8 mb-3">
          Managing API Keys
        </h3>
        <div className="space-y-3">
          <div className="glass-card p-4">
            <h4 className="text-sm font-medium text-agentfi-text mb-1">Creating a Key</h4>
            <p className="text-sm text-agentfi-text-secondary">
              Navigate to <strong>Settings &rarr; API Keys</strong> in the AgentFi dashboard. Click &ldquo;Generate New Key&rdquo; and give it a descriptive name and optional expiration date.
            </p>
          </div>
          <div className="glass-card p-4">
            <h4 className="text-sm font-medium text-agentfi-text mb-1">Key Types</h4>
            <ul className="text-sm text-agentfi-text-secondary space-y-1.5 mt-2">
              <li className="flex items-start gap-2">
                <span className="text-agentfi-text-muted font-mono text-xs mt-0.5">af_live_sk_...</span>
                <span>Live key for production requests. Full access to all endpoints.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-agentfi-text-muted font-mono text-xs mt-0.5">af_test_sk_...</span>
                <span>Test key for development. Sandboxed environment with mock data.</span>
              </li>
            </ul>
          </div>
        </div>
      </Section>

      {/* Wallet Auth */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          Solana Wallet Authentication
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          For decentralized applications, you can authenticate by signing a
          message with the user&apos;s Solana wallet. This produces a session token
          that can be used for subsequent requests.
        </p>

        <CodeBlock
          code={`import { AgentFiClient } from '@agentfi/sdk';
import { useWallet } from '@solana/wallet-adapter-react';

function AgentFiApp() {
  const wallet = useWallet();

  const login = async () => {
    if (!wallet.publicKey || !wallet.signMessage) return;

    // Step 1: Request a challenge from AgentFi
    const { challenge } = await fetch('https://api.agentfi.dev/v1/auth/challenge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wallet: wallet.publicKey.toBase58() }),
    }).then(r => r.json());

    // Step 2: Sign the challenge with the wallet
    const message = new TextEncoder().encode(challenge.message);
    const signature = await wallet.signMessage(message);

    // Step 3: Verify and get a session token
    const { sessionToken } = await fetch('https://api.agentfi.dev/v1/auth/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        wallet: wallet.publicKey.toBase58(),
        challengeId: challenge.id,
        signature: Buffer.from(signature).toString('base64'),
      }),
    }).then(r => r.json());

    // Step 4: Use the session token
    const client = new AgentFiClient({
      apiKey: sessionToken,
      wallet: { publicKey: wallet.publicKey.toBase58() },
    });
  };

  return (
    <button onClick={login} disabled={!wallet.connected}>
      Connect to AgentFi
    </button>
  );
}`}
          language="typescript"
          filename="src/auth/wallet-login.tsx"
        />

        <Callout variant="tip" title="SDK Shortcut" className="mt-4">
          The JavaScript SDK provides a <code className="text-xs bg-agentfi-border/40 px-1 py-0.5 rounded font-mono">client.walletLogin()</code> method that handles the entire challenge-response flow automatically.
        </Callout>
      </Section>

      {/* SDK Auth */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          SDK Configuration
        </h2>
        <p className="text-sm text-agentfi-text-secondary mb-4">
          Both SDKs support authentication via environment variables or direct configuration.
        </p>
        <CodeBlock
          code={`# .env file
AGENTFI_API_KEY=af_live_sk_abc123def456...
AGENTFI_BASE_URL=https://api.agentfi.dev
# Optional: for wallet auth
AGENTFI_WALLET=your-solana-wallet-address`}
          language="bash"
          filename=".env"
        />
      </Section>

      {/* Security Best Practices */}
      <Section>
        <h2 className="text-xl font-semibold text-agentfi-text mb-4">
          Security Best Practices
        </h2>
        <div className="space-y-3">
          <div className="glass-card p-5 flex items-start gap-3">
            <div className="h-6 w-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-xs font-bold text-emerald-400">1</span>
            </div>
            <div>
              <h4 className="text-sm font-medium text-agentfi-text">Never expose API keys in client-side code</h4>
              <p className="text-sm text-agentfi-text-secondary mt-1">
                Always use environment variables or a secure backend proxy. Use test keys in development and live keys only on your server.
              </p>
            </div>
          </div>
          <div className="glass-card p-5 flex items-start gap-3">
            <div className="h-6 w-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-xs font-bold text-emerald-400">2</span>
            </div>
            <div>
              <h4 className="text-sm font-medium text-agentfi-text">Rotate keys regularly</h4>
              <p className="text-sm text-agentfi-text-secondary mt-1">
                Set expiration dates on your API keys and rotate them at least every 90 days. Immediately revoke any compromised keys.
              </p>
            </div>
          </div>
          <div className="glass-card p-5 flex items-start gap-3">
            <div className="h-6 w-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-xs font-bold text-emerald-400">3</span>
            </div>
            <div>
              <h4 className="text-sm font-medium text-agentfi-text">Use least-privilege principles</h4>
              <p className="text-sm text-agentfi-text-secondary mt-1">
                Create separate API keys for different services with minimal required permissions. Avoid using a single key across multiple applications.
              </p>
            </div>
          </div>
          <div className="glass-card p-5 flex items-start gap-3">
            <div className="h-6 w-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-xs font-bold text-emerald-400">4</span>
            </div>
            <div>
              <h4 className="text-sm font-medium text-agentfi-text">Validate wallet signatures server-side</h4>
              <p className="text-sm text-agentfi-text-secondary mt-1">
                When using wallet auth, always verify signatures on your backend before issuing session tokens. Never trust client-side verification alone.
              </p>
            </div>
          </div>
          <div className="glass-card p-5 flex items-start gap-3">
            <div className="h-6 w-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-xs font-bold text-emerald-400">5</span>
            </div>
            <div>
              <h4 className="text-sm font-medium text-agentfi-text">Monitor usage and set alerts</h4>
              <p className="text-sm text-agentfi-text-secondary mt-1">
                Enable usage alerts in the dashboard to get notified of unusual activity. Review your API usage logs regularly for unauthorized requests.
              </p>
            </div>
          </div>
        </div>

        <Callout variant="danger" title="Key Compromise" className="mt-6">
          If you suspect your API key has been compromised, revoke it immediately in the dashboard and generate a new one. Contact support if you see unauthorized agent creation or execution.
        </Callout>
      </Section>
    </div>
  );
}
