# Frosty Scoop

A responsive Next.js 16 storefront for an ice cream parlour. The live menu and
account data load from Supabase. When Supabase is not configured, the site
clearly reports that live catalogue data is unavailable instead of presenting
sample products as the real menu.

## Run locally

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Set the environment values in `.env.local` before enabling live orders:

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase publishable/anon key. This key is
  intended for browser use with RLS enabled. Never put a `service_role` or
  secret key in a `NEXT_PUBLIC_` variable.
- `NEXT_PUBLIC_STORE_CURRENCY` — valid three-letter ISO currency code.
- `NEXT_PUBLIC_STORE_PHONE`, `NEXT_PUBLIC_STORE_WHATSAPP`,
  `NEXT_PUBLIC_STORE_ADDRESS`, and `NEXT_PUBLIC_STORE_HOURS` — real customer
  contact details. Call, WhatsApp, and Google Maps directions use the configured
  values; opening hours are displayed only when configured.

For Vercel, add these values to the appropriate project environment (including
Production) and redeploy after changes. `NEXT_PUBLIC_*` values are embedded in
the application during the build.

## Supabase setup

1. Create a Supabase project, copy its URL and anon/publishable key to
   `.env.local`, and restart the Next.js server.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL
   Editor. It creates profiles, products, favourites, orders, order items,
   authentication profile creation, the transactional order function, and
   row-level security policies.
3. To load the proposed 21-product starter menu, review and run
   [`supabase/seed-products.sql`](./supabase/seed-products.sql) in the SQL
   Editor. Its sample prices are in INR; adjust names, descriptions, and prices
   to match your actual menu before running it. Re-running the script does not
   insert duplicate slugs. Set
   `NEXT_PUBLIC_STORE_CURRENCY=INR` so displayed prices match the seed.
4. Configure the Supabase Auth Site URL and redirect URLs for local development
   and your deployed domain. Email confirmation behavior is controlled in
   Supabase Auth. Password recovery returns through `/auth/callback` before
   opening `/reset-password`, so the callback must be allowed too.
5. To enable Google sign-in, enable the Google provider in Supabase Auth and
   configure its Google OAuth client ID and secret in the Supabase dashboard.
   In Google Cloud, add Supabase's callback URL
   (`https://<project-ref>.supabase.co/auth/v1/callback`) as an authorized
   redirect URI and your app origin (`https://frostyscoop.vercel.app`) as an
   authorized JavaScript origin. Set Supabase's Site URL to
   `https://frostyscoop.vercel.app` and allow
   `https://frostyscoop.vercel.app/auth/callback` plus
   `http://localhost:3000/auth/callback`. Keep the Google client secret in
   Supabase; it is not an application environment variable.
6. Create an account through `/register`. After confirming the account if
   required, promote only the intended operator account to admin in the SQL
   Editor:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'your-admin-email@example.com';
   ```

7. Sign in as that account, open `/admin`, and add or adjust the real menu products,
   descriptions, prices, image URLs, and categories. Product changes and
   customer order status updates are protected by database RLS and a server
   role check.

The app does not use a service-role key. Orders are inserted transactionally
through the authenticated `place_order` database function, which calculates
prices from active database products rather than trusting browser totals.
Customers must be signed in to place orders. A successful response means the
order request was saved in Supabase; payment processing and delivery
availability are not integrated yet.

Supabase Auth uses cookie-backed clients from `@supabase/ssr`. The root
`proxy.ts` refreshes and forwards session cookies on page requests in Next.js
16; server-side authorization still validates users with `auth.getUser()`.
Client UI checks use the local session to handle a signed-out visitor without
treating the expected missing-session state as an authentication failure.

## Preview content and launch checklist

- Product and menu content lives in Supabase. The proposed seed menu contains
  example names and prices; review it and replace anything that does not match
  the real Frosty Scoop menu before running the seed SQL.
- Live checkout remains unavailable until Supabase, a live product catalogue,
  and a valid store currency are configured.
- The home page does not invent customer testimonials. Add real, approved
  customer quotes when they are available.
- The store address, phone, WhatsApp number, and hours are intentionally blank
  until the business supplies the correct details.
- Add payment, delivery/pickup rules, applicable taxes, and privacy/terms copy
  before using this as a live production commerce site.

## Commands

```bash
npm run dev
npm run lint
npm run build
```
