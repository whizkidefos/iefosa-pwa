# Efosa’s Portfolio

Next.js 16 / React 19 portfolio with Firebase-backed publishing, an admin command center, project management, contact enquiries and SMTP mail delivery.

## Local setup

Use Node.js 22.13+ (Functions deploys on Node 22). Install both dependency trees:

```sh
npm ci
npm run functions:install
```

Copy `.env.example` to `.env.local` and fill in your Firebase configuration. Keep service-account JSON and SMTP credentials out of Git. Use base64/JSON service-account configuration in production; filesystem service-account paths are supported only in local development and setup scripts. Never prefix server secrets with `NEXT_PUBLIC_`.

```sh
npm run dev
```

Development without Firebase credentials shows empty public listings and a configuration notice in admin. Production content routes require a configured service account; they deliberately fail rather than publish seed content as real work.

## Stack and layout

- `app/`: server-rendered public routes (including dedicated `/projects/[slug]` case-study pages), metadata, sitemap, robots, RSS, AI-discovery endpoint and APIs.
- `components/`: shadcn/Radix UI, admin dialogs, contact form and progressively enhanced 3D scenes.
- `lib/firebase/`: browser SDK, admin-only services, authentication and analytics.
- `functions/`: Firestore mail queue, contact notifications, admin replies and protected article reactions.
- `scripts/`: admin provisioning and optional content seeding.
- `tests/`: unit/security regression tests and Playwright browser smoke tests.

Typography uses Archivo (display) and Inter (body) via `next/font` as stand-ins for the licensed Neue Plak / Forma DJR Text. To use the licensed faces, place the woff2 files in a `fonts/` directory and swap the `next/font/google` imports in `app/layout.tsx` for `next/font/local`, keeping the `--font-display` and `--font-body` variables.

Dependencies are pinned. Tailwind 3 and its compatible merge utility are retained to preserve the design. TypeScript 5 is required by the selected Next lint stack. ESLint 9 is retained because Next’s imported lint plugins do not yet support ESLint 10; review its maintenance status before deployment. Refresh lockfiles deliberately rather than using force/legacy-peer-deps.

## Publishing workflow

1. Enable Firebase Email/Password sign-in and create the Firestore database and Storage bucket.
2. Set `SUPERUSER_EMAIL` locally, or pass `--email`. Keep the service account in `.env.local` or reference its local JSON file; never expose it through a public variable.
3. Run `npm run admin:create -- --project iefosa` in an interactive terminal, after confirming `iefosa` is the intended project. The script verifies the service-account project, asks you to type the project ID, and prompts for a hidden initial password (16–128 characters) for a new account. Existing verified users keep their passwords and other claims; disabled or unverified non-admin accounts are refused. An optional `SUPERUSER_INITIAL_PASSWORD` remains supported locally, but remove it afterward. Sign out and back in after provisioning to refresh the admin claim.
4. Sign in at `/admin`. Create a Markdown or HTML draft, upload an image, preview it, then publish. Existing slugs cannot change, preserving public URLs.
5. Add portfolio projects and mark selected items **Featured** for the homepage. Lower display-order values appear first.

`npm run content:seed` is optional: it adds missing example posts as **drafts** and missing projects, without replacing existing content. Review all examples before publishing or presenting them as current work. Do not run provisioning or seed commands against production without checking the project first.

## Live content updates

Changes affecting published posts and projects (including publish/unpublish, deletes, ordering and featured changes) atomically update their Firestore data and `publicContent/revision`. Private draft-only edits do not broadcast a public update. Open homepage, blog and project pages listen to that one small public marker, then refresh their server-rendered content after a short debounce. Content is still rendered and sanitized on the server; drafts are not sent to public clients. No site rebuild is needed for content edits. Browser focus/visibility also triggers a refresh to recover from missed updates.

**Deploy the updated Firestore rules before using the updated admin:** `npx firebase deploy --only firestore:rules --project iefosa` after confirming the target project. Without the new marker permission, the atomic save is rejected rather than partially applied. If the listener is unavailable, public pages show a manual refresh option. Only public blog/project changes are reflected publicly; messages and mail remain private.

## Hostinger deployment

The site deploys on every push to `main` through Hostinger's Node.js app (Business Web Hosting → Websites → Node.js → Next.js preset, **Node.js 22.x**). Hostinger runs `npm install`, `npm run build`, then `npm start`; Next.js binds the platform-assigned `PORT` automatically. No custom startup file is required.

Set every root `.env.example` variable in **hPanel → Node.js app → Environment variables** before the first deploy — `NEXT_PUBLIC_*` values are baked into the build, so changing them later requires a redeploy. Git deployments do **not** upload `.env` or `service-account.json` (both are git-ignored), so the service account must be supplied as `FIREBASE_SERVICE_ACCOUNT_KEY_BASE64` on the host; the file-path option works locally only.

Firebase Functions, Firestore/Storage rules and indexes remain deployed separately with `npm run deploy:firebase -- --project <project-id>` — Hostinger never builds `functions/`, and pushing to `main` does not update Firebase.

## Production services

- Configure the root `.env.example` variables in the Hostinger environment settings, including the canonical `NEXT_PUBLIC_SITE_URL`. The service account’s project and `NEXT_PUBLIC_FIREBASE_PROJECT_ID` must match, or server reads and browser admin writes could target different databases; the server rejects that mismatch.
- Create Cloudflare Turnstile keys for the public hostname (`iefosa.me`). Set the site key and server secret. Production contact submission fails closed if the secret is missing. Both forms use server validation, bounded request bodies, a honeypot and transactional per-email/global quotas.
- Enable Firebase Anonymous Auth for article visitors. Register the web app with Firebase App Check using reCAPTCHA Enterprise and set `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY`. The `recordReaction` and `sendMail` callables enforce App Check; do not disable it to make testing pass.
- Copy `functions/.env.example` to `functions/.env.<project-id>` for non-secret SMTP parameters. Store the SMTP password using `firebase functions:secrets:set SMTP_PASS --project <project-id>`. Never place it in a public variable.
- Deploy Functions and Firestore/Storage/Realtime Database rules and indexes using `npm run deploy:firebase -- --project <project-id>` after confirming the target. Firebase needs a billing-enabled project. Deployment is not performed by tests.
- Configure Firestore TTL on `contactLimits.expiresAt` to remove expired rate-limit documents.
- Set `GA4_PROPERTY_ID`, grant the service account Viewer access to that property, and enable the Analytics Data API. Public tracking is disabled by default; it requires the Firebase measurement ID and `NEXT_PUBLIC_ENABLE_ANALYTICS=true`. This feature flag is not visitor consent. Implement and validate applicable visitor consent/privacy requirements before enabling tracking.
- Configure the production domain in Firebase Auth authorized domains, App Check, Turnstile and your web host. Enable email-enumeration protection and an appropriate Firebase password policy. Review admin MFA/identity-provider options before granting access.

Contact messages queue an owner notification and visitor acknowledgement. Admin replies are idempotently queued using a request ID. Delivery has a bounded retry count and processing lease. SMTP cannot guarantee exactly-once delivery if a connection or database update fails after acceptance; inspect the Mail Log for failures and confirm delivery during launch testing.

Article reactions now use App Check-protected Functions and Firestore, not publicly writable Realtime Database counters. Legacy Realtime Database data is not deleted or automatically migrated. Repeated views/shares from the same anonymous account count once; clearing browser storage can create another anonymous account.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run functions:build
npm run build
npx playwright install chromium
npm run test:e2e
```

To test the production build and offline fallback in PowerShell, run `$env:E2E_PRODUCTION='true'; npm run test:e2e` after a successful build. Tests use dedicated ports 3107 (development) and 3108 (production) and refuse to reuse an existing server.

The web host builds only the root package (`npm run build`). The web `tsconfig.json` excludes the independent Functions package and test tooling. Tooling/tests are checked through `tsconfig.tools.json`; `npm run functions:test` builds and tests the Functions package using its own dependencies. Do not install Functions mail dependencies in the web package to work around build errors.

`npm run check` runs the non-browser checks. Browser smoke tests run against a local dev server and do not submit valid enquiries, send mail or provision live admins. Firebase integration/emulator tests require Java 25+ for the current Firebase CLI. Review `npm audit` and `npm --prefix functions audit`, including development-tool findings, before release.

## SEO, discovery and PWA

Public pages have canonical metadata and social cards. Published articles receive article metadata, author attribution and BlogPosting/Breadcrumb JSON-LD. Lists are rendered on the server. Discovery endpoints: `/robots.txt`, `/sitemap.xml`, `/feed.xml` and `/llms.txt`. Admin and API routes are excluded from indexing; this is not an access-control mechanism.

`llms.txt` is an emerging convention, not a guarantee of AI inclusion. Search rankings and leads depend on accurate case studies, useful original articles, real client evidence and ongoing promotion. Submit the sitemap in search-engine webmaster tools and measure qualified enquiries after launch.

The PWA has installable icons and a network-first offline fallback. It does **not** cache admin pages, messages or APIs, nor queue contact submissions offline.
