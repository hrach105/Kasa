# ImDram

Next.js Pages Router, React, TypeScript and Supabase. Deposits are simulated. No real money moves.

Use Node.js 24 and run `npm ci` followed by `npm run dev`. Local development also uses the hosted Supabase project configured in lib/cloud.ts. Use test accounts only. Keep row-level security enabled.

Run `npm test`, `npm run typecheck` and `npm run build` before publishing. Use `npm start` to serve the production build.

Pages live under pages/ with browser interactions in client/. See next.config.ts for legacy HTML redirects. Product routes use lib/products.ts. The shop widget and service worker remain standalone scripts in public/.

Set CRON_SECRET and PUSH_PRIVATE in the deployment environment for the scheduled /api/reminders endpoint. See vercel.json for the UTC schedule. Never commit private keys.
