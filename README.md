# AuditAI

AuditAI is a browser-first AI compliance auditor for ISO 42001 and the EU AI Act. It helps teams inventory AI systems, assess risks, map controls, collect evidence, and generate audit-ready summaries without storing audit data on a server.

## Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-compatible component structure
- Lucide React icons
- Local-first storage with `localStorage` and future IndexedDB support
- Optional Node proxy for Groq API calls

## Setup

1. Use the project Node version:

```bash
source ~/.nvm/nvm.sh
nvm use
```

2. Install dependencies:

```bash
pnpm install
cd server && pnpm install
```

3. Create your environment file:

```bash
cp .env.example .env
```

4. Start the web app:

```bash
pnpm dev
```

5. Start the proxy in a second terminal if you need Groq-backed routes:

```bash
cd server
pnpm dev
```

## Structure

- `app/` application routes, including the landing page and dashboard flow
- `components/` shared landing, dashboard, and UI primitives
- `lib/storage/` browser-only storage helpers
- `lib/api/groq.ts` client helper for calling the Groq proxy
- `data/controls.json` starter control catalog
- `server/` Express proxy scaffold for Groq integrations

## Notes

- Browser audit data should stay in `localStorage` or IndexedDB only.
- `GROQ_API_KEY` must stay server-side and never be exposed to client code.
- The repo includes a `components.json` and CSS variables so `shadcn/ui` can be fully initialized on top of this scaffold.
