This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Backend & admin portal

- **Database:** Neon Postgres (Vercel Marketplace). Schema in `db/schema.sql`.
- **Images:** Vercel Blob (product photos, banners, custom-cake reference photos).
- **Auth:** Firebase Authentication (email + password, Google). Profiles and roles stay in the `"user"` table, keyed by Firebase uid.
- **Admin portal:** `/admin`, with role-based access:
  - **Staff:** orders, custom cakes, inventory, customers
  - **Manager:** staff access plus products, custom-cake pricing, payments, offers and reports
  - **Admin:** everything, including store settings and team roles

### Setup

```bash
vercel env pull .env.local        # DATABASE_URL, BLOB_READ_WRITE_TOKEN, then add the Firebase values from .env.example
npm run db:setup                  # create tables + seed products, coupons, banner, ingredients, settings
npm run dev
```

The first admin: register on the site (`/register`), then run

```bash
npm run admin:grant -- you@example.com admin
```

and sign in at `/admin/login`. Admins can then give other people roles from **Settings → Team**.

### Card payments (Payfast)

1. Set the `PAYFAST_*` variables (and `APP_URL` outside Vercel) from `.env.example`.
2. An order is marked paid only by Payfast's notification to `/api/payfast/notify`, so that address must be
   reachable from the internet: use a tunnel locally, and make sure Vercel Deployment Protection doesn't block it.
3. Sandbox mode is refused on the production site, because sandbox payments are free. Use `PAYFAST_MODE=live` there.

Refunds are made in the Payfast dashboard, then recorded on the order in the admin portal.

### Deploying to AWS (Amplify Hosting)

The app settings are in `amplify.jsonc`; the region is `us-east-1`, next to the database. Environment variables are
set with the CLI and take effect on the next deployment:

```bash
aws amplifygen3 var upload .env.aws -e production --region us-east-1 \
  --secrets DATABASE_URL,BLOB_READ_WRITE_TOKEN,FIREBASE_PRIVATE_KEY,PAYFAST_MERCHANT_KEY,PAYFAST_PASSPHRASE
aws amplifygen3 deploy -e production --region us-east-1
```

`APP_URL` must be the site's public https address, or card payments stay off. Add the same domain to Firebase's
authorized domains. The database (Neon) and images (Vercel Blob) are still managed through the Vercel project, so
don't delete it.

See `.env.example` for all environment variables.
