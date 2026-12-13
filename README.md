<div align="center">

# WedPlan

### Find the people behind your perfect day.

A wedding-services marketplace for discovering trusted professionals, sharing booking requests, and keeping the important details together.

[![Live website](https://img.shields.io/badge/Live%20website-wed--plan--client--beta.vercel.app-31584a?style=for-the-badge)](https://wed-plan-client-beta.vercel.app/)
[![Client](https://img.shields.io/badge/Next.js-16-111827?logo=next.js&logoColor=white&style=flat-square)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white&style=flat-square)](https://www.typescriptlang.org/)

</div>

---

## About

WedPlan brings couples, wedding professionals, and administrators together in one thoughtfully designed platform. Couples can explore approved services and send booking requests. Vendors can publish and manage their services, respond to requests, and upgrade to Premium. Administrators moderate listings, manage accounts, and review verified subscription transactions.

## Explore

- **Live website:** [wed-plan-client-beta.vercel.app](https://wed-plan-client-beta.vercel.app/)
- **Client repository:** [BadhonPain/WedPlan-client](https://github.com/BadhonPain/WedPlan-client)
- **API repository:** [BadhonPain/WedPlan-server](https://github.com/BadhonPain/WedPlan-server)
- **API health:** [wed-plan-server-three.vercel.app/health](https://wed-plan-server-three.vercel.app/health)
- **Design reference:** [Customer Specification plus AI suggestion plus Self-Thinking]

## Features

### For couples

- Browse approved, active wedding services without an account.
- Search by service name and filter by category, location, and budget.
- Sort listings by price or recency.
- View service galleries, vendor details, pricing, and location.
- Submit booking requests and track their status.
- Cancel requests while they are pending.

### For wedding professionals

- Register as a vendor and manage a business profile.
- Submit services for administrator review and manage their availability.
- Upload service and profile images through ImgBB.
- Review booking requests and accept or reject pending requests.
- Use the Free plan for up to three active services, or upgrade through Stripe Checkout.

### For administrators

- Review, approve, reject, pause, or remove service listings.
- Search users and filter them by account role.
- Block and unblock accounts.
- Review subscription transactions recorded from verified Stripe webhooks.

### Platform

- Better Auth email/password and Google authentication.
- Role-aware dashboards and server-side authorization.
- Responsive layouts, loading/empty/error states, and toast notifications.
- Premium status changes only after a verified Stripe webhook event.

## Technology

| Area | Technologies |
| --- | --- |
| Web application | Next.js 16, React 19, TypeScript |
| UI | Tailwind CSS 4, Base UI, Motion |
| Authentication | Better Auth, Google OAuth, JWT |
| API | Express 5, Node.js |
| Data | MongoDB |
| Payments and images | Stripe Checkout, ImgBB |
| Hosting | Vercel |

## Repositories

WedPlan is split into two repositories:

- **This repository:** Next.js client and Better Auth routes.
- **[WedPlan-server](https://github.com/BadhonPain/WedPlan-server):** Express API, MongoDB business data, image uploads, and Stripe webhooks.

Both applications must use the same MongoDB database and matching Better Auth URL/JWT audience configuration.

## Run locally

### Requirements

- Node.js 20.9 or later
- npm
- MongoDB connection
- Google OAuth credentials for Google sign-in (optional for local email/password testing)

### 1. Configure the client

From the client repository:

```powershell
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Set the client environment variables in `.env`:

| Variable | Purpose | Local value/example |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection string used by Better Auth | Your MongoDB connection string |
| `MONGODB_DATABASE` | Shared database name | `wedplan-db` |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth | Generate a long random secret |
| `BETTER_AUTH_URL` | Public origin of the client/auth application | `http://localhost:3000` |
| `BETTER_AUTH_JWT_AUDIENCE` | Audience used for API JWTs; must match the server | `wedplan-api` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | From Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | From Google Cloud Console |
| `NEXT_PUBLIC_API_URL` | Express API origin | `http://localhost:5000` |

Keep the real `.env` file private. The committed `.env.example` contains placeholders only.

### 2. Configure and start the API

In a second terminal, open the [WedPlan-server repository](https://github.com/BadhonPain/WedPlan-server):

```powershell
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Configure its MongoDB connection, matching auth settings, client origin, and any optional ImgBB/Stripe credentials. Then start the API:

```powershell
npm run dev
```

The local API health endpoint is `http://localhost:5000/health`.

### 3. Start the client

In the client repository:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment and secret handling

- Keep all `.env` files out of Git.
- Never put `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, or `IMGBB_API_KEY` in the client project.
- Only `NEXT_PUBLIC_*` variables are intended to be exposed to browser code.
- Use separate credentials for local development and production.
- After changing Vercel environment variables, redeploy the affected project.

## Deploy to Vercel

Deploy the client and API as **separate Vercel projects**.

### Client project

1. Import `BadhonPain/WedPlan-client` into Vercel with the **Next.js** framework preset and repository root as the project root.
2. Add the client variables listed above in the Vercel project settings.
3. Set `BETTER_AUTH_URL` to the production client origin and `NEXT_PUBLIC_API_URL` to the deployed API origin.
4. Add the production callback URL to the Google OAuth client:

   ```text
   https://your-client-domain/api/auth/callback/google
   ```

### API project

1. Import `BadhonPain/WedPlan-server` as a separate project, using **Other** as the framework preset and repository root as the project root.
2. Configure the variables listed in the [server deployment guide](https://github.com/BadhonPain/WedPlan-server#vercel-deployment).
3. Add the production client domain to MongoDB Atlas network access and the API's allowed CORS origin.
4. Configure the Stripe webhook endpoint as:

   ```text
   https://your-api-domain/api/stripe/webhook
   ```

5. Redeploy both projects after setting production origins and environment variables.

Check `/health` on the deployed API, then test direct route refreshes, authentication, booking permissions, image uploads, and Stripe test checkout/webhook delivery.

## Stripe Premium setup

Create a **recurring Price** in Stripe Test mode and set its `price_...` identifier as `STRIPE_PREMIUM_PRICE_ID` on the server. Configure `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` on the server only.

The API handles `checkout.session.completed` and `customer.subscription.deleted`. A redirect to the payment success page does not itself grant Premium access; the signed webhook is authoritative.

## Administrator setup

Public registration supports Customer and Vendor accounts only. To promote an account to administrator, first register it, then update the Better Auth user record directly in the shared MongoDB database using a trusted database session:

```javascript
db.user.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin", isBlocked: false } }
)
```

Never add public administrator registration or commit administrator credentials.

## Data and production checklist

- The configured database currently contains 30 fictional preview vendors and 30 corresponding demo services. Remove these seed records before a production launch if they are not wanted.
- Create and securely provision the administrator account used for evaluation.
- Test Google sign-up with both Customer and Vendor roles.
- Verify Stripe Checkout and both required webhook events using test credentials.
- Confirm every production URL, CORS origin, OAuth callback, and database setting.
- Provide evaluation credentials and test instructions through a private, approved channel—not in this repository.

## Quality checks

Run these commands from the client repository:

```powershell
npm run typecheck
npm run lint
npm run build
```

The API repository provides `node --check index.js` for a quick syntax check. See its README for API-specific setup and deployment instructions.
