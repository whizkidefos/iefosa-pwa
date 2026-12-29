# Project workflow

- Web app: Next.js 16 App Router, React 19, TypeScript, Tailwind 3. Cloud Functions has its own package/lockfile and Node 22 runtime.
- Install: `npm ci` and `npm run functions:install`. Do not use force or legacy-peer-deps for peer conflicts.
- Deploys to Hostinger's Node.js app (Next.js preset, Node 22.x) on push to `main`: `npm install` → `npm run build` → `npm start`. Next reads the platform `PORT`. Env vars live in hPanel; `.env` and `service-account*.json` are git-ignored and never uploaded — the host must use `FIREBASE_SERVICE_ACCOUNT_KEY_BASE64`. Firebase Functions/rules deploy separately via `npm run deploy:firebase`.
- The web host runs only the root package. Keep `functions/` and tooling/tests out of the web TS compilation graph. `tsconfig.tools.json` checks tooling; `npm run functions:test` runs the separate Functions suite.
- Public content mutations must atomically write `publicContent/revision` with `writePublicRevision`. Public pages refresh server-rendered content through this marker; deploy its Firestore rule before the updated admin is used.
- Superuser bootstrap: interactive `npm run admin:create -- --project <expected-project>`. It confirms the project and prompts for a hidden password. Never invoke the helper against a real project from tests.
- Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run functions:build`, `npm run build`. Browser smoke tests: `npm run test:e2e` after `npx playwright install chromium`.
- Next 16 route params/searchParams are asynchronous. Public content is server-rendered via lazy Firebase Admin services. Never import Admin services into client components.
- Root secrets belong in `.env.local` or the deployment secret manager. Scripts also read `.env.local`. Functions SMTP password uses Secret Manager; `functions/.env.example` contains only non-secret parameters.
- Never run provisioning, seed scripts, mail delivery or deployment against a real project without confirming the target with the user. Public contact tests must not send valid live enquiries.
- Published HTML is sanitized in `lib/content.ts`. Admin preview uses a sandboxed iframe. Preserve both boundaries.
- Callables enforce App Check. Article reactions use Firestore and anonymous Auth; legacy Realtime Database is deny-all and is not migrated automatically.
- Current Firebase emulators require Java 25+. Verify the local Java runtime before attempting integration tests.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
