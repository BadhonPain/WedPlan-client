# WedPlan

WedPlan is a wedding-services marketplace for couples, wedding professionals, and platform administrators. Customers can find approved services and manage booking requests; vendors can publish listings and respond to requests; admins review services and manage accounts.

## Features

- Responsive wedding marketplace with service search, category/location filters, and price sorting.
- Better Auth email/password and Google sign-in, with customer/vendor registration and role-aware dashboards.
- Vendor service management, image uploads, moderation status, and free/Premium plan presentation.
- Customer booking requests and vendor accept/reject actions, with ownership checks in the Express API.
- Admin tools for user blocking, service moderation, and read-only payment transactions.
- Stripe Checkout integration; Premium activates only after a verified webhook event.
- JWT verification and role/blocked-account checks on protected Express endpoints.

## Technology

Next.js 16, React, TypeScript, Tailwind CSS, Motion, Better Auth, Express 5, MongoDB, Stripe Checkout, and ImgBB.

## Repositories and links

- Client: [BadhonPain/WedPlan-client](https://github.com/BadhonPain/WedPlan-client)
- Server: [BadhonPain/WedPlan-server](https://github.com/BadhonPain/WedPlan-server)
- Live website: not deployed yet.
- UI reference: [wedplan.nazmussakib.dev](https://wedplan.nazmussakib.dev/)

## Local setup

Use Node.js 20 or newer. Keep all credentials in ignored `.env` files; never commit them.

### Client

1. In `E:\wedplan-client`, install dependencies:

   ```powershell
   npm install
   ```

2. Keep the existing `.env` and add any missing values from `.env.example`. The client needs:

   - `MONGODB_URI` and optional `MONGODB_DATABASE` for Better Auth.
   - `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` (the client origin).
   - `BETTER_AUTH_JWT_AUDIENCE` (use the same value in the server `.env`; default: `wedplan-api`).
   - `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for Google sign-in.
   - `NEXT_PUBLIC_API_URL=http://localhost:5000` for the Express API.

3. Start Next.js:

   ```powershell
   npm run dev
   ```

### Server

1. In `E:\wedplan-server`, install dependencies:

   ```powershell
   npm install
   ```

2. Keep the existing server `.env` and add the values from the server `.env.example`. The API needs the same MongoDB database as Better Auth, the client origin, and the same `BETTER_AUTH_URL` and `BETTER_AUTH_JWT_AUDIENCE`. Configure `IMGBB_API_KEY` and `STRIPE_SECRET_KEY` in the server `.env` (not the client `.env`). Stripe also needs `STRIPE_WEBHOOK_SECRET` and `STRIPE_PREMIUM_PRICE_ID`.

3. Start the API in a second terminal:

   ```powershell
   npm run dev
   ```

The client uses the `wedplan-db` database by default. `MONGODB_DATABASE` can be set on both applications to choose a different shared database. The Express API uses the existing `DB_USER`/`DB_PASSWORD` Atlas configuration if `MONGODB_URI` is not set.

### Optional Stripe webhook testing

Create a recurring Premium price in Stripe Test mode, set its price ID as `STRIPE_PREMIUM_PRICE_ID`, then forward webhooks to the API:

```powershell
stripe listen --forward-to localhost:5000/api/stripe/webhook
```

Set the signing secret printed by the Stripe CLI as `STRIPE_WEBHOOK_SECRET`. The webhook handles `checkout.session.completed` and `customer.subscription.deleted`. The payment return page never grants Premium access by itself.

## Roles and first admin

Public registration only creates customer or vendor accounts. To assign an administrator securely, update the Better Auth user document directly in the shared `wedplan-db` database after registering the intended admin account:

```javascript
db.user.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin", isBlocked: false } }
)
```

Never expose an admin-registration option in the public sign-up form.

## Notes

- The shared MongoDB database currently contains 30 fictional demo vendor listings for preview; remove those records before production use. New vendor listings require admin approval before appearing publicly.
- Image upload and Stripe Checkout return a clear configuration error until their server-side credentials are added.
- Run `npm run typecheck`, `npm run lint`, and `npm run build` in the client before deployment.

## Vercel deployment

Deploy this repository as a separate Next.js project. Set `MONGODB_URI`, `MONGODB_DATABASE`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_JWT_AUDIENCE`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `NEXT_PUBLIC_API_URL` in Vercel. Use the production client origin for `BETTER_AUTH_URL`, and the deployed API origin for `NEXT_PUBLIC_API_URL`. Redeploy after changing environment variables.
