# Task ID: 6b — Update AuthenticationPage to use CodeTabs

## Changes Made

**File modified:** `src/components/docs/pages/AuthenticationPage.tsx`

### 1. Added `CodeTabs` import (line 6)
```tsx
import { CodeTabs } from '../CodeTabs';
```
The existing `CodeBlock` import was kept since it's still used for the Wallet Auth and SDK Configuration sections.

### 2. Replaced single cURL CodeBlock with CodeTabs in "API Key Auth" section
The original single-language `CodeBlock` showing only a cURL example was replaced with a `CodeTabs` component containing three tabs:

- **cURL** (bash, `Terminal`) — curl command with Authorization header
- **Node.js** (javascript, `index.js`) — fetch API equivalent
- **Python** (python, `auth.py`) — requests library equivalent

### 3. Sections kept unchanged (as instructed)
- **Wallet Auth** section: Kept as a single `CodeBlock` (long TypeScript example is too specific for tabs)
- **SDK Configuration** section: Kept as a single `CodeBlock` (.env file)
- **Security Best Practices** section: All 5 cards and both `Callout` components preserved exactly as-is

### Lint Result
Zero errors. Clean compilation.
